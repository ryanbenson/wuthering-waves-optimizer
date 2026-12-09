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
import { rankEchoUpgrades } from "../../api/_lib/agent/tools/rankEchoUpgrades";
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
    expect(build.rotationDamage).toEqual({ damage: 812346, type: "Average" });
    expect(getCurrentBuild.execute({}, run(emptyAgentSnapshot("Carlotta")).context)).toMatchObject({ error: "no_build" });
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

  it("compare_weapons ranks precomputed options, flags the signature and can filter by rarity", () => {
    const { context } = run();
    const result = compareWeapons.execute({ rarity: null }, context) as any;
    expect(result.options[0]).toEqual({
      key: "TheLastDance",
      name: "The Last Dance",
      rarity: 5,
      signature: true,
      suggestedAs: null,
      statOnlyPct: 9.2,
      fullyBuffedPct: 18.4,
    });
    expect((compareWeapons.execute({ rarity: 4 }, context) as any).options.map((o: any) => o.key)).toEqual(["UndyingFlame"]);
    expect(compareWeapons.execute({ rarity: null }, run(snapshot({ weapons: [] })).context)).toMatchObject({ error: "no_rotation" });
  });

  it("rank_echo_upgrades lists swaps by gain and tuning picks", () => {
    const result = rankEchoUpgrades.execute({}, run().context) as any;
    expect(result.slots[0]).toMatchObject({ slot: 1, bestGainPct: 6.2, replacements: [{ echoId: "e2", deltaPct: 6.2, score: 64 }] });
    expect(result.worthTuning[0]).toMatchObject({ echoId: "e5", tunedSubstats: 2, doubleCritChancePct: 12.5, verdict: "keep" });
  });

  it("card tools only send known keys, take deltas from the snapshot and send each card once", () => {
    const { context, events } = run();
    expect(showWeaponCard.execute({ weapon: "TheLastDance", label: "Signature" }, context)).toEqual({ shown: true });
    expect(showWeaponCard.execute({ weapon: "TheLastDance", label: "Signature" }, context)).toEqual({ shown: true });
    expect(showWeaponCard.execute({ weapon: "Excalibur", label: null }, context)).toMatchObject({ error: "unknown_key" });
    expect(showEchoCard.execute({ echoId: "e2", label: null }, context)).toEqual({ shown: true });
    expect(showEchoCard.execute({ echoId: "not-in-snapshot", label: null }, context)).toMatchObject({ error: "unknown_key" });
    expect(showCharacterCard.execute({ character: "zhezhi", label: null }, context)).toEqual({ shown: true });
    expect(showTeamCard.execute({ character: null, teammates: ["Shorekeeper", "Zhezhi"] }, context)).toEqual({ shown: true });
    expect(showTeamCard.execute({ character: null, teammates: ["Zhezhi", "Zhezhi"] }, context)).toMatchObject({ error: "duplicate_member" });

    expect(events).toEqual([
      { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Signature", deltaPct: 18.4 } },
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
    expect((compareWeapons.execute({ rarity: null }, context) as any).options).toHaveLength(8);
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
