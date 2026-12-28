import { describe, expect, it } from "vitest";
import { subStats, subStatsTable } from "../../src/echoes/stats";
import { getSubStatRollDistribution } from "../../src/echoes/substatRollRates";
import {
  canUseTransducer,
  randomSubstats,
  rerollSubstats,
  substatFields,
  transducerCost,
  type EchoSubstat,
} from "../../src/echoes/transducer";

const SUBSTATS: EchoSubstat[] = [
  ["CritRate", 9.3],
  ["CritDMG", 17.4],
  ["ATK_FLAT", 40],
  ["DEF", 10],
  ["HP_FLAT", 430],
];
const finished = (overrides = {}) => ({ rank: 5, ...substatFields(SUBSTATS), ...overrides });

// Small seeded generator (mulberry32), so the rate checks can't flake.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("transducerCost", () => {
  it("is 1 up to 2 locks, 2 for 3, 3 for 4, and impossible with all 5 locked", () => {
    expect([0, 1, 2, 3, 4, 5].map(transducerCost)).toEqual([1, 1, 1, 2, 3, null]);
  });
});

describe("canUseTransducer", () => {
  it("takes a fully tuned 5★ echo, whatever type its rank is saved as", () => {
    expect(canUseTransducer(finished())).toBe(true);
    expect(canUseTransducer(finished({ rank: "5" }))).toBe(true);
  });

  it("refuses lower ranks, open slots, repeated substats and values that aren't real rolls", () => {
    expect(canUseTransducer(finished({ rank: 4 }))).toBe(false);
    expect(canUseTransducer(finished({ echoSubStatsType5: "none" }))).toBe(false);
    expect(canUseTransducer(finished({ echoSubStatsType5: "CritRate", echoSubStatsValue5: 6.3 }))).toBe(false);
    expect(canUseTransducer(finished({ echoSubStatsValue5: 0 }))).toBe(false);
  });
});

describe("rerollSubstats", () => {
  it("keeps locked slots, never repeats a substat, and only gives real rolls", () => {
    const random = seeded(1);
    for (let mask = 0; mask < 32; mask++) {
      const locked = SUBSTATS.map((_, i) => Boolean(mask & (1 << i)));
      for (let n = 0; n < 50; n++) {
        const next = rerollSubstats(SUBSTATS, locked, random);
        locked.forEach((isLocked, i) => isLocked && expect(next[i]).toEqual(SUBSTATS[i]));
        expect(new Set(next.map(([stat]) => stat)).size).toBe(5);
        for (const [stat, value] of next) expect(subStatsTable[stat]).toContain(value);
      }
    }
  });

  it("doesn't change the substats it was given", () => {
    const before = structuredClone(SUBSTATS);
    rerollSubstats(SUBSTATS, [false, false, false, false, false], seeded(2));
    expect(SUBSTATS).toEqual(before);
  });

  it("can give back the exact same substat and value", () => {
    const random = seeded(3);
    const locked = [true, true, true, true, false];
    const same = Array.from({ length: 2000 }, () => rerollSubstats(SUBSTATS, locked, random)[4]).filter(
      ([stat, value]) => stat === "HP_FLAT" && value === 430,
    );
    expect(same.length).toBeGreaterThan(0);
  });

  it("draws each open substat equally and its value at the published rates", () => {
    const random = seeded(4);
    const locked = [true, true, true, true, false];
    const runs = 90_000;
    const seen = new Map<string, number>();
    for (let n = 0; n < runs; n++) {
      const [stat, value] = rerollSubstats(SUBSTATS, locked, random)[4];
      seen.set(stat, (seen.get(stat) ?? 0) + 1);
      seen.set(`${stat}:${value}`, (seen.get(`${stat}:${value}`) ?? 0) + 1);
    }
    const open = subStats.filter((stat) => !SUBSTATS.slice(0, 4).some(([kept]) => kept === stat));
    expect(open).toHaveLength(9);
    for (const stat of open) {
      const count = seen.get(stat)!;
      expect(count / runs).toBeCloseTo(1 / 9, 2);
      for (const { value, chance } of getSubStatRollDistribution(stat)) {
        expect(Math.abs((seen.get(`${stat}:${value}`) ?? 0) / count - chance)).toBeLessThan(0.02);
      }
    }
  });

  it("stays in range at both ends of the random numbers", () => {
    const open = [false, false, false, false, false];
    for (const edge of [0, 1 - Number.EPSILON]) {
      for (const [stat, value] of rerollSubstats(SUBSTATS, open, () => edge)) {
        expect(subStatsTable[stat]).toContain(value);
      }
    }
  });

  it("makes up a finished echo's substats", () => {
    for (let i = 0; i < 200; i++) expect(canUseTransducer({ rank: 5, ...substatFields(randomSubstats()) })).toBe(true);
  });
});
