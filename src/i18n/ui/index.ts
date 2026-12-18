/**
 * The app's own text in the chosen language (#784, ADR 0069): buttons,
 * labels, headings, messages. English messages live in ./en/<area>.json and
 * are always the fallback, key by key; other languages are in ./<lang>/ and
 * load only when chosen. The language is the one game text uses
 * (contentLanguage.ts), so there is one setting, and it stays English while
 * the Languages lab is off.
 *
 * Display only: saved data, exports, the calculator and the workers never
 * import this.
 */
import { watch } from "vue";
import { createI18n } from "vue-i18n";
import { contentLanguage, type ContentLanguage } from "../contentLanguage";

// Nested message objects, as vue-i18n reads them (plain JSON).
type Messages = { [key: string]: string | Messages };

/** Messages by area ("nav", "settings"…), from one folder's files. */
function byArea(files: Record<string, Messages>): Messages {
  const messages: Messages = {};
  for (const [file, content] of Object.entries(files)) {
    messages[file.split("/").pop()!.replace(/\.json$/, "")] = content;
  }
  return messages;
}

const english = byArea(import.meta.glob<Messages>("./en/*.json", { eager: true, import: "default" }));
const loaders = import.meta.glob<Messages>(["./*/*.json", "!./en/*.json"], { import: "default" });

export const i18n = createI18n({
  legacy: false,
  locale: "en" as string,
  fallbackLocale: "en",
  // Messages are plain JSON; the tests check their keys and placeholders.
  messages: { en: english } as Record<string, Messages>,
  // A key missing in a language falls back to English quietly; the tests
  // check every key exists in English, so a raw key never shows.
  missingWarn: false,
  fallbackWarn: false,
});

const loadedLanguages = new Set<string>(["en"]);

/** Loads a language's messages (every area). Resolves once they're usable. */
export async function loadUiText(lang: ContentLanguage): Promise<void> {
  if (loadedLanguages.has(lang)) return;
  const files = Object.entries(loaders).filter(([file]) => file.startsWith(`./${lang}/`));
  const contents = await Promise.all(files.map(async ([file, load]) => [file, await load()] as const));
  i18n.global.setLocaleMessage(lang, byArea(Object.fromEntries(contents)));
  loadedLanguages.add(lang);
}

// Follows the game text's language: switches once that language's messages are in.
watch(
  contentLanguage,
  async (lang) => {
    try {
      await loadUiText(lang);
    } catch {
      return; // A failed chunk leaves the current text showing.
    }
    if (contentLanguage() !== lang) return;
    i18n.global.locale.value = lang;
    // Screen readers and the browser's own translate offer read the page's language.
    if (typeof document !== "undefined") document.documentElement.lang = lang;
  },
  { immediate: true },
);

/** A message for plain TypeScript (outside components), in the language showing. */
export function uiText(key: string, values?: Record<string, unknown>, count?: number): string {
  if (count !== undefined) return i18n.global.t(key, values ?? {}, count);
  return values ? i18n.global.t(key, values) : i18n.global.t(key);
}

/**
 * `t` for components: `const { t } = useUiText()`, then `{{ t("nav.calculator") }}`.
 * The global instance, so it needs no install (component tests mount without
 * plugins) and follows the language like everything else.
 */
export function useUiText() {
  return { t: i18n.global.t };
}
