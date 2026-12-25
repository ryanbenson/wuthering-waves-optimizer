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

// TypeScript's Intl types don't know roundingMode yet; every browser the app supports does.
const FLOOR = { roundingMode: "floor" } as Intl.NumberFormatOptions;
const INT: Intl.NumberFormatOptions = { maximumFractionDigits: 0, minimumFractionDigits: 0, ...FLOOR };

/** `displayInt` (src/utils/numbers.ts) for the language showing: rounds down the same way. */
export function formatInt(value: number): string {
  return formatNumber(value, INT);
}

/**
 * `displayPercentage` for the language showing: the same decimals and
 * rounding. "%" follows the number directly in every language, as in the game.
 */
export function formatPercent(value: number, decimalPlaces = 1): string {
  return `${formatNumber(value, {
    maximumFractionDigits: decimalPlaces,
    minimumFractionDigits: decimalPlaces,
    ...(decimalPlaces > 1 ? FLOOR : {}),
  })}%`;
}

/** A number as it is, with no rounding or grouping: only its decimal mark follows the language. */
export function formatPlain(value: number | string | null | undefined): string {
  const text = String(value ?? "");
  return formatNumber(0.5).includes(",") ? text.replace(".", ",") : text;
}

/** Damage, healing, shields and DPS: rounded up to a whole number, as they always are on screen (#841). */
export function formatDamage(value: number): string {
  return formatInt(Math.ceil(value) + 0); // "+ 0" turns -0 into 0
}

/** Every decimal kept, with separators: the exact values in the damage breakdown. Text that isn't a number stays as it is. */
export function formatExact(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "" || Number.isNaN(Number(value))) return formatPlain(value);
  return formatNumber(Number(value), { maximumFractionDigits: 20 });
}

/** The numbers in a formula from the formulas package, such as "2 x <strong>1234</strong>", which stays free of display code (ADR 0036). */
export function formatFormula<T extends string | null | undefined>(formula: T): T {
  return (formula && formula.replace(/\d+(?:\.\d+)?/g, (number) => formatExact(number))) as T;
}

/** For `formatLiveStatValue`, `statShare` and `formatSplitRow` (src/calculator/statSplit.ts). */
export const SCREEN_STAT_FORMAT = { int: formatInt, percent: formatPercent };
