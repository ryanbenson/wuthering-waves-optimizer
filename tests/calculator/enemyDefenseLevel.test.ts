import { describe, it, expect } from "vitest";
import {
  calcDamage,
  calcTuneBreak,
  getAeroErosionDamage,
  getDefenseModifier,
  getElectroFlareDamage,
  getEnemyDefense,
  getFusionBurstDamage,
  getGlacioBiteForteDamage,
  getGlacioChafeDamage,
  getSpectroFrazzleDamage,
} from "../../src/calculator/calculator";
import {
  buildCharacterCalculationContext,
  resolveTeamEnemyConfig,
  type TeamEnemyConfig,
} from "../../src/calculator/buildCharacterContext";
import { calcDamages } from "../../src/calculator/attacks";
import { optimize, type OptimizerContext } from "../../src/calculator/optimizer";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { getDefenseLevel, resolveEnemyBaseDef } from "../../src/enemies/defenseLevel";
import { createSerializableContext } from "../../src/workers/optimizerRun";

// Enemy Defense Levels and Tune Concord's DEF ignore (#791).
const enemy = (overrides: Partial<TeamEnemyConfig> = {}): TeamEnemyConfig => ({
  enemyLevel: 90,
  enemyResist: 0.1,
  enemyType: "Calamity",
  ...overrides,
});

const CONCORD = [
  { character: "Anna", group: "forteCircuitAttacks", type: "forteCircuit", key: "TuneConcordResponseBloomOfVoracityDMG", rupture: "TuneRuptureResponseBloomOfVoracityDMG" },
  { character: "Lucielle", group: "forteCircuitAttacks", type: "forteCircuit", key: "TuneConcordResponseChamberedRoundDMG", rupture: "TuneRuptureResponseChamberedRoundDMG" },
];

const DEF_IGNORE_50 = { customBuffs: { DEFIgnore: 50 } };

async function attackResult(character: string, type: string, key: string, config: TeamEnemyConfig, record: Record<string, unknown> = {}) {
  const built = await buildCharacterCalculationContext(character, { [character]: record }, config);
  const attack = resolveRotationActionToAttackData({ id: "a", order: 0, type, key, count: 1 }, built.chosenChar, built.characterLevel);
  built.context.rotationsList = [{ id: "r", name: "r", duration: 10, order: 0, attacks: [attack] }];
  return calcDamages(built.context).rotations[0].attacks[0].damage;
}

describe("getEnemyDefense with a base DEF", () => {
  it("is exactly the old 8L + 792 at the default base of 800, for every level", () => {
    for (let level = 1; level <= 120; level += 1) {
      expect(getEnemyDefense(level)).toBe(8 * level + 792);
      expect(getEnemyDefense(level, 800)).toBe(8 * level + 792);
    }
  });

  it("matches the datamined DEF of a base 1600 enemy at level 100", () => {
    expect(getEnemyDefense(100, 1600)).toBe(3184);
  });

  it("rounds down, and accepts a base of 0", () => {
    expect(getEnemyDefense(50, 333)).toBe(496); // 496.17
    expect(getEnemyDefense(90, 0)).toBe(0);
  });
});

describe("DEF multiplier with a base DEF", () => {
  it("is 0.335 for base 1600 at level 90 vs 90, and 0.386 with 20% DEF Ignore", () => {
    expect(getDefenseModifier("90", 90, 0, 0, 1600)).toBeCloseTo(1520 / (1520 + 3024), 10);
    expect(getDefenseModifier("90", 90, 0.2, 0, 1600)).toBeCloseTo(1520 / (1520 + 3024 * 0.8), 10);
  });

  it("is 1 at 100% DEF Ignore, whatever the enemy's DEF", () => {
    for (const baseDef of [0, 800, 1600]) expect(getDefenseModifier("90", 90, 1, 0, baseDef)).toBe(1);
  });
});

describe("every damage type that uses DEF", () => {
  const ratio = getDefenseModifier("90", 90, 0, 0, 1600) / getDefenseModifier("90", 90, 0, 0, 800);
  const status = [0, 0, 0, 0, 0, 1, 1, 5] as const;
  const cases: [string, (baseDef?: number) => any][] = [
    ["calcDamage", (b) => calcDamage("90", 90, 0.1, "50%*2+30%", 2000, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, "", 0, 0, 0, 0, 0, 0, 0, b)],
    ["calcTuneBreak", (b) => calcTuneBreak("1600%", "90", 90, 0.1, "Calamity", 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, b)],
    ["Spectro Frazzle", (b) => getSpectroFrazzleDamage("90", 90, 0.1, ...status, b)],
    ["Aero Erosion", (b) => getAeroErosionDamage("90", 90, 0.1, ...status, b)],
    ["Fusion Burst", (b) => getFusionBurstDamage("90", 90, 0.1, ...status, b)],
    ["Glacio Chafe", (b) => getGlacioChafeDamage("90", 90, 0.1, ...status, b)],
    ["Electro Flare", (b) => getElectroFlareDamage("90", 90, 0.1, ...status, 0, b)],
    ["Glacio Bite", (b) => getGlacioBiteForteDamage("90", 90, 0.1, 0, 0, 0, 0, 0, 0, 1, "102%", 0, b)],
  ];

  it.each(cases)("%s: base 800 is the default, 1600 lowers it by the DEF multiplier", (_name, run) => {
    const base = run();
    expect(base.totalDamage).toBeGreaterThan(0);
    expect(run(800).totalDamage).toBe(base.totalDamage);
    expect(run(1600).totalDamage / base.totalDamage).toBeCloseTo(ratio, 10);
    expect(run(1600).totalDamageContext).toMatchObject({ enemyBaseDef: 1600, enemyDef: 3024 });
  });
});

