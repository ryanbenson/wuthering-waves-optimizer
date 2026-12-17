/**
 * Numbers on screen in the chosen language's style (#784): "1,234.5" in
 * English, "1.234,5" in German. Display only: never for saved data, exports
 * or anything parsed back.
 */
import { contentLanguage, type ContentLanguage } from "./contentLanguage";

const LOCALES: Record<ContentLanguage, string> = {
  en: "en-US",
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  ja: "ja-JP",
  ko: "ko-KR",
  de: "de-DE",
  fr: "fr-FR",
  es: "es-ES",
};

const formatters = new Map<string, Intl.NumberFormat>();

/** The browser locale for a language. */
export function numberLocale(lang: ContentLanguage = contentLanguage()): string {
  return LOCALES[lang];
}

/** `value` formatted for the language showing (or `lang`). */
export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}, lang?: ContentLanguage): string {
  const locale = numberLocale(lang);
  const id = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(id);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options);
    formatters.set(id, formatter);
  }
  return formatter.format(value);
}
