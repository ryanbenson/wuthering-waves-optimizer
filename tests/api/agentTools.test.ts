// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createRunContext } from "../../api/_lib/agent/context";
import { compareWeapons } from "../../api/_lib/agent/tools/compareWeapons";
import { findGameData } from "../../api/_lib/agent/tools/findGameData";
import { getCharacterKit } from "../../api/_lib/agent/tools/getCharacterKit";
import { getContext } from "../../api/_lib/agent/tools/getContext";
import { getCurrentBuild } from "../../api/_lib/agent/tools/getCurrentBuild";
import { getRecommendedTeams } from "../../api/_lib/agent/tools/getRecommendedTeams";
import { ALL_TOOLS, stepLabelFor } from "../../api/_lib/agent/tools/index";
import { getNextSequenceValue } from "../../api/_lib/agent/tools/getNextSequenceValue";
import { rankEchoUpgrades } from "../../api/_lib/agent/tools/rankEchoUpgrades";
import { rankSubstatRolls } from "../../api/_lib/agent/tools/rankSubstatRolls";
import { checkGrounding } from "../../api/_lib/agent/grounding";
import { showCharacterCard, showEchoCard, showTeamCard, showWeaponCard } from "../../api/_lib/agent/tools/showCards";
import { emptyAgentSnapshot, type AgentEvent, type AgentSnapshot } from "../../src/agent/protocol";
import { gameData, snapshot } from "./agentFixtures";

function run(snap: AgentSnapshot = snapshot()) {
  const events: AgentEvent[] = [];
  const context = createRunContext(snap, gameData(), (event) => events.push(event));
  return { context, events };
}

