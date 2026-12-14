import { computed, watch } from "vue";
import { useSettingsStore } from "../stores/settings";
import { guessContentLanguage } from "../i18n/browserLanguage";
import { isContentLanguage, setContentLanguage, type ContentLanguage } from "../i18n/contentLanguage";
import { isContentLanguageEnabled } from "../utils/labs";

type LanguageConfig = { language?: unknown };

/**
 * The game text language setting (#783): `settings.config.language`, used
 * while the Languages lab is on. English otherwise.
 */
export function useContentLanguage() {
  const settingsStore = useSettingsStore();
  const enabled = computed(() => isContentLanguageEnabled(settingsStore.$state));
  const language = computed<ContentLanguage>({
    get: () => {
      const stored = (settingsStore.config as LanguageConfig)?.language;
      return isContentLanguage(stored) ? stored : "en";
    },
    set: (value) => {
      void settingsStore.addToConfig({ language: value });
    },
  });
  const active = computed<ContentLanguage>(() => (enabled.value ? language.value : "en"));
  return { enabled, language, active };
}

/**
 * Keeps the shown text in step with the setting. Call once, from the app
 * layout. The first time the lab is on with no language chosen, it picks
 * the browser's language and saves it, so later browser changes don't
 * override a choice.
 */
export function useContentLanguageSync(languages: () => readonly string[] | undefined = () => navigator.languages) {
  const settingsStore = useSettingsStore();
  const { enabled, active } = useContentLanguage();
  watch(
    enabled,
    (on) => {
      if (on && !isContentLanguage((settingsStore.config as LanguageConfig)?.language)) {
        void settingsStore.addToConfig({ language: guessContentLanguage(languages()) });
      }
    },
    { immediate: true },
  );
  watch(active, (lang) => void setContentLanguage(lang), { immediate: true });
}
