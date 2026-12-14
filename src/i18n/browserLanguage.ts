import type { ContentLanguage } from "./contentLanguage";

/**
 * The supported language a browser asks for first, from `navigator.languages`
 * in order, or English. Chinese splits by script: Taiwan, Hong Kong and Macau
 * read Traditional, everywhere else Simplified.
 */
export function guessContentLanguage(languages: readonly string[] | undefined): ContentLanguage {
  for (const tag of languages ?? []) {
    const [base = "", ...rest] = tag.toLowerCase().split("-");
    if (base === "en") return "en";
    if (base === "zh") {
      return rest.some((part) => ["hant", "tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans";
    }
    if (base === "ja" || base === "ko" || base === "de" || base === "fr" || base === "es") return base;
  }
  return "en";
}
