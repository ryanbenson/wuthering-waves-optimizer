import { describe, expect, it } from "vitest";
import {
  buildAgentSnapshot,
  linkEquippedToInventory,
  prioritySubstats,
  rankTuning,
  sequenceFrom,
  snapshotFingerprint,
  topRotationAttacks,
  toAgentEcho,
  toPercent,
  type SnapshotInputs,
} from "../../src/agent/snapshot";
import { buildCharacterCalculationContext, resolveTeamEnemyConfig } from "../../src/calculator/buildCharacterContext";
import { toLiveStatValues } from "../../src/calculator/buildOnlyStats";
import { formatLiveStatValue } from "../../src/calculator/statSplit";
import { resolveCharacterSubstatWeights } from "../../src/characters/substatPriorities";
import { estimateEchoSwapImpactBatch } from "../../src/echoes/echoImpact";
import { estimateWeaponSwapImpactBatch } from "../../src/weapons/weaponImpact";
import { chatRequestSchema } from "../../api/_lib/agent/schema";
import { AGENT_MAX_BODY_BYTES } from "../../src/agent/protocol";
import { signedImpact, signedPercent } from "../../src/utils/signedDelta";
import { getSubstatScoreGrade } from "../../src/echoes/rating";
import { createSubstatMeasurer, typicalSubstatRoll } from "../../src/echoes/substatRollValue";
import { createRunContext } from "../../api/_lib/agent/context";
import { compareWeapons } from "../../api/_lib/agent/tools/compareWeapons";
import { rankEchoUpgrades } from "../../api/_lib/agent/tools/rankEchoUpgrades";
import { gameData } from "../api/agentFixtures";

function invEcho(echoId: string, overrides: Record<string, unknown> = {}) {
  return {
    echoId,
    echo: "GlacioDreadmane",
    type: 3,
    rank: 5,
    stat: "Glacio",
    echoSet: "FrostyResolve",
    echoSubStatsType1: "ATK",
    echoSubStatsValue1: "7.9",
    echoSubStatsType2: "HP_FLAT",
    echoSubStatsValue2: "470",
    echoSubStatsType3: "DEF",
    echoSubStatsValue3: "8.1",
    echoSubStatsType4: "EnergyRegen",
    echoSubStatsValue4: "6.8",
    echoSubStatsType5: "HeavyAttackDMGBonus",
    echoSubStatsValue5: "8.6",
    ...overrides,
  };
}

const WEAK = invEcho("weak");
const STRONG = invEcho("strong", {
  echoSubStatsType1: "CritRate",
  echoSubStatsValue1: "9.9",
  echoSubStatsType2: "CritDMG",
  echoSubStatsValue2: "19.8",
  echoSubStatsType3: "ATK",
  echoSubStatsValue3: "10.1",
  echoSubStatsType4: "ResonanceSkillDMGBonus",
  echoSubStatsValue4: "9.4",
  echoSubStatsType5: "ATK_FLAT",
  echoSubStatsValue5: "50",
});
const UNFINISHED = invEcho("half", {
  echoSubStatsType1: "CritRate",
  echoSubStatsValue1: "8.1",
  echoSubStatsType2: null,
  echoSubStatsValue2: null,
  echoSubStatsType3: null,
  echoSubStatsValue3: null,
  echoSubStatsType4: null,
  echoSubStatsValue4: null,
  echoSubStatsType5: null,
  echoSubStatsValue5: null,
});

function inputs(): SnapshotInputs {
  return {
    characterKey: "Carlotta",
    characters: {
      Carlotta: {
        characterLevel: "90",
        weapon: "StaticMist",
        weapons: { StaticMist: { refinement: "2", weaponLevel: "90" } },
        echoes: { 0: { echoId: "weak" } },
        resonanceChains: { SequenceNode1BeautyBlazesBrightestBeforeItFades: { isEnabled: true } },
      },
      Zhezhi: { characterLevel: "80" },
      NotARealCharacter: {},
    },
    inventoryEchoes: [WEAK, STRONG, UNFINISHED],
    settingsConfig: { liveResultBarByCharacter: { Carlotta: { damageType: "Crit" } } },
  };
}

