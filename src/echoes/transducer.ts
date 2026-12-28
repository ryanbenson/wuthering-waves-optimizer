import { getEchoSubStatEntries, subStats, subStatsTable, type EchoSubStatsSource } from "./stats";
import { getSubStatRollDistribution } from "./substatRollRates";
import { ECHO_SUBSTAT_SLOTS } from "./tuningOdds";

// Transducers reroll a finished 5★ echo's unlocked substats (game version 3.1).
// Rules (docs/adr/0072):
// - every unlocked slot gets a new substat and a new value, never repeating a
//   substat the echo already shows in another slot;
// - what was there before can come back, even the exact same roll;
// - locking more substats costs more Transducers.
// The game hasn't published rates for Transducers, so this assumes the normal
// tuning ones: each substat equally likely, values on substatRollRates.ts.
// Pure TS, no Vue. It only rolls dice for the simulator: odds are never
// simulated (ADR 0044).

/** One substat as [type, value], as getEchoSubStatEntries gives them. */
export type EchoSubstat = [stat: string, value: number];

/** Transducers for one reroll by number of locked substats. All five locked can't be rerolled. */
const COST_BY_LOCKED = [1, 1, 1, 2, 3];

/** Transducers one reroll takes, or null when every substat is locked. */
export function transducerCost(lockedCount: number): number | null {
  return COST_BY_LOCKED[lockedCount] ?? null;
}

/** Only fully tuned 5★ echoes: five different substats, each with a real roll. */
export function canUseTransducer(echo: EchoSubStatsSource & { rank?: unknown }): boolean {
  if (Number(echo.rank) !== 5) return false;
  const entries = getEchoSubStatEntries(echo);
  return (
    entries.length === ECHO_SUBSTAT_SLOTS &&
    new Set(entries.map(([stat]) => stat)).size === ECHO_SUBSTAT_SLOTS &&
    entries.every(([stat, value]) => (subStatsTable[stat] ?? []).includes(value))
  );
}

function rollValue(stat: string, random: () => number): number {
  const tiers = getSubStatRollDistribution(stat);
  let left = random();
  for (const { value, chance } of tiers) {
    left -= chance;
    if (left < 0) return value;
  }
  return tiers[tiers.length - 1].value;
}

/** One reroll: locked slots stay, every other slot gets a new substat and value. */
export function rerollSubstats(
  current: EchoSubstat[],
  locked: boolean[],
  random: () => number = Math.random,
): EchoSubstat[] {
  const kept = new Set(current.filter((_, i) => locked[i]).map(([stat]) => stat));
  const pool = subStats.filter((stat) => !kept.has(stat));
  return current.map((substat, i) => {
    if (locked[i]) return substat;
    const [stat] = pool.splice(Math.floor(random() * pool.length), 1);
    return [stat, rollValue(stat, random)];
  });
}

/** Five random substats, as a freshly tuned echo gets them. */
export function randomSubstats(random: () => number = Math.random): EchoSubstat[] {
  const blank = Array.from({ length: ECHO_SUBSTAT_SLOTS }, (): EchoSubstat => ["none", 0]);
  return rerollSubstats(blank, blank.map(() => false), random);
}

/** Substats as the flat fields an echo is saved with. */
export function substatFields(substats: EchoSubstat[]): Record<string, string | number> {
  return Object.fromEntries(
    substats.flatMap(([stat, value], i) => [
      [`echoSubStatsType${i + 1}`, stat],
      [`echoSubStatsValue${i + 1}`, value],
    ]),
  );
}
