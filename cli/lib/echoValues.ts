/**
 * Echo attack values against the game's (#801). Each echo attack has a value
 * per echo rank (`talents["1"]`…`talents["5"]`), often a formula such as
 * "118.80% + 59.40%*4" (hits times a count) or "32.00%+64" (a flat part). The
 * game gives the echo skill's values for each rank (`LevelDescStrArray`).
 *
 * Each value in the app's rank 5 formula is found among the game's rank 5
 * values; the same game values at ranks 1-4 are what the app should have
 * there. Rank 5 itself is never changed: when it isn't in the game's data the
 * attack is reported, for a person to check in game.
 */
import type { ApiEchoListItem } from "./api.js";

export interface EchoAttackValues {
  key: string;
  talents?: Record<string, string>;
}

export type EchoValueCheck =
  | { key: string; status: "ok" }
  | { key: string; status: "fix"; talents: Record<string, string>; ranks: string[] }
  | { key: string; status: "unconfirmed"; reason: string };

const RANKS = ["1", "2", "3", "4", "5"] as const;

/** One number of a formula: its value and whether it's a percentage. */
interface Part {
  value: number;
  percent: boolean;
}

/** The numbers of a formula that scale with rank: "118.80% + 59.40%*4" → 118.80%, 59.40% (hit counts are not values). */
function formulaParts(formula: string): Part[] {
  return formula
    .split("+")
    .map((term) => term.trim().split("*")[0]!.replace(/^\//, ""))
    .filter((term) => /\d/.test(term))
    .map((term) => ({ value: Number.parseFloat(term), percent: term.includes("%") }));
}

/** The game's numbers at one rank, each game value split into its parts ("32.00%+64" → two). */
function gameParts(values: string[]): Part[][] {
  return values.map((value) =>
    value
      .split("+")
      .map((part) => part.trim())
      .filter((part) => /^\d+(\.\d+)?%?$/.test(part))
      .map((part) => ({ value: Number.parseFloat(part), percent: part.endsWith("%") })),
  );
}

const same = (a: Part, b: Part) => a.percent === b.percent && Math.abs(a.value - b.value) < 1e-9;

/** "106.4" → "106.40" (the app writes two decimals for percentages, as the game does). */
function formatPart(part: Part): string {
  return part.percent ? `${part.value.toFixed(2)}%` : `${part.value}`;
}

/** The app's formula with its rank-scaled numbers replaced, keeping counts and spacing. */
function rewriteFormula(formula: string, parts: Part[]): string {
  let index = 0;
  return formula
    .split("+")
    .map((term) => {
      if (!/\d/.test(term.split("*")[0]!)) return term;
      const part = parts[index++]!;
      return term.replace(/\/?\d+(\.\d+)?%*/, formatPart(part));
    })
    .join("+");
}

/**
 * Checks one echo's attacks against the game's values per rank (`levels[r]` =
 * the values at rank r + 1). Attacks without rank values, or whose values
 * aren't numbers, are left out. A value the same at every rank that the
 * game's skill text states (`description`, e.g. a 30% shield) is fine.
 */
export function checkEchoValues(attacks: EchoAttackValues[], levels: string[][], description = ""): EchoValueCheck[] {
  const checks: EchoValueCheck[] = [];
  if (levels.length < 5) return attacks.filter((a) => a.talents?.["5"]).map((a) => ({ key: a.key, status: "unconfirmed", reason: "no values per rank in the game data" }));
  const game = levels.slice(0, 5).map(gameParts);
  for (const attack of attacks) {
    const rankFive = attack.talents?.["5"];
    if (!rankFive || !/\d/.test(rankFive)) continue;
    const constant = RANKS.every((rank) => attack.talents?.[rank] === rankFive);
    const stated = (description.match(/\d+(\.\d+)?%?/g) ?? []).map((n) => ({ value: Number.parseFloat(n), percent: n.endsWith("%") }));
    if (constant && formulaParts(rankFive).every((part) => stated.some((s) => same(s, part)))) {
      checks.push({ key: attack.key, status: "ok" });
      continue;
    }
    const wanted = formulaParts(rankFive);
    // Each part takes the first unused game slot with its rank 5 value; two
    // slots with that value but different lower ranks can't be told apart.
    const used = new Set<string>();
    const slots: Array<[number, number]> = [];
    let problem: string | null = null;
    for (const part of wanted) {
      const candidates: Array<[number, number]> = [];
      game[4]!.forEach((value, i) => value.forEach((gamePart, j) => same(gamePart, part) && candidates.push([i, j])));
      const free = candidates.filter(([i, j]) => !used.has(`${i}.${j}`));
      if (!free.length) {
        problem = `rank 5 value ${formatPart(part)} is not in the game data (${levels[4]!.join(", ")})`;
        break;
      }
      const series = (slot: [number, number]) => game.map((rank) => rank[slot[0]]?.[slot[1]]?.value).join("/");
      if (new Set(free.map(series)).size > 1) {
        problem = `rank 5 value ${formatPart(part)} appears in the game data with different lower ranks`;
        break;
      }
      used.add(`${free[0]![0]}.${free[0]![1]}`);
      slots.push(free[0]!);
    }
    if (problem) {
      checks.push({ key: attack.key, status: "unconfirmed", reason: problem });
      continue;
    }
    const talents: Record<string, string> = {};
    const ranks: string[] = [];
    for (const [r, rank] of RANKS.entries()) {
      const parts = slots.map(([i, j]) => game[r]![i]?.[j]);
      if (parts.some((part) => !part)) {
        problem = `the game data has no rank ${rank} value`;
        break;
      }
      const expected = rewriteFormula(rankFive, parts as Part[]);
      const current = attack.talents?.[rank] ?? "";
      const currentParts = formulaParts(current);
      const right =
        currentParts.length === parts.length &&
        currentParts.every((part, i) => same(part, parts[i]!)) &&
        !/%%|\//.test(current);
      talents[rank] = right ? current : expected;
      if (!right) ranks.push(rank);
    }
    if (problem) checks.push({ key: attack.key, status: "unconfirmed", reason: problem });
    else if (ranks.length) checks.push({ key: attack.key, status: "fix", talents, ranks });
    else checks.push({ key: attack.key, status: "ok" });
  }
  return checks;
}

/**
 * The game's id for each echo name. The echo list also holds variants that
 * reuse a real echo's name with another echo's skill (ids starting "602",
 * e.g. a Glacio Prism that summons a Dwarf Cassowary); every real echo also
 * has a regular id, which is preferred. `toKey` gives the app key.
 */
export function echoIdsByKey(list: ApiEchoListItem[], toKey: (name: string) => string): Map<string, number> {
  const variant = (id: number) => String(id).startsWith("602");
  const ids = new Map<string, number>();
  for (const entry of [...list].sort((a, b) => Number(variant(a.Id)) - Number(variant(b.Id)))) {
    const key = toKey(entry.Name).toLowerCase();
    if (!ids.has(key)) ids.set(key, entry.Id);
  }
  return ids;
}
