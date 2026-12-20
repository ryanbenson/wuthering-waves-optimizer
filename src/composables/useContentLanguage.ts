import { computed, watch } from "vue";
import { useSettingsStore } from "../stores/settings";
import { guessContentLanguage } from "../i18n/browserLanguage";
import { isContentLanguage, setContentLanguage, type ContentLanguage } from "../i18n/contentLanguage";

type LanguageConfig = { language?: unknown };

/**
 * The language setting (#783, #784): `settings.config.language`. English
 * when nothing valid is saved.
 */
export function useContentLanguage() {
  const settingsStore = useSettingsStore();
  const language = computed<ContentLanguage>({
    get: () => {
      const stored = (settingsStore.config as LanguageConfig)?.language;
      return isContentLanguage(stored) ? stored : "en";
    },
    set: (value) => {
      void settingsStore.addToConfig({ language: value });
    },
  });
  return { language };
}

/**
 * Keeps the shown text in step with the setting. Call once, from the app
 * layout. On a visit with no language saved, it picks the browser's language
 * and saves it, so later browser changes don't override a choice.
 */
export function useContentLanguageSync(languages: () => readonly string[] | undefined = () => navigator.languages) {
  const settingsStore = useSettingsStore();
  const { language } = useContentLanguage();
  if (!isContentLanguage((settingsStore.config as LanguageConfig)?.language)) {
    void settingsStore.addToConfig({ language: guessContentLanguage(languages()) });
  }
  watch(language, (lang) => void setContentLanguage(lang), { immediate: true });
}
