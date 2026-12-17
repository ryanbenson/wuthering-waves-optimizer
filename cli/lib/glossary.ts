/**
 * The game glossary (#784, ADR 0069): game terms (elements, weapon types,
 * skill types, stat names) in every language, taken from the game's own data
 * so the app's translated text uses the game's words. It's a reference for
 * writing src/i18n/ui/<lang>/*.json; the app never imports it.
 *
 * The same field of the same character or weapon, in English and in another
 * language, gives one pair. A term seen with more than one translation keeps
 * the one seen most.
 */
export type Glossary = Record<string, Record<string, string>>;
export type GlossaryVotes = Map<string, Map<string, Map<string, number>>>;

/**
 * Counts the pairs from one field in two languages. Lists that don't line up
 * (different lengths) are skipped, so a term is never paired with another.
 */
export function addGlossaryPairs(votes: GlossaryVotes, lang: string, english: Array<string | undefined>, translated: Array<string | undefined>): void {
  if (english.length !== translated.length) return;
  english.forEach((term, i) => {
    const other = translated[i]?.trim();
    const source = term?.trim();
    if (!source || !other) return;
    const byLang = votes.get(source) ?? new Map<string, Map<string, number>>();
    votes.set(source, byLang);
    const counts = byLang.get(lang) ?? new Map<string, number>();
    byLang.set(lang, counts);
    counts.set(other, (counts.get(other) ?? 0) + 1);
  });
}

/** The glossary from the counted pairs: each term's most-seen translation, sorted by term. */
export function buildGlossary(votes: GlossaryVotes): Glossary {
  const glossary: Glossary = {};
  for (const term of [...votes.keys()].sort((a, b) => a.localeCompare(b))) {
    const entry: Record<string, string> = {};
    for (const [lang, counts] of [...votes.get(term)!.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      // Most seen first; a tie keeps the first seen.
      entry[lang] = [...counts.entries()].reduce((best, next) => (next[1] > best[1] ? next : best))[0];
    }
    glossary[term] = entry;
  }
  return glossary;
}