describe("buildAgentSnapshot (ADR 0065)", () => {
  it("matches the calculator's own numbers for the same build", async () => {
    const input = inputs();
    const snap = await buildAgentSnapshot(input);
    const enemy = resolveTeamEnemyConfig(input.characters.Carlotta);
    const preference = { target: null, damageType: "Crit" as const };

    // Final stats: the same pipeline and formatting as the Stats panel.
    const context = await buildCharacterCalculationContext("Carlotta", input.characters, enemy, input.inventoryEchoes);
    const values = toLiveStatValues(context.finalStats, 0);
    expect(snap.build?.stats.find((s) => s.key === "totalAtk")?.value).toBe(formatLiveStatValue("totalAtk", values.totalAtk));
    expect(snap.build?.stats.find((s) => s.key === "totalCritRate")?.value).toBe(formatLiveStatValue("totalCritRate", values.totalCritRate));
    expect(snap.build?.stats.find((s) => s.key === "elementDmgBonus")).toMatchObject({ label: "Glacio DMG Bonus", value: formatLiveStatValue("elementDmgBonus", values.glacio) });

    // Weapons: the weapon browser's own estimate, with the Live Result Bar's damage type.
    const impacts = await estimateWeaponSwapImpactBatch("Carlotta", input.characters, [{ weaponKey: "TheLastDance" }], enemy, input.inventoryEchoes, preference);
    const lastDance = snap.weapons.find((w) => w.key === "TheLastDance");
    const range = impacts.get("TheLastDance")!;
    expect(lastDance).toMatchObject({ rarity: 5, fullyBuffedPct: range.fullyBuffedPct * 100, statOnlyPct: range.statOnlyPct * 100 });
    expect(snap.build?.rotation).toMatchObject({ damage: impacts.get("TheLastDance")!.baselineDamage, damageType: "Crit" });
    expect(snap.weapons.some((w) => w.key === "StaticMist")).toBe(false);

    // Echo swap: the echo browser's own estimate.
    const echoImpact = await estimateEchoSwapImpactBatch("Carlotta", input.characters, [{ echoId: "strong", slotIndex: 0 }], enemy, input.inventoryEchoes, preference);
    expect(snap.echoUpgrades).toHaveLength(1);
    expect(snap.echoUpgrades[0].slot).toBe(0);
    expect(snap.echoUpgrades[0].current.echoId).toBe("weak");
    expect(snap.echoUpgrades[0].candidates[0]).toMatchObject({ echoId: "strong", deltaPct: echoImpact.get("strong")!.pct * 100 });
    expect(echoImpact.get("strong")!.pct).toBeGreaterThan(0);
  });

  it("quotes the same weapon and echo percents the browsers show (#768: no fractions)", async () => {
    const input = inputs();
    const snap = await buildAgentSnapshot(input);
    const enemy = resolveTeamEnemyConfig(input.characters.Carlotta);
    const preference = { target: null, damageType: "Crit" as const };
    const context = createRunContext(snap, gameData(), () => {});

    // Weapon browser: WorkspaceWeaponBrowser.vue shows signedImpact(fullyBuffedDelta, fullyBuffedPct).
    const impacts = await estimateWeaponSwapImpactBatch("Carlotta", input.characters, [{ weaponKey: "TheLastDance" }], enemy, input.inventoryEchoes, preference);
    const range = impacts.get("TheLastDance")!;
    const browserText = signedImpact(range.fullyBuffedDelta, range.fullyBuffedPct).text.split(" · ")[1];
    const tool = compareWeapons.execute({ rarity: null }, context) as any;
    const fromTool = tool.recommended.find((o: any) => o.key === "TheLastDance");
    expect(signedPercent(fromTool.damageChangePct).text).toBe(browserText);
    expect(Math.abs(fromTool.damageChangePct)).toBeGreaterThan(1);

    // Echo browser: the swap's pct, as a percent.
    const echoImpact = await estimateEchoSwapImpactBatch("Carlotta", input.characters, [{ echoId: "strong", slotIndex: 0 }], enemy, input.inventoryEchoes, preference);
    const slots = (rankEchoUpgrades.execute({}, context) as any).slots;
    expect(signedPercent(slots[0].replacements[0].deltaPct).text).toBe(signedPercent(echoImpact.get("strong")!.pct * 100).text);
  });

  it("lists a weak equipped echo with its grade even when the inventory has nothing better", async () => {
    const input = { ...inputs(), inventoryEchoes: [WEAK, UNFINISHED] };
    const snap = await buildAgentSnapshot(input);
    const weights = resolveCharacterSubstatWeights("Carlotta", undefined);
    const grade = getSubstatScoreGrade(WEAK, weights);
    expect(["E", "D", "C"]).toContain(grade.grade);
    expect(snap.echoUpgrades).toEqual([
      {
        slot: 0,
        current: expect.objectContaining({ echoId: "weak", grade: grade.grade, provisional: false, score: Math.round(grade.percent) }),
        missingPrioritySubstats: expect.arrayContaining(["Crit Rate", "Crit DMG"]),
        candidates: [],
      },
    ]);
    expect(snap.build?.prioritySubstats.slice(0, 2)).toEqual(expect.arrayContaining(["Crit Rate", "Crit DMG"]));
  });

  it("describes the build: weapon refinement, sequence, echoes with scores", async () => {
    const snap = await buildAgentSnapshot(inputs());
    expect(snap.build).toMatchObject({
      characterKey: "Carlotta",
      name: "Carlotta",
      element: "Glacio",
      weaponType: "Pistols",
      sequence: 1,
      weapon: { key: "StaticMist", name: "Static Mist", refinement: 2, level: "90" },
    });
    expect(snap.build?.echoes).toHaveLength(5);
    expect(snap.build?.echoes[0]).toMatchObject({ echoId: "weak", name: "Glacio Dreadmane", cost: 3, rarity: 5, set: "Frosty Resolve" });
    expect(snap.build?.echoes[1].echoId).toBeNull();
    const weights = resolveCharacterSubstatWeights("Carlotta", undefined);
    expect(toAgentEcho(STRONG, weights).score!).toBeGreaterThan(toAgentEcho(WEAK, weights).score!);
  });

  it("lists only released characters in the roster, with their sequence", async () => {
    const snap = await buildAgentSnapshot(inputs());
    expect(snap.roster).toEqual([
      { key: "Carlotta", name: "Carlotta", level: "90", sequence: 1 },
      { key: "Zhezhi", name: "Zhezhi", level: "80", sequence: 0 },
    ]);
  });

  it("never sends the raw inventory: only equipped echoes, ranked candidates and tuning picks", async () => {
    const many = Array.from({ length: 40 }, (_, i) => invEcho(`filler${i}`));
    const input = { ...inputs(), inventoryEchoes: [WEAK, STRONG, UNFINISHED, ...many] };
    const snap = await buildAgentSnapshot(input);
    const ids = new Set<string>();
    JSON.stringify(snap, (key, value) => {
      if (key === "echoId" && value) ids.add(value);
      return value;
    });
    expect(ids.size).toBeLessThanOrEqual(5 + 5 * 3 + 5);
    expect(JSON.stringify(snap)).not.toContain("echoSubStatsType");
  });

  it("passes the server's schema as JSON, well under the size cap", async () => {
    const snap = await buildAgentSnapshot(inputs());
    const body = JSON.stringify({ messages: [{ role: "user", content: "hi" }], snapshot: snap });
    const parsed = chatRequestSchema.safeParse(JSON.parse(body));
    expect(parsed.success, JSON.stringify(parsed.error?.issues?.slice(0, 3))).toBe(true);
    expect(body.length).toBeLessThan(AGENT_MAX_BODY_BYTES / 4);
  });

  it("links an id-less equipped echo to its inventory twin and never suggests it as its own replacement (#773)", async () => {
    const input = inputs();
    // Saved on the character with no echoId: the same content as "weak" in the inventory.
    const { echoId: _id, ...inline } = WEAK;
    input.characters.Carlotta.echoes = { 0: inline };
    const snap = await buildAgentSnapshot(input);
    expect(snap.build?.echoes[0]).toMatchObject({ echoId: "weak", inInventory: true });
    const slot = snap.echoUpgrades[0];
    expect(slot.current.echoId).toBe("weak");
    expect(slot.candidates.map((c) => c.echoId)).not.toContain("weak");
    expect(slot.candidates.map((c) => c.echoId)).toContain("strong");
  });

  it("grades an equipped echo that isn't in the inventory, without an id (#773)", async () => {
    const input = inputs();
    const { echoId: _id, ...inline } = WEAK;
    input.characters.Carlotta.echoes = { 0: { ...inline, echoSubStatsValue1: "6.4" } };
    input.inventoryEchoes = [STRONG];
    const snap = await buildAgentSnapshot(input);
    expect(snap.build?.echoes[0]).toMatchObject({ echoId: null, inInventory: false, name: "Glacio Dreadmane" });
    expect(snap.build?.echoes[0].grade).toBeTruthy();
    expect(snap.echoUpgrades[0].current.inInventory).toBe(false);
  });

  it("says who else wears a replacement, by name (#773)", async () => {
    const input = inputs();
    input.inventoryEquipped = { weak: { Carlotta: 0 }, strong: { Zhezhi: 2 } };
    const snap = await buildAgentSnapshot(input);
    expect(snap.echoUpgrades[0].candidates.find((c) => c.echoId === "strong")?.equippedBy).toEqual(["Zhezhi"]);

    input.inventoryEquipped = { weak: { Carlotta: 0 } };
    const free = await buildAgentSnapshot(input);
    expect(free.echoUpgrades[0].candidates.find((c) => c.echoId === "strong")?.equippedBy).toEqual([]);
  });

  it("states the enemy the numbers assume, with this character's resistance (#781)", async () => {
    const input = inputs();
    input.characters.Carlotta = { ...input.characters.Carlotta, enemyLevel: 80, enemyResist: 0.2, enemyType: "Overlord" };
    const snap = await buildAgentSnapshot(input);
    expect(snap.build?.enemy.level).toBe(80);
    expect(snap.build?.enemy.type).toBe("Overlord");
    expect(snap.build?.enemy.resistancePct).toBeCloseTo(20);
  });

  it("breaks the rotation into its biggest attacks, from the same run as the total (#781)", async () => {
    const input = inputs();
    input.characters.Carlotta = {
      ...input.characters.Carlotta,
      rotations: [
        {
          id: "r1",
          name: "Test rotation",
          duration: 20,
          actions: [
            { id: "a1", type: "skill", key: "ArtofViolenceDMG", count: 1 },
            { id: "a2", type: "liberation", key: "DeathKnellDMG", count: 1 },
            { id: "a3", type: "skill", key: "ArtofViolenceDMG", count: 1 },
          ],
        },
      ],
    };
    const snap = await buildAgentSnapshot(input);
    expect(snap.build?.rotation?.label).toBe("Test rotation");
    const attacks = snap.build?.rotation?.topAttacks ?? [];
    // The two Art of Violence hits are merged into one entry.
    expect(attacks.map((a) => a.label).sort()).toEqual(["Art of Violence DMG", "Death Knell DMG"]);
    expect(attacks.find((a) => a.label === "Art of Violence DMG")?.times).toBe(2);
    expect(attacks.find((a) => a.label === "Death Knell DMG")?.times).toBe(1);
    expect(attacks.reduce((sum, a) => sum + a.sharePct, 0)).toBeCloseTo(100, 6);
    expect(attacks.length).toBeGreaterThan(0);
    expect(attacks.length).toBeLessThanOrEqual(6);
    expect(new Set(attacks.map((a) => a.label)).size).toBe(attacks.length);
    for (let i = 1; i < attacks.length; i++) expect(attacks[i - 1].damage).toBeGreaterThanOrEqual(attacks[i].damage);
    for (const attack of attacks) expect(attack.sharePct).toBeCloseTo((attack.damage / snap.build!.rotation!.damage) * 100, 6);
    expect(attacks.reduce((sum, a) => sum + a.sharePct, 0)).toBeLessThanOrEqual(100 + 1e-6);
  });

  it("measures one average roll of each priority substat, biggest gain first, as the roll value panel does (#781)", async () => {
    const input = inputs();
    const snap = await buildAgentSnapshot(input);
    const weights = resolveCharacterSubstatWeights("Carlotta", undefined);
    expect(snap.substatRolls.map((r) => r.stat).sort()).toEqual(snap.build!.prioritySubstats.slice().sort());
    for (let i = 1; i < snap.substatRolls.length; i++) expect(snap.substatRolls[i - 1].gainPct).toBeGreaterThanOrEqual(snap.substatRolls[i].gainPct);

    const enemy = resolveTeamEnemyConfig(input.characters.Carlotta);
    const measurer = (await createSubstatMeasurer("Carlotta", input.characters, enemy, input.inventoryEchoes, { damageType: "Crit" }))!;
    const key = prioritySubstats(weights)[0];
    const delta = await measurer.measure({ [key]: typicalSubstatRoll(key) });
    const roll = snap.substatRolls.find((r) => r.rollValue === typicalSubstatRoll(key))!;
    expect(roll.gainPct).toBeCloseTo((delta / measurer.baseline) * 100, 6);
  });

  it("measures the next sequence node on a copy, matching a build with that node switched on (#781)", async () => {
    const input = inputs();
    const before = JSON.stringify(input.characters);
    const snap = await buildAgentSnapshot(input);
    expect(JSON.stringify(input.characters)).toBe(before);
    expect(snap.nextSequence?.sequence).toBe(2);

    const enemy = resolveTeamEnemyConfig(input.characters.Carlotta);
    const s2 = {
      ...input.characters,
      Carlotta: {
        ...input.characters.Carlotta,
        resonanceChains: { ...input.characters.Carlotta.resonanceChains, SequenceNode2FallenPetalsGiveLifetoNewBlooms: { isEnabled: true } },
      },
    };
    const base = (await createSubstatMeasurer("Carlotta", input.characters, enemy, input.inventoryEchoes, { damageType: "Crit" }))!;
    const withS2 = (await createSubstatMeasurer("Carlotta", s2, enemy, input.inventoryEchoes, { damageType: "Crit" }))!;
    expect(snap.nextSequence!.gainPct).toBeCloseTo(((withS2.baseline - base.baseline) / base.baseline) * 100, 6);
  });

  it("leaves out the breakdown when the target is one attack", async () => {
    const snap = await buildAgentSnapshot(inputs());
    expect(snap.build?.rotation?.topAttacks).toBeUndefined();
  });

  it("has no next sequence at S6", async () => {
    const input = inputs();
    const all = [
      "SequenceNode1BeautyBlazesBrightestBeforeItFades",
      "SequenceNode2FallenPetalsGiveLifetoNewBlooms",
      "SequenceNode3AdelanteCortadoSpinninginGrace",
      "SequenceNode4YesterdaysRaindropsMakeFinestWine",
      "SequenceNode5ToasttoPastTodayandEveryDaytoCome",
      "SequenceNode6AstheCurtainFallsIRemainWhatIAm",
    ];
    input.characters.Carlotta = { ...input.characters.Carlotta, resonanceChains: Object.fromEntries(all.map((k) => [k, { isEnabled: true }])) };
    const snap = await buildAgentSnapshot(input);
    expect(snap.build?.sequence).toBe(6);
    expect(snap.nextSequence).toBeNull();
  });

  it("works without a build: roster only", async () => {
    const snap = await buildAgentSnapshot({ ...inputs(), characterKey: "Shorekeeper" });
    expect(snap.build).toBeNull();
    expect(snap.weapons).toEqual([]);
    expect(snap.roster).toHaveLength(2);
  });
});

