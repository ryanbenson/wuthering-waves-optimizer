import type { EchoSubstat } from "./transducer";
import { transducerCost } from "./transducer";
import {
  ECHO_SUBSTAT_SLOTS,
  TOTAL_SUBSTAT_TYPES,
  choose,
  rollChanceAtLeast,
  type TuningGoal,
} from "./tuningOdds";

// How many Transducers a goal takes on a finished echo, solved exactly (no
// simulation, ADR 0044). Same rules and rates as transducer.ts. Pure TS.
//
// The only thing that matters about an echo is which goal lines it meets, so
// a state is a bitmask of met lines (at most 32). Before each reroll the
// player picks which met lines to lock, and afterwards keeps the roll only if
// it leaves them closer. Locking anything else never helps: it uses up a slot.

export interface TransducerGoalOdds {
  /** Average Transducers, playing the best way. 0 when the goal is already met. */
  average: number;
  /** Fewest Transducers that give at least a 50% / 90% chance. */
  half: number;
  ninety: number;
  /** Goal substats to lock for the next reroll, and what that reroll costs. */
  lock: string[];
  cost: number;
  /** Goal substats the echo already has, at or above their minimum. */
  met: string[];
}

interface Policy {
  value: number;
  lock: number;
  cost: number;
}

const bitCount = (mask: number) => {
  let count = 0;
  for (let m = mask; m; m &= m - 1) count++;
  return count;
};

/** Chance of each set of met lines after a reroll with `lock` (met lines) locked. */
function rerollOutcomes(lock: number, qualify: number[]): Array<[state: number, chance: number]> {
  const lines = qualify.length;
  const open = ECHO_SUBSTAT_SLOTS - bitCount(lock);
  const pool = TOTAL_SUBSTAT_TYPES - bitCount(lock);
  const others = TOTAL_SUBSTAT_TYPES - lines;
  const free = ((1 << lines) - 1) & ~lock;
  const byState = new Map<number, number>();
  // Every set of goal substats that could be drawn, then every way their values can land.
  for (let drawn = free; ; drawn = (drawn - 1) & free) {
    const fill = open - bitCount(drawn);
    if (fill >= 0 && fill <= others) {
      const drawChance = choose(others, fill) / choose(pool, open);
      for (let high = drawn; ; high = (high - 1) & drawn) {
        let chance = drawChance;
        for (let i = 0; i < lines; i++) {
          if (drawn & (1 << i)) chance *= high & (1 << i) ? qualify[i] : 1 - qualify[i];
        }
        if (chance > 0) byState.set(lock | high, (byState.get(lock | high) ?? 0) + chance);
        if (!high) break;
      }
    }
    if (!drawn) break;
  }
  return [...byState];
}

/**
 * The cheapest way to play from every state. States are settled cheapest
 * first (as in Dijkstra): a roll is only worth keeping when it leads to a
 * cheaper state, so each state's cost depends only on ones already settled.
 */
function solvePolicy(qualify: number[], outcomes: Array<Array<[number, number]>>): Policy[] {
  const states = 1 << qualify.length;
  const settled: Policy[] = [];
  settled[states - 1] = { value: 0, lock: 0, cost: 0 };
  for (let left = states - 1; left > 0; left--) {
    let next = -1;
    let best: Policy = { value: Infinity, lock: 0, cost: 0 };
    for (let state = 0; state < states - 1; state++) {
      if (settled[state]) continue;
      for (let lock = state; ; lock = (lock - 1) & state) {
        const cost = transducerCost(bitCount(lock))!;
        let progress = 0;
        let after = 0;
        for (const [to, chance] of outcomes[lock]) {
          if (!settled[to]) continue;
          progress += chance;
          after += chance * settled[to].value;
        }
        const value = progress > 0 ? (cost + after) / progress : Infinity;
        if (next < 0 || value < best.value) {
          next = state;
          best = { value, lock, cost };
        }
        if (!lock) break;
      }
    }
    settled[next] = best;
  }
  return settled;
}

type Matrix = Float64Array[];

