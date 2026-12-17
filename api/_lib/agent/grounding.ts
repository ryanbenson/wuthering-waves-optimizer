/**
 * The numbers check (ADR 0065, #770): every percent and large figure in an
 * answer must come from a tool the run called or from the conversation.
 * Anything else is reported back as unverified. It flags, never blocks.
 *
 * Checked: percents ("34%", "+6.2 %") and figures of 1,000 or more
 * ("812,345", "2104"). Smaller bare numbers are labels or counts (R1, S2,
 * Lv 90, 4-cost, 2-piece, list numbers) and are left alone.
 *
 * A quoted number matches when some source number, rounded to the quote's
 * precision, equals it ("34%" and "34.2%" both match 34.23; "0.3%" doesn't).
 * Signs are ignored, so "a 2.1% loss" matches -2.1.
 */

export const MAX_UNVERIFIED = 10;

export type QuotedNumber = { text: string; value: number; decimals: number; percent: boolean };

export type GroundingResult = { checked: number; unverified: string[] };

// A number not glued to a word or another number (so "R1", "S2", "v2.4" and
// "1.2.3" parts are skipped), with optional sign, thousands separators,
// decimals and a percent sign.
const QUOTE = /(?<![\w.,])[+\-−]?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(?!\.?\d)(\s?%)?/g;
const SOURCE = /\d+(?:,\d{3})*(?:\.\d+)?/g;

function parse(integer: string, fraction: string | undefined): number {
  return Number(`${integer.replace(/,/g, "")}${fraction ? `.${fraction}` : ""}`);
}

/** The numbers in an answer that need a source. */
export function extractQuotedNumbers(text: string): QuotedNumber[] {
  const quoted: QuotedNumber[] = [];
  for (const match of text.matchAll(QUOTE)) {
    const [whole, integer, fraction, percentSign] = match;
    const value = parse(integer, fraction);
    const percent = Boolean(percentSign);
    if (!Number.isFinite(value) || (!percent && value < 1000)) continue;
    quoted.push({ text: whole.trim().replace(/^[+\-−]/, ""), value, decimals: fraction?.length ?? 0, percent });
  }
  return quoted;
}

/** Every number in the sources (tool output JSON, messages), as absolute values. */
export function sourceNumbers(sources: string[]): number[] {
  const values = new Set<number>();
  for (const source of sources) {
    for (const match of source.matchAll(SOURCE)) {
      const value = Number(match[0].replace(/,/g, ""));
      if (Number.isFinite(value)) values.add(value);
    }
  }
  return [...values];
}

export function matchesSource(quote: Pick<QuotedNumber, "value" | "decimals">, sources: number[]): boolean {
  const target = quote.value.toFixed(quote.decimals);
  return sources.some((source) => source.toFixed(quote.decimals) === target);
}

/** Checks an answer against the run's tool outputs and the conversation. */
export function checkGrounding(answer: string, sources: string[]): GroundingResult {
  const quoted = extractQuotedNumbers(answer);
  if (quoted.length === 0) return { checked: 0, unverified: [] };
  const numbers = sourceNumbers(sources);
  const unverified: string[] = [];
  for (const quote of quoted) {
    if (matchesSource(quote, numbers) || unverified.includes(quote.text)) continue;
    if (unverified.length < MAX_UNVERIFIED) unverified.push(quote.text);
  }
  return { checked: quoted.length, unverified };
}
