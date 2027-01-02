import { describe, it, expect } from "vitest";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";
import type { TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";
import { enemyDamageTakenFor, isTuneRupture, sumDamageTaken, type EnemyDamageTaken } from "../../src/enemies/damageTaken";
import { allEnemiesList, browsableEnemies, resolveEnemyDamageTaken, shownEnemyKey } from "../../src/enemies";
import { optimize, type OptimizerContext } from "../../src/calculator/optimizer";
import { createSerializableContext } from "../../src/workers/optimizerRun";

// Enemy damage-taken bonuses (#827): Polemos takes 60% more Tune Concord DMG,
// Ceto 80% more Tune Rupture DMG; applied automatically, never saved.
// #828 adds the older enemies' always-on lines.
const base: TeamEnemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Overlord", enemyBaseDef: 1600 };
const allTen = { normal: 10, skill: 10, liberation: 10, intro: 10, forte: 10, outro: 10 };

async function hit(attackKey: string, enemyBrowserKey: string | null, characterKey = "Lucielle", type = "forteCircuit") {
  const built = await buildCharacterCalculationContext(
    characterKey,
    { [characterKey]: { talents: allTen } },
    { ...base, enemyBrowserKey },
  );
  const action = { id: "a1", order: 0, type, key: attackKey, count: 1 };
  const resolved = resolveRotationActionToAttackData(action, built.chosenChar, built.characterLevel);
  built.context.rotationsList = [{ id: "r1", name: "r1", duration: 10, order: 0, attacks: [resolved] }];
  return calcDamages(built.context).rotations[0].attacks[0].damage;
}

const CONCORD = "TuneConcordResponseChamberedRoundDMG";
const RUPTURE = "TuneRuptureResponseChamberedRoundDMG";

describe("enemy data", () => {
  it("lists the 4.0 enemies' bonuses", () => {
    expect(resolveEnemyDamageTaken("polemos")).toEqual([{ kind: "TuneConcord", value: 60 }]);
    expect(resolveEnemyDamageTaken("ceto")).toEqual([{ kind: "TuneRupture", value: 80 }]);
    expect(resolveEnemyDamageTaken("crownless")).toEqual([]);
    expect(resolveEnemyDamageTaken(null)).toEqual([]);
    expect(resolveEnemyDamageTaken("notAnEnemy")).toEqual([]);
  });

  it("lists the older enemies' bonuses, on every entry of the same enemy (#828)", () => {
    const expected: Record<string, EnemyDamageTaken[]> = {
      Hyvatia: [{ kind: "TuneRupture", value: 100 }],
      "Star Gazer of Silent Void": [{ kind: "TuneRupture", value: 100 }],
      "Nightmare: Adam Smasher": [{ kind: "Hack", value: 60 }],
      "Reminiscence - Nightmare: Adam Smasher": [{ kind: "Hack", value: 60 }],
      "Fog Lionarch": [{ kind: "EchoSkill", value: 60 }],
      Denia: [{ kind: "NegativeStatus", value: 25, zone: "vulnerability" }],
      "Reminiscence: Denia": [{ kind: "NegativeStatus", value: 25, zone: "vulnerability" }],
      "Frostbite Coleoid": [{ kind: "EchoSkill", value: 80 }, { kind: "NegativeStatus", value: 80, except: "GlacioChafe" }],
      "Windlash Coleoid": [{ kind: "EchoSkill", value: 80 }, { kind: "NegativeStatus", value: 80, except: "AeroErosion" }],
    };
    for (const [name, damageTaken] of Object.entries(expected)) {
      const entries = allEnemiesList.filter((enemy) => enemy.name === name);
      expect(entries.length, name).toBeGreaterThan(0);
      for (const entry of entries) expect(entry.damageTaken, entry.key).toEqual(damageTaken);
    }
  });

  it("gives Polemos and Ceto Defense Level 3, and has Level 1 enemies", () => {
    const byKey = Object.fromEntries(allEnemiesList.map((enemy) => [enemy.key, enemy]));
    expect(byKey.polemos.baseDef).toBe(1600);
    expect(byKey.ceto.baseDef).toBe(1600);
    expect(allEnemiesList.some((enemy) => enemy.baseDef === 0)).toBe(true);
  });
});

describe("browsableEnemies", () => {
  const named = (name: string) => browsableEnemies.filter((enemy) => enemy.name === name).map((enemy) => enemy.key);

  it("shows identical enemies once, and keeps ones with different stats", () => {
    expect(named("Hyvatia")).toEqual(["hyvatia"]);
    expect(named("Exile")).toEqual(["exile"]);
    expect(named("Hecate")).toEqual(["hecate", "hecate2"]);
    expect(new Set(browsableEnemies.map((e) => e.name))).toEqual(new Set(allEnemiesList.map((e) => e.name)));
  });

  it("finds the shown entry for a saved key that isn't listed", () => {
    expect(shownEnemyKey("hyvatia2")).toBe("hyvatia");
    expect(shownEnemyKey("hyvatia")).toBe("hyvatia");
    expect(shownEnemyKey(null)).toBeNull();
    expect(resolveEnemyDamageTaken("hyvatia2")).toHaveLength(1);
  });
});

describe("enemyDamageTakenFor", () => {
  const concord = { type: "TuneBreak", subType: "TuneConcord" };
  const rupture = { type: "TuneBreak" };
  const hack = { type: "TuneBreak", subType: "Hack" };
  const basic = { type: "Basic" };
  const echo = { type: "Echo" };
  const chafe = { type: "ElementalEffect", subType: "GlacioChafe" };
  const flare = { type: "ElementalEffect", subType: "ElectroFlare" };
  const zaniHeavy = { type: "Heavy", subType: "SpectroFrazzle" };
  const hits = [concord, rupture, hack, basic, echo, chafe, flare, zaniHeavy];
  const bonuses = (damageTaken: EnemyDamageTaken[]) =>
    hits.map((attack) => {
      const matching = enemyDamageTakenFor(attack, damageTaken);
      return sumDamageTaken(matching, "dmgMultiplier") + sumDamageTaken(matching, "vulnerability");
    });

  it("matches only the kind the enemy takes more of", () => {
    expect(bonuses([{ kind: "TuneConcord", value: 60 }])).toEqual([0.6, 0, 0, 0, 0, 0, 0, 0]);
    expect(bonuses([{ kind: "TuneRupture", value: 80 }])).toEqual([0, 0.8, 0, 0, 0, 0, 0, 0]);
    expect(bonuses([{ kind: "Hack", value: 60 }])).toEqual([0, 0, 0.6, 0, 0, 0, 0, 0]);
    expect(bonuses([{ kind: "EchoSkill", value: 60 }])).toEqual([0, 0, 0, 0, 0.6, 0, 0, 0]);
    expect(bonuses([{ kind: "NegativeStatus", value: 25, zone: "vulnerability" }])).toEqual([0, 0, 0, 0, 0, 0.25, 0.25, 0]);
    expect(enemyDamageTakenFor(concord, null)).toEqual([]);
  });

  it("raises the DMG Multiplier unless the line is Vulnerability", () => {
    const [hyvatia] = resolveEnemyDamageTaken("hyvatia");
    const [denia] = resolveEnemyDamageTaken("Denia");
    expect([sumDamageTaken([hyvatia], "dmgMultiplier"), sumDamageTaken([hyvatia], "vulnerability")]).toEqual([1, 0]);
    expect([sumDamageTaken([denia], "dmgMultiplier"), sumDamageTaken([denia], "vulnerability")]).toEqual([0, 0.25]);
  });

  it("leaves out the status the enemy is immune to", () => {
    expect(bonuses(resolveEnemyDamageTaken("frostbiteColeoid"))).toEqual([0, 0, 0, 0, 0.8, 0, 0.8, 0]);
  });

  it("treats a Tune Break hit with no subType as Tune Rupture", () => {
    expect([concord, rupture, hack, basic].map(isTuneRupture)).toEqual([false, true, false, false]);
  });
});

describe("damage", () => {
  it("Polemos: Tune Concord hits deal 1.6x, Tune Rupture hits don't change", async () => {
    const plainConcord = (await hit(CONCORD, null)).totalDamage;
    const polemosConcord = await hit(CONCORD, "polemos");
    expect(plainConcord).toBeGreaterThan(0);
    expect(polemosConcord.totalDamage / plainConcord).toBeCloseTo(1.6, 3);
    expect(polemosConcord.totalDamageContext.enemyDamageTaken).toEqual([{ kind: "TuneConcord", value: 60 }]);
    expect((await hit(RUPTURE, "polemos")).totalDamage).toBeCloseTo((await hit(RUPTURE, null)).totalDamage);
  });

  it("Ceto: Tune Rupture hits deal 1.8x, Tune Concord hits don't change", async () => {
    const plain = (await hit(RUPTURE, null)).totalDamage;
    expect((await hit(RUPTURE, "ceto")).totalDamage / plain).toBeCloseTo(1.8, 3);
    expect((await hit(CONCORD, "ceto")).totalDamage).toBeCloseTo((await hit(CONCORD, null)).totalDamage);
  });

  it("leaves other hits alone", async () => {
    const basicKey = "BasicAttackRodTechniqueStage1DMG";
    expect((await hit(basicKey, "polemos", "Lucielle", "basic")).totalDamage).toBeCloseTo(
      (await hit(basicKey, null, "Lucielle", "basic")).totalDamage,
    );
    expect((await hit(CONCORD, "hyvatia")).totalDamage).toBeCloseTo((await hit(CONCORD, null)).totalDamage);
  });
});

describe("older enemies' damage (#828)", () => {
  const statuses = ["SpectroFrazzle", "AeroErosion", "FusionBurst", "ElectroFlare", "GlacioChafe"];
  async function statusHit(status: string, enemyBrowserKey: string | null) {
    const built = await buildCharacterCalculationContext("Hiyuki", { Hiyuki: { talents: allTen } }, { ...base, enemyBrowserKey });
    built.context.rotationsList = [{
      id: "r1", name: "r1", duration: 10, order: 0,
      attacks: [{ key: `ElementalEffect${status}`, type: "ElementalEffect", subType: status, element: "Glacio", count: 2, stacks: 3, talents: [] }],
    }];
    return calcDamages(built.context).rotations[0].attacks[0].damage;
  }
  const ratio = async (key: string, enemy: string, character?: string, type?: string) =>
    (await hit(key, enemy, character, type)).avgDamage / (await hit(key, null, character, type)).avgDamage;

  it("Hyvatia doubles Tune Rupture hits only", async () => {
    expect(await ratio(RUPTURE, "hyvatia")).toBeCloseTo(2, 3);
    expect(await ratio(CONCORD, "hyvatia")).toBeCloseTo(1, 6);
  });

  it("Hyvatia's bonus is in the DMG Multiplier, so it adds up with other DMG Multiplier buffs", async () => {
    const context = (await hit(RUPTURE, "hyvatia")).totalDamageContext;
    const plain = (await hit(RUPTURE, null)).totalDamageContext;
    expect(context.talentModifierMultiply - plain.talentModifierMultiply).toBeCloseTo(1, 6);
    expect(context.specialMultiplier).toBeCloseTo(plain.specialMultiplier, 6);
  });

  it("Nightmare: Adam Smasher takes 1.6x Hack DMG", async () => {
    expect(await ratio("HackResponseDataCrashDMG", "NightmareAdamSmasher", "Lucy")).toBeCloseTo(1.6, 3);
  });

  it("Denia takes 1.25x from every negative status, Glacio Bite included", async () => {
    for (const status of statuses) {
      const plain = await statusHit(status, null);
      const denia = await statusHit(status, "Denia");
      expect(plain.totalDamage, status).toBeGreaterThan(0);
      expect(denia.totalDamage / plain.totalDamage, status).toBeCloseTo(1.25, 6);
      expect(denia.totalDamageContext.enemyDamageTaken, status).toEqual([{ kind: "NegativeStatus", value: 25, zone: "vulnerability" }]);
    }
    expect(await ratio("GlacioBiteDMG", "Denia", "Hiyuki")).toBeCloseTo(1.25, 3);
  });

  it("the Coleoids leave out the status they're immune to", async () => {
    const ratios = async (enemy: string) =>
      Promise.all(statuses.map(async (s) => (await statusHit(s, enemy)).totalDamage / (await statusHit(s, null)).totalDamage));
    (await ratios("frostbiteColeoid")).forEach((r, i) => expect(r, statuses[i]).toBeCloseTo(statuses[i] === "GlacioChafe" ? 1 : 1.8, 6));
    (await ratios("windlashColeoid")).forEach((r, i) => expect(r, statuses[i]).toBeCloseTo(statuses[i] === "AeroErosion" ? 1 : 1.8, 6));
    expect(await ratio("GlacioBiteDMG", "frostbiteColeoid", "Hiyuki")).toBeCloseTo(1, 6);
  });

  it("raises Hsin's Heart of Thunder proc as a whole, kit multiplier included", async () => {
    const proc = async (enemyBrowserKey: string | null) => {
      const built = await buildCharacterCalculationContext("Hsin", { Hsin: { talents: allTen } }, { ...base, enemyBrowserKey });
      built.context.rotationsList = [{
        id: "r1", name: "r1", duration: 10, order: 0,
        attacks: [{ key: "HeartOfThunderDelayedDMG", type: "ElementalEffect", subType: "ElectroFlare", element: "Electro", count: 1, stacks: 5, heartOfThunderStacks: 5 }],
      }];
      return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage;
    };
    const plain = await proc(null);
    expect(plain).toBeGreaterThan(0);
    expect((await proc("frostbiteColeoid")) / plain).toBeCloseTo(1.8, 6);
    expect((await proc("Denia")) / plain).toBeCloseTo(1.25, 6);
  });

  it("Fog Lionarch takes 1.6x Echo Skill DMG", async () => {
    const echoHit = async (enemyBrowserKey: string | null) => {
      const built = await buildCharacterCalculationContext("Hiyuki", { Hiyuki: { talents: allTen } }, { ...base, enemyBrowserKey });
      built.context.rotationsList = [{
        id: "r1", name: "r1", duration: 10, order: 0,
        attacks: [{ key: "TestEchoDMG", type: "Echo", actionType: "echoAttacks", element: "Glacio", count: 1, talents: { 5: "100%" }, stat: "ATK" }],
      }];
      return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage;
    };
    expect(await echoHit(null)).toBeGreaterThan(0);
    expect((await echoHit("fogLionarch")) / (await echoHit(null))).toBeCloseTo(1.6, 3);
  });
});

describe("optimizer", () => {
  it("scores a Tune Concord hit on Polemos like the calculator does", async () => {
    const character = "Lucielle";
    const characters = { [character]: { talents: allTen } };
    const built = await buildCharacterCalculationContext(character, characters, { ...base, enemyBrowserKey: "polemos" });
    const context = {
      ...built,
      character,
      enemyLevel: 90,
      enemyBaseDef: 1600,
      enemyDamageTaken: resolveEnemyDamageTaken("polemos"),
      enemyResist: 0.1,
      enemyType: "Overlord",
      rotationsList: [],
      characters,
      activeCharacterBuffs: {},
      activeCharacterResonanceChains: {},
      activeStance: null,
      echoSetPassivesConfig: {},
      getRotationById: () => null,
    } as unknown as OptimizerContext;
    const echoes = [4, 4, 3, 3, 1].map((type, i) => ({
      echo: `E${i}`, type, echoId: `e${i}`, echoSet: "TestSet", rank: 5, stat: "ATK", echoSubStatsType1: "ATK", echoSubStatsValue1: 5,
    }));
    const scored = optimize(echoes, context, [], 1, ["E0"], [], {}, {}, `Attack:forteCircuitAttacks|${CONCORD}`, "Average")[0].targetValue;
    expect(scored).toBeCloseTo((await hit(CONCORD, "polemos")).avgDamage, 4);
  });

  it("sends the enemy's bonus to the workers", () => {
    const damageTaken = resolveEnemyDamageTaken("frostbiteColeoid");
    expect(createSerializableContext({ enemyLevel: 90, enemyDamageTaken: damageTaken }).enemyDamageTaken).toEqual(damageTaken);
  });
});