describe("base DEF through the character context", () => {
  it("calculates an old save, with no base DEF, as 800", async () => {
    expect(resolveTeamEnemyConfig({ enemyLevel: 90 }).enemyBaseDef).toBe(800);
    const old = await attackResult("Calcharo", "basic", "Part1Damage", enemy());
    const explicit = await attackResult("Calcharo", "basic", "Part1Damage", enemy({ enemyBaseDef: 800 }));
    expect(old.totalDamage).toBeGreaterThan(0);
    expect(old).toEqual(explicit);
    expect(old.totalDamageContext.enemyDef).toBe(1512);
  });

  it("lowers a normal hit and a Tune Break hit against base 1600", async () => {
    for (const [type, key] of [["basic", "Part1Damage"], ["tuneBreak", "TuneBreakDMG"]]) {
      const normal = await attackResult("Calcharo", type, key, enemy());
      const tough = await attackResult("Calcharo", type, key, enemy({ enemyBaseDef: 1600 }));
      expect(tough.totalDamage / normal.totalDamage).toBeCloseTo((1520 / 4544) / (1520 / 3032), 6);
    }
  });
});

describe("Tune Concord DMG", () => {
  it.each(CONCORD)("ignores all DEF for $character, even with more DEF Ignore on top", async ({ character, type, key }) => {
    const normal = await attackResult(character, type, key, enemy());
    const tough = await attackResult(character, type, key, enemy({ enemyBaseDef: 1600 }));
    const extra = await attackResult(character, type, key, enemy({ enemyBaseDef: 1600 }), DEF_IGNORE_50);
    expect(normal.totalDamage).toBeGreaterThan(0);
    for (const result of [normal, tough, extra]) {
      expect(result.totalDamageContext.defenseModifier).toBe(1);
      expect(result.totalDamage).toBe(normal.totalDamage);
    }
  });

  it.each(CONCORD)("leaves $character's Tune Rupture response reduced by DEF", async ({ character, type, rupture }) => {
    const result = await attackResult(character, type, rupture, enemy({ enemyBaseDef: 1600 }));
    expect(result.totalDamageContext.defenseModifier).toBeCloseTo(1520 / 4544, 10);
    // The same buff the Tune Concord test uses does reach these hits.
    const buffed = await attackResult(character, type, rupture, enemy({ enemyBaseDef: 1600 }), DEF_IGNORE_50);
    expect(buffed.totalDamageContext.defIgnore).toBeCloseTo(0.5, 10);
  });
});

describe("optimizer", () => {
  async function optimizeAttack(character: string, target: string, enemyBaseDef?: number) {
    const built = await buildCharacterCalculationContext(character, { [character]: {} }, enemy({ enemyBaseDef }));
    const context = {
      ...built,
      character,
      enemyLevel: 90,
      enemyBaseDef,
      enemyResist: 0.1,
      enemyType: "Calamity",
      rotationsList: [],
      characters: { [character]: {} },
      activeCharacterBuffs: {},
      activeCharacterResonanceChains: {},
      activeStance: null,
      echoSetPassivesConfig: {},
      getRotationById: () => null,
    } as unknown as OptimizerContext;
    const echoes = [4, 4, 3, 3, 1].map((type, i) => ({
      echo: `E${i}`, type, echoId: `e${i}`, echoSet: "TestSet", rank: 5, stat: "ATK", echoSubStatsType1: "ATK", echoSubStatsValue1: 5,
    }));
    return optimize(echoes, context, [], 1, ["E0"], [], {}, {}, target, "Average")[0].targetValue;
  }

  it("ranks a normal hit against the enemy's base DEF", async () => {
    const target = "Attack:basicAttacks|Part1Damage";
    const normal = await optimizeAttack("Calcharo", target);
    expect(normal).toBeGreaterThan(0);
    expect((await optimizeAttack("Calcharo", target, 1600)) / normal).toBeCloseTo((1520 / 4544) / (1520 / 3032), 6);
  });

  it.each(CONCORD)("scores $character's Tune Concord response like the calculator does", async ({ character, group, type, key }) => {
    const scored = await optimizeAttack(character, `Attack:${group}|${key}`, 1600);
    // ATK doesn't scale Tune Break damage, so the test echoes change nothing.
    expect(scored).toBeCloseTo((await attackResult(character, type, key, enemy({ enemyBaseDef: 1600 }))).avgDamage, 4);
  });

  it("sends the base DEF to the workers", () => {
    expect(createSerializableContext({ enemyLevel: 90, enemyBaseDef: 1600 }).enemyBaseDef).toBe(1600);
  });
});

describe("Defense Level helpers", () => {
  it("reads missing or broken values as 800 and keeps 0", () => {
    for (const value of [undefined, null, "", "abc", -5, NaN]) expect(resolveEnemyBaseDef(value)).toBe(800);
    expect(resolveEnemyBaseDef(0)).toBe(0);
    expect(resolveEnemyBaseDef("1600")).toBe(1600);
  });

  it("maps base DEF to the level shown in game", () => {
    expect([0, 200, 201, 800, 801, 1600].map(getDefenseLevel)).toEqual([1, 1, 2, 2, 3, 3]);
  });
});