describe("snapshot helpers", () => {
  it("merges repeats of an attack, skips switched-off ones, and keeps the biggest (#781)", () => {
    const hit = (key: string, label: string, avgDamage: number, extra: Record<string, unknown> = {}) => ({ key, label, type: "Skill", damage: { avgDamage }, ...extra });
    const top = topRotationAttacks(
      [hit("a", "A", 100), hit("b", "B", 300), hit("a", "A", 150), hit("c", "C", 999, { originalIsEnabled: false }), hit("d", "D", 0)],
      "Average",
      1000,
      2,
    );
    expect(top).toEqual([
      { label: "B", type: "Resonance Skill", damage: 300, times: 1, sharePct: 30 },
      { label: "A", type: "Resonance Skill", damage: 250, times: 2, sharePct: 25 },
    ]);
    expect(topRotationAttacks([hit("a", "A", 100)], "Average", 0)).toEqual([]);
    // A row's count adds uses too (its damage already includes the count).
    expect(topRotationAttacks([hit("a", "A", 200, { count: 3 }), hit("a", "A", 100)], "Average", 1000)[0].times).toBe(4);
  });

  it("converts fractions to percents once and keeps small gains above zero", () => {
    expect(toPercent(0.3423)).toBeCloseTo(34.23);
    expect(toPercent(0.02)).toBeCloseTo(2);
    expect(Math.round(toPercent(0.021)! * 10) / 10).toBe(2.1);
    expect(toPercent(Number.NaN)).toBeNull();
    expect(toPercent(undefined)).toBeNull();
  });

  it("picks priority substats from a curated profile and none from a flat one", () => {
    expect(prioritySubstats({ CritRate: 4, CritDMG: 4, ATK: 2, ATK_FLAT: 1, HP: 0 })).toEqual(["CritRate", "CritDMG", "ATK"]);
    expect(prioritySubstats({ CritRate: 1, CritDMG: 1, ATK: 1 })).toEqual([]);
  });

  it("reads the sequence from switched-on nodes", () => {
    const defs = [
      { key: "a", name: "Sequence Node 1: A" },
      { key: "b", name: "Sequence Node 2: B" },
      { key: "c", name: "Sequence Node 3: C" },
    ];
    expect(sequenceFrom(defs, { a: { isEnabled: true }, c: { isEnabled: true } })).toBe(3);
    expect(sequenceFrom(defs, { b: { isEnabled: false } })).toBe(0);
    expect(sequenceFrom(defs, undefined)).toBe(0);
  });

  it("picks unfinished echoes worth tuning toward double crit", () => {
    const weights = resolveCharacterSubstatWeights("Carlotta", undefined);
    const picks = rankTuning([WEAK, STRONG, UNFINISHED], weights, [WEAK]);
    expect(picks.map((p) => p.echo.echoId)).toEqual(["half"]);
    expect(picks[0]).toMatchObject({ tunedCount: 1, tag: "keep" });
    expect(picks[0].chancePct).toBeGreaterThan(0);
  });

  it("only suggests tuning echoes that fit an equipped slot", () => {
    const weights = resolveCharacterSubstatWeights("Carlotta", undefined);
    const otherSet = { ...UNFINISHED, echoId: "set", echoSet: "SierraGale" };
    const otherCost = { ...UNFINISHED, echoId: "cost", type: 4 };
    const otherMain = { ...UNFINISHED, echoId: "main", stat: "ATK" };
    const ids = (equipped: any[]) => rankTuning([UNFINISHED, otherSet, otherCost, otherMain], weights, equipped).map((p) => p.echo.echoId);
    expect(ids([WEAK])).toEqual(["half"]);
    expect(ids([{ ...WEAK, echoSet: "SierraGale" }])).toEqual(["set"]);
    expect(ids([])).toEqual([]);
  });

  it("links each inventory echo to one slot at most", () => {
    const { echoId: _id, ...inline } = WEAK;
    const linked = linkEquippedToInventory([inline, { ...inline }, {}], [WEAK]);
    expect(linked.map((e) => e?.echoId ?? null)).toEqual(["weak", null, null]);
  });

  it("changes the fingerprint when who wears what changes (#773)", () => {
    const a = inputs();
    const b = { ...inputs(), inventoryEquipped: { strong: { Zhezhi: 0 } } };
    expect(snapshotFingerprint(a)).not.toBe(snapshotFingerprint(b));
  });

  it("changes the fingerprint when the build changes", () => {
    const a = inputs();
    const b = inputs();
    expect(snapshotFingerprint(a)).toBe(snapshotFingerprint(b));
    b.characters.Carlotta.weapon = "TheLastDance";
    expect(snapshotFingerprint(a)).not.toBe(snapshotFingerprint(b));
  });
});