function multiply(a: Matrix, b: Matrix): Matrix {
  return a.map((row) => {
    const out = new Float64Array(row.length);
    row.forEach((mass, k) => {
      if (mass) for (let j = 0; j < out.length; j++) out[j] += mass * b[k][j];
    });
    return out;
  });
}

/**
 * Fewest Transducers for each of `chances` (ascending) of having finished.
 * Spending is a Markov chain with one step per Transducer, so a reroll that
 * costs 3 waits two steps before it lands. Hard goals take thousands of steps,
 * so the steps are doubled (step, step², step⁴…) rather than walked.
 */
function spentForChances(
  start: number,
  policy: Policy[],
  outcomes: Array<Array<[number, number]>>,
  chances: number[],
): number[] {
  const done = policy.length - 1;
  // Only the states this echo can pass through, each with a slot per waiting step.
  const slot = new Map<number, number>();
  let size = 0;
  const queue = [start];
  const keeps = (from: number, to: number) => policy[to].value < policy[from].value;
  for (const state of queue) {
    if (slot.has(state)) continue;
    slot.set(state, size);
    size += Math.max(policy[state].cost, 1);
    if (state === done) continue;
    for (const [to] of outcomes[policy[state].lock]) if (keeps(state, to)) queue.push(to);
  }

  const step: Matrix = Array.from({ length: size }, () => new Float64Array(size));
  for (const [state, first] of slot) {
    if (state === done) {
      step[first][first] = 1;
      continue;
    }
    const landing = first + policy[state].cost - 1;
    for (let wait = first; wait < landing; wait++) step[wait][wait + 1] = 1;
    for (const [to, chance] of outcomes[policy[state].lock]) {
      step[landing][keeps(state, to) ? slot.get(to)! : first] += chance;
    }
  }

  const from = slot.get(start)!;
  const finish = slot.get(done)!;
  const powers: Matrix[] = [step];
  while (powers[powers.length - 1][from][finish] < chances[chances.length - 1]) {
    const last = powers[powers.length - 1];
    powers.push(multiply(last, last));
  }
  return chances.map((chance) => {
    // The most steps that still fall short of the chance, plus one.
    let at: Matrix = [new Float64Array(size)];
    at[0][from] = 1;
    let steps = 0;
    for (let k = powers.length - 1; k >= 0; k--) {
      const next = multiply(at, powers[k]);
      if (next[0][finish] < chance - 1e-12) {
        at = next;
        steps += 2 ** k;
      }
    }
    return steps + 1;
  });
}

/**
 * What a goal takes on this echo, or null when there is no goal or it has
 * more lines than an echo has substats.
 */
export function transducerGoalOdds(current: EchoSubstat[], goal: TuningGoal): TransducerGoalOdds | null {
  if (!goal.length || goal.length > ECHO_SUBSTAT_SLOTS) return null;
  const isMet = goal.map(({ stat, min }) =>
    current.some(([has, value]) => has === stat && (min == null || value >= min)),
  );
  const met = goal.filter((_, i) => isMet[i]).map(({ stat }) => stat);
  if (met.length === goal.length) return { average: 0, half: 0, ninety: 0, lock: [], cost: 0, met };

  const qualify = goal.map(({ stat, min }) => rollChanceAtLeast(stat, min));
  const states = 1 << goal.length;
  // Locking every line is only possible once the goal is met, when nothing is left to reroll.
  const outcomes = Array.from({ length: states - 1 }, (_, lock) => rerollOutcomes(lock, qualify));
  const policy = solvePolicy(qualify, outcomes);
  const start = isMet.reduce((mask, isLineMet, i) => (isLineMet ? mask | (1 << i) : mask), 0);
  const { value, lock, cost } = policy[start];
  const [half, ninety] = spentForChances(start, policy, outcomes, [0.5, 0.9]);
  return {
    average: value,
    half,
    ninety,
    lock: goal.filter((_, i) => lock & (1 << i)).map(({ stat }) => stat),
    cost,
    met,
  };
}