describe("agent tools (ADR 0065)", () => {
  it("are strict-schema friendly: every parameter required, nullable when optional", () => {
    for (const def of ALL_TOOLS) {
      const shape = def.parameters.shape as Record<string, { safeParse: (v: unknown) => { success: boolean } }>;
      for (const [name, schema] of Object.entries(shape)) {
        expect(schema.safeParse(undefined).success, `${def.name}.${name} must not be optional`).toBe(false);
      }
    }
    expect(new Set(ALL_TOOLS.map((t) => t.name)).size).toBe(ALL_TOOLS.length);
  });

  it("get_context and get_current_build read the snapshot", () => {
    const { context } = run();
    expect(getContext.execute({}, context)).toMatchObject({ character: { key: "Carlotta", name: "Carlotta" }, hasBuild: true, ownedCharacters: 2 });
    const build = getCurrentBuild.execute({}, context) as any;
    expect(build.weapon).toMatchObject({ key: "StaticMist", refinement: 1 });
    expect(build.echoes[0]).toMatchObject({ slot: 1, echoId: "e1", substats: ["ATK% 7.9", "HP 470"], score: 21 });
    expect(build.rotationDamage).toEqual({
      damage: 812346,
      type: "Average",
      measuredOn: "Standard rotation",
      topAttacks: [
        { attack: "Death Knell DMG", type: "Resonance Liberation", damage: 255889, timesUsed: 1, sharePct: 31.5 },
        { attack: "Art of Violence DMG", type: "Forte Circuit", damage: 121040, timesUsed: 2, sharePct: 14.9 },
      ],
    });
    expect(build.enemy).toEqual({ level: 90, baseDef: 800, type: "Calamity", resistancePct: 10 });
    expect(getCurrentBuild.execute({}, run(emptyAgentSnapshot("Carlotta")).context)).toMatchObject({ error: "no_build" });
  });

  it("rank_substat_rolls returns the snapshot's rolls, rounded, and says why when there are none (#781)", () => {
    const { context } = run();
    const result = rankSubstatRolls.execute({}, context) as any;
    expect(result.measuredOn).toBe("Standard rotation");
    expect(result.rolls).toEqual([
      { stat: "Crit DMG", rollValue: 15.1, gainPct: 4.31 },
      { stat: "Crit Rate", rollValue: 7.5, gainPct: 3.87 },
    ]);
    // The numbers it gives pass the grounding check when quoted.
    expect(checkGrounding("A Crit DMG roll adds 4.31%, Crit Rate 3.87%.", [JSON.stringify(result)]).unverified).toEqual([]);

    const none = snapshot({ substatRolls: [] });
    expect(rankSubstatRolls.execute({}, run(none).context)).toMatchObject({ error: "nothing_to_measure" });
    expect(rankSubstatRolls.execute({}, run(emptyAgentSnapshot("Carlotta")).context)).toMatchObject({ error: "no_build" });
  });

  it("get_next_sequence_value returns the next node's gain, and nothing at max sequence (#781)", () => {
    const { context } = run();
    const result = getNextSequenceValue.execute({}, context) as any;
    expect(result).toMatchObject({ currentSequence: 1, nextSequence: 2, gainPct: 8.4, measuredOn: "Standard rotation" });
    expect(result.covers).toMatch(/buffs/);
    expect(checkGrounding("S2 adds about 8.4% to your rotation.", [JSON.stringify(result)]).unverified).toEqual([]);

    expect(getNextSequenceValue.execute({}, run(snapshot({ nextSequence: null })).context)).toMatchObject({ error: "max_sequence" });
    expect(getNextSequenceValue.execute({}, run(emptyAgentSnapshot("Carlotta")).context)).toMatchObject({ error: "no_build" });
  });

  it("find_game_data matches partial names across kinds", () => {
    const { context } = run();
    expect(findGameData.execute({ query: "last dance", kind: null }, context)).toMatchObject({
      results: [{ kind: "weapon", key: "TheLastDance", name: "The Last Dance" }],
    });
    expect(findGameData.execute({ query: "carl", kind: "character" }, context)).toMatchObject({ results: [{ key: "Carlotta" }] });
    expect(findGameData.execute({ query: "zzzz", kind: null }, context)).toMatchObject({ error: "no_match" });
  });

  it("get_character_kit marks owned sequence nodes and suggests on unknown names", () => {
    const { context } = run();
    const kit = getCharacterKit.execute({ character: null }, context) as any;
    expect(kit).toMatchObject({ key: "Carlotta", owned: true, sequence: 1, signatureWeapon: "TheLastDance" });
    expect(kit.resonanceChain.map((n: any) => n.owned)).toEqual([true, false]);
    expect(getCharacterKit.execute({ character: "shorekeeper" }, context)).toMatchObject({ key: "Shorekeeper", owned: false });
    expect(getCharacterKit.execute({ character: "Carlota" }, context)).toMatchObject({ error: "unknown_character" });
  });

  it("get_recommended_teams marks teammates the user doesn't own", () => {
    const teams = getRecommendedTeams.execute({ character: null }, run().context) as any;
    expect(teams.teams[0]).toEqual({
      members: [
        { key: "Zhezhi", name: "Zhezhi", owned: true },
        { key: "Shorekeeper", name: "Shorekeeper", owned: false },
      ],
      tags: ["Hypercarry"],
      ownsAll: false,
    });
  });

  it("compare_weapons ranks options in percent, leads with the app's figure and flags the signature", () => {
    const { context } = run();
    const result = compareWeapons.execute({ rarity: null }, context) as any;
    // 0.3423 from the calculator is +34.2%, not 0.3 (#768).
    expect(result.recommended[0]).toEqual({
      key: "TheLastDance",
      name: "The Last Dance",
      rarity: 5,
      signature: true,
      suggestedAs: null,
      damageChangePct: 34.2,
      statOnlyPct: 19.1,
    });
    expect(Object.keys(result.recommended[0]).indexOf("damageChangePct")).toBeLessThan(Object.keys(result.recommended[0]).indexOf("statOnlyPct"));
    expect(result.signature).toMatchObject({ key: "TheLastDance", damageChangePct: 34.2 });
    expect(result.bestAlternative).toMatchObject({ key: "UndyingFlame", damageChangePct: 1.2 });
    expect(result.currentIsSignature).toBe(false);
    expect(result.note).toMatch(/lower bound with it off/);
    expect(result.note).toMatch(/R1/);
    expect((compareWeapons.execute({ rarity: 4 }, context) as any).recommended.map((o: any) => o.key)).toEqual(["UndyingFlame"]);
    expect(compareWeapons.execute({ rarity: null }, run(snapshot({ weapons: [] })).context)).toMatchObject({ error: "no_rotation" });
  });

  it("compare_weapons ranks weapons outside the recommended list with their passive off (#770)", () => {
    // Like Glint of Clouds on Cartethyia: best on paper only if a passive the kit can't trigger is on.
    const unsuitable = { key: "WoodlandAria", name: "Woodland Aria", rarity: 5, statOnlyPct: 1.02, fullyBuffedPct: 50.4 };
    const lowRisk = { key: "Thunderbolt", name: "Thunderbolt", rarity: 4, statOnlyPct: 3.1, fullyBuffedPct: 4.0 };
    const snap = snapshot({ weapons: [...snapshot().weapons, unsuitable, lowRisk] });
    const data = gameData();
    data.weapons.WoodlandAria = { key: "WoodlandAria", name: "Woodland Aria", type: "Pistols", rarity: 5, mainStat: "Crit Rate", passiveName: null, passive: "" };
    const events: AgentEvent[] = [];
    const context = createRunContext(snap, data, (event) => events.push(event));

    const result = compareWeapons.execute({ rarity: null }, context) as any;
    expect(result.recommended.map((o: any) => o.key)).toEqual(["TheLastDance", "UndyingFlame"]);
    expect(result.bestAlternative.key).toBe("UndyingFlame");
    expect(result.others).toEqual([
      { key: "Thunderbolt", name: "Thunderbolt", rarity: 4, statOnlyPct: 3.1, ifPassiveTriggersPct: 4, passiveNeeds: [] },
      { key: "WoodlandAria", name: "Woodland Aria", rarity: 5, statOnlyPct: 1, ifPassiveTriggersPct: 50.4, passiveNeeds: [] },
    ]);
    expect(result.others[0]).not.toHaveProperty("damageChangePct");
    expect(result.note).toMatch(/never recommend one of them over a recommended weapon/);

    // The card shows the same figure the tool leads with: passive off for an unlisted weapon.
    showWeaponCard.execute({ weapon: "WoodlandAria", label: null }, context);
    showWeaponCard.execute({ weapon: "TheLastDance", label: null }, context);
    expect(events.map((e) => (e as any).card?.deltaPct)).toEqual([1, 34.2]);
  });

  it("compare_weapons says what an unlisted weapon's passive needs and whether the kit mentions it (#773)", () => {
    const glint = { key: "GlintOfClouds", name: "Glint of Clouds", rarity: 5, statOnlyPct: 2.3, fullyBuffedPct: 39.4 };
    const data = gameData();
    data.weapons.GlintOfClouds = {
      key: "GlintOfClouds",
      name: "Glint of Clouds",
      type: "Pistols",
      rarity: 5,
      mainStat: "Crit Rate",
      passiveName: null,
      passive: "Increases ATK by 12%. After applying Tune Strain - Shifting, gain 11.2% Aero DMG Bonus.",
    };
    const context = createRunContext(snapshot({ weapons: [...snapshot().weapons, glint] }), data, () => {});
    const result = compareWeapons.execute({ rarity: null }, context) as any;
    expect(result.others.find((o: any) => o.key === "GlintOfClouds").passiveNeeds).toEqual([
      { mechanic: "Tune Strain - Shifting", kitMentions: false },
    ]);
    expect(result.recommended[0]).not.toHaveProperty("passiveNeeds");
  });

  it("rank_echo_upgrades names who else wears a replacement, and marks echoes not in the inventory (#773)", () => {
    const base = snapshot();
    const notInInventory = { ...base.echoUpgrades[1].current, echoId: null, inInventory: false };
    const snap = snapshot({
      echoUpgrades: [
        {
          ...base.echoUpgrades[1],
          current: notInInventory,
          candidates: [{ ...base.echoUpgrades[1].candidates[0], equippedBy: ["Zhezhi"] }, base.echoUpgrades[1].candidates[1]],
        },
      ],
    });
    const slot = (rankEchoUpgrades.execute({}, run(snap).context) as any).slots[0];
    expect(slot.inInventory).toBe(false);
    expect(slot.replacements[0]).toMatchObject({ echoId: "e2", equippedBy: ["Zhezhi"] });
    expect(slot.replacements[1]).not.toHaveProperty("equippedBy");
  });

  it("rank_echo_upgrades lists every slot weakest first, with grades, swaps in percent and tuning picks", () => {
    const result = rankEchoUpgrades.execute({}, run().context) as any;
    expect(result.slots.map((s: any) => [s.slot, s.grade])).toEqual([
      [1, "D"],
      [2, "A"],
    ]);
    expect(result.slots[0]).toMatchObject({
      score: 21,
      missingPrioritySubstats: ["Crit Rate", "Crit DMG"],
      bestGainPct: 6.2,
      replacements: [
        { echoId: "e2", deltaPct: 6.2, score: 64, grade: "A" },
        // A small gain stays above zero (it was 0.0 when fractions were rounded).
        { echoId: "e3", deltaPct: 2.1 },
      ],
    });
    expect(result.slots[0].whatToFarm).toBeUndefined();
    expect(result.worthTuning[0]).toMatchObject({ echoId: "e5", tunedSubstats: 2, doubleCritChancePct: 12.5, verdict: "keep" });
  });

  it("rank_echo_upgrades says what to farm for a weak slot with nothing better, never 'nothing to do'", () => {
    const weak = snapshot({
      echoUpgrades: [{ slot: 0, current: snapshot().build!.echoes[0], missingPrioritySubstats: ["Crit Rate", "Crit DMG"], candidates: [] }],
    });
    const result = rankEchoUpgrades.execute({}, run(weak).context) as any;
    expect(result.slots[0]).toMatchObject({
      slot: 1,
      grade: "D",
      replacements: [],
      whatToFarm: { cost: 3, mainStat: "Glacio DMG", set: "Frosty Resolve", prioritySubstats: ["Crit Rate", "Crit DMG", "ATK%"] },
    });
    expect(result.slots[0].note).toMatch(/farm or tune a replacement/);
    expect(JSON.stringify(result)).not.toMatch(/No better echoes found/);
    expect(result.gradeGuide).toMatch(/C or lower/);
  });

  it("card tools only send known keys, take deltas from the snapshot and send each card once", () => {
    const { context, events } = run();
    expect(showWeaponCard.execute({ weapon: "TheLastDance", label: "Best pick" }, context)).toEqual({ shown: true });
    expect(showWeaponCard.execute({ weapon: "TheLastDance", label: "Signature" }, context)).toEqual({ shown: true });
    expect(showWeaponCard.execute({ weapon: "TheLastDance", label: "Signature" }, context)).toEqual({ shown: true });
    expect(showWeaponCard.execute({ weapon: "Excalibur", label: null }, context)).toMatchObject({ error: "unknown_key" });
    expect(showEchoCard.execute({ echoId: "e2", label: null }, context)).toEqual({ shown: true });
    expect(showEchoCard.execute({ echoId: "not-in-snapshot", label: null }, context)).toMatchObject({ error: "unknown_key" });
    expect(showCharacterCard.execute({ character: "zhezhi", label: null }, context)).toEqual({ shown: true });
    expect(showTeamCard.execute({ character: null, teammates: ["Shorekeeper", "Zhezhi"] }, context)).toEqual({ shown: true });
    expect(showTeamCard.execute({ character: null, teammates: ["Zhezhi", "Zhezhi"] }, context)).toMatchObject({ error: "duplicate_member" });

    // Same weapon again with a new label: sent again so the panel replaces it; an identical repeat isn't sent.
    expect(events).toEqual([
      { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Best pick", deltaPct: 34.2 } },
      { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Signature", deltaPct: 34.2 } },
      { type: "CARD", card: { kind: "echo", key: "e2", deltaPct: 6.2 } },
      { type: "CARD", card: { kind: "character", key: "Zhezhi" } },
      { type: "CARD", card: { kind: "team", key: "Carlotta+Shorekeeper+Zhezhi", label: "Hypercarry" } },
    ]);
  });

  it("keeps outputs small", () => {
    const big = snapshot({
      roster: Array.from({ length: 150 }, (_, i) => ({ key: `C${i}`, name: `C${i}`, level: "90", sequence: 0 })),
      weapons: Array.from({ length: 40 }, (_, i) => ({ key: `W${i}`, name: `W${i}`, rarity: 4, statOnlyPct: i, fullyBuffedPct: i })),
    });
    const { context } = run(big);
    const weapons = compareWeapons.execute({ rarity: null }, context) as any;
    expect(weapons.recommended).toHaveLength(0);
    expect(weapons.others).toHaveLength(5);
    const roster = ALL_TOOLS.find((t) => t.name === "list_my_characters")!.execute({}, context) as any;
    expect(roster.count).toBe(150);
    expect(roster.characters).toHaveLength(80);
  });

  it("labels the steps the panel shows and hides context and card tools", () => {
    expect(stepLabelFor("ask_build_advisor")).toBe("Asking the build advisor");
    expect(stepLabelFor("rank_echo_upgrades")).toBe("Ranking your echoes");
    expect(stepLabelFor("get_context")).toBeNull();
    expect(stepLabelFor("show_echo_card")).toBeNull();
    expect(stepLabelFor("unknown")).toBeNull();
  });
});
