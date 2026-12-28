import { describe, expect, it } from "vitest";
import { subStats, subStatsTable } from "../../src/echoes/stats";
import { rerollSubstats, transducerCost, type EchoSubstat } from "../../src/echoes/transducer";
import { transducerGoalOdds } from "../../src/echoes/transducerOdds";
import { rollChanceAtLeast, type TuningGoal } from "../../src/echoes/tuningOdds";

const NONE: EchoSubstat[] = [["HP", 7.9], ["HP_FLAT", 430], ["DEF", 10], ["DEF_FLAT", 50], ["ATK_FLAT", 40]];
const DOUBLE_CRIT: EchoSubstat[] = [["CritRate", 9.3], ["CritDMG", 17.4], ["ATK_FLAT", 40], ["DEF", 10], ["HP_FLAT", 430]];
const any = (...stats: string[]): TuningGoal => stats.map((stat) => ({ stat, min: null }));

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("transducerGoalOdds", () => {
  it("one substat, any roll: 5 of 13 each time, so 13/5 on average", () => {
    const odds = transducerGoalOdds(NONE, any("CritRate"))!;
    expect(odds.average).toBeCloseTo(13 / 5, 10);
    // 1 - (8/13)^n first passes 50% at 2 and 90% at 5.
    expect([odds.half, odds.ninety]).toEqual([2, 5]);
    expect(odds).toMatchObject({ lock: [], cost: 1, met: [] });
  });

  it("one substat with a minimum: the draw times the roll", () => {
    const chance = (5 / 13) * rollChanceAtLeast("CritRate", 9.9);
    const odds = transducerGoalOdds(NONE, [{ stat: "CritRate", min: 9.9 }])!;
    expect(odds.average).toBeCloseTo(1 / chance, 8);
    expect(odds.half).toBe(Math.ceil(Math.log(0.5) / Math.log(1 - chance)));
    expect(odds.ninety).toBe(Math.ceil(Math.log(0.1) / Math.log(1 - chance)));
  });

  it("locks what the echo already has: 3 open slots of 11", () => {
    const odds = transducerGoalOdds(DOUBLE_CRIT, any("CritRate", "CritDMG", "ATK"))!;
    expect(odds.average).toBeCloseTo(11 / 3, 10);
    expect(odds).toMatchObject({ lock: ["CritRate", "CritDMG"], cost: 1, met: ["CritRate", "CritDMG"] });
  });

  it("with four met, weighs 3 Transducers a try against cheaper rerolls", () => {
    // Locking all four: 1 open slot of 9 at 3 each, so never worse than 27.
    const goal = any("CritRate", "CritDMG", "ATK_FLAT", "DEF", "ATK");
    expect(transducerGoalOdds(DOUBLE_CRIT, goal)!.average).toBeLessThanOrEqual(27);
  });

  it("pins the figures shown in the design, and 32.1 for five chosen substats", () => {
    const sample = transducerGoalOdds(DOUBLE_CRIT, [...any("CritRate", "CritDMG"), { stat: "ATK", min: 8.6 }])!;
    expect(sample.average).toBeCloseTo(5.637, 3);
    expect([sample.half, sample.ninety]).toEqual([4, 12]);
    const five = transducerGoalOdds(NONE, any("CritRate", "CritDMG", "ATK", "EnergyRegen", "BasicAttackDMGBonus"))!;
    expect(five.average).toBeCloseTo(32.089, 3);
    expect([five.half, five.ninety]).toEqual([25, 66]);
  });

  it("a substat that rolled too low doesn't count as met", () => {
    const odds = transducerGoalOdds(DOUBLE_CRIT, [{ stat: "CritRate", min: 9.9 }])!;
    expect(odds.met).toEqual([]);
    expect(odds.lock).toEqual([]);
  });

  it("is free when the goal is met, and null with no goal", () => {
    expect(transducerGoalOdds(DOUBLE_CRIT, any("CritRate", "CritDMG"))).toMatchObject({ average: 0, half: 0, ninety: 0 });
    expect(transducerGoalOdds(DOUBLE_CRIT, [])).toBeNull();
  });

  it("agrees with playing it out on the simulator's own rerolls", () => {
    // Follows the advice for each echo, keeping a roll only when it's closer.
    const goal: TuningGoal = [{ stat: "CritRate", min: 8.1 }, { stat: "CritDMG", min: null }, { stat: "ATK", min: null }, { stat: "EnergyRegen", min: null }];
    const cache = new Map<string, NonNullable<ReturnType<typeof transducerGoalOdds>>>();
    const oddsOf = (echo: EchoSubstat[]) => {
      const key = goal.map(({ stat, min }) => echo.some(([s, v]) => s === stat && (min == null || v >= min))).join();
      if (!cache.has(key)) cache.set(key, transducerGoalOdds(echo, goal)!);
      return cache.get(key)!;
    };
    const random = seeded(7);
    const runs = 4000;
    const spent = Array.from({ length: runs }, () => {
      let echo = NONE;
      let used = 0;
      for (let odds = oddsOf(echo); odds.average > 0; odds = oddsOf(echo)) {
        const locked = echo.map(([stat]) => odds.lock.includes(stat));
        const next = rerollSubstats(echo, locked, random);
        used += transducerCost(odds.lock.length)!;
        if (oddsOf(next).average < odds.average) echo = next;
      }
      return used;
    });
    const mean = spent.reduce((a, b) => a + b, 0) / runs;
    const error = Math.sqrt(spent.reduce((a, b) => a + (b - mean) ** 2, 0) / runs / runs);
    const odds = oddsOf(NONE);
    expect(Math.abs(mean - odds.average)).toBeLessThan(4 * error);
    for (const [budget, chance] of [[odds.half, 0.5], [odds.ninety, 0.9]]) {
      const within = (n: number) => spent.filter((s) => s <= n).length / runs;
      expect(within(budget)).toBeGreaterThan(chance - 0.035);
      expect(within(budget - 1)).toBeLessThan(chance + 0.035);
    }
  });

  it("solves the hardest goals: five top rolls, with sane marks", () => {
    const goal = subStats.slice(0, 5).map((stat) => ({ stat, min: subStatsTable[stat].at(-1)! }));
    const odds = transducerGoalOdds(NONE, goal)!;
    // Harder than the same five substats at any roll, by a lot.
    const anyRoll = transducerGoalOdds(NONE, goal.map(({ stat }) => ({ stat, min: null })))!;
    expect(odds.average).toBeGreaterThan(10 * anyRoll.average);
    expect(odds.half).toBeLessThan(odds.average);
    expect(odds.ninety).toBeGreaterThan(odds.average);
  });
});
