import { describe, expect, it } from "vitest";
import {
  applyToggleUpdates,
  chainLevelUpdates,
  currentChainLevel,
  groupChainBuffs,
  nextChainLevelUpdates,
  withMutualExclusionDisables,
} from "../../src/calculator/resonanceChainLevels";
import { filterBuffsForStance } from "../../src/calculator/stances";
import { resonanceChains as danjin } from "../../src/characters/Danjin/resonanceChains";
import { resonanceChains as lupa } from "../../src/characters/Lupa/resonanceChains";
import { resonanceChains as mortefi } from "../../src/characters/Mortefi/resonanceChains";
import { resonanceChains as phoebe } from "../../src/characters/Phoebe/resonanceChains";

const on = (...keys: string[]) => Object.fromEntries(keys.map((key) => [key, { isEnabled: true }]));

describe("resonance chain levels (#781)", () => {
  it("groups by the name's sequence number: two Danjin effects share Sequence 5, Mortefi's key has no number", () => {
    const danjinGroups = groupChainBuffs(danjin as any[]);
    expect(danjinGroups.map((g) => g.level)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(danjinGroups.find((g) => g.level === 5)!.buffs.map((b) => b.key)).toEqual(["SequenceNode51", "SequenceNode52"]);

    const mortefiGroups = groupChainBuffs(mortefi as any[]);
    expect(mortefiGroups.find((g) => g.buffs.some((b) => b.key === "SequenceNodeFuneraryQuartet"))!.level).toBe(5);
  });

  it("gives a name without a number the level after the one before it", () => {
    const groups = groupChainBuffs([
      { key: "a", name: "Sequence Node 1: A" },
      { key: "b", name: "Something else" },
    ]);
    expect(groups.map((g) => [g.level, g.buffs[0].key])).toEqual([
      [1, "a"],
      [2, "b"],
    ]);
  });

  it("counts the current level from the first node, stopping at a gap; always-on buffs count as on", () => {
    const defs = [
      { key: "a", name: "Sequence Node 1: A" },
      { key: "b", name: "Sequence Node 2: B", alwaysEnabled: true },
      { key: "c", name: "Sequence Node 3: C" },
      { key: "d", name: "Sequence Node 4: D" },
    ];
    const groups = groupChainBuffs(defs);
    expect(currentChainLevel(groups, on("a", "d"))).toBe(2);
    expect(currentChainLevel(groups, on("d"))).toBe(0);
    expect(currentChainLevel(groups, undefined)).toBe(0);
  });

  it("builds the track's set-level update: on up to the level, off after, always-on left alone", () => {
    const defs = [
      { key: "a", name: "Sequence Node 1: A" },
      { key: "b", name: "Sequence Node 2: B" },
      { key: "c", name: "Sequence Node 3: C", alwaysEnabled: true },
    ];
    expect(chainLevelUpdates(groupChainBuffs(defs), 1)).toEqual({ a: { isEnabled: true }, b: { isEnabled: false } });
    expect(chainLevelUpdates(groupChainBuffs(defs), 3)).toEqual({ a: { isEnabled: true }, b: { isEnabled: true }, c: { isEnabled: true } });
  });

  it("adds Lupa's Sequence 3 disables of her own inherent buffs, keeping the caller's entries", () => {
    const updates = withMutualExclusionDisables(
      { SequenceNode3WolflameHowlsinHerWakeIgnoreFusion: { isEnabled: true, stacks: 0 } },
      lupa as any[],
    );
    expect(updates.resonanceChains).toEqual({ SequenceNode3WolflameHowlsinHerWakeIgnoreFusion: { isEnabled: true, stacks: 0 } });
    expect(updates.buffs).toEqual({
      InherentSkillApplauseofVictory: { isEnabled: false },
      InherentSkillApplauseofVictoryFullFusionTeam: { isEnabled: false },
    });
  });

  it("switches on the next node with stacks at their realistic max (Lupa S2)", () => {
    const next = nextChainLevelUpdates(lupa as any[], on("SequenceNode1BeholdtheNamelessOne"));
    expect(next?.level).toBe(2);
    expect(next?.updates.resonanceChains).toEqual({ SequenceNode2EveryGroundHerHuntingField: { isEnabled: true, stacks: 2 } });
  });

  it("switches on every buff of the next node, with its exclusions (Lupa S3)", () => {
    const next = nextChainLevelUpdates(lupa as any[], on("SequenceNode1BeholdtheNamelessOne", "SequenceNode2EveryGroundHerHuntingField"));
    expect(next?.level).toBe(3);
    expect(Object.keys(next!.updates.resonanceChains!)).toEqual([
      "SequenceNode3WolflameHowlsinHerWake",
      "SequenceNode3WolflameHowlsinHerWakeIgnoreFusion",
    ]);
    expect(next?.updates.buffs).toMatchObject({ InherentSkillApplauseofVictory: { isEnabled: false } });
  });

  it("fills a gap first, and returns null when every node is on", () => {
    const defs = [
      { key: "a", name: "Sequence Node 1: A" },
      { key: "b", name: "Sequence Node 2: B" },
    ];
    expect(nextChainLevelUpdates(defs, on("b"))?.level).toBe(1);
    expect(nextChainLevelUpdates(defs, on("a", "b"))).toBeNull();
    expect(nextChainLevelUpdates([], {})).toBeNull();
  });

  it("only switches on the active stance's variant once the defs are stance-filtered (Phoebe)", () => {
    const defs = filterBuffsForStance(phoebe as any[], "Absolution");
    const next = nextChainLevelUpdates(defs, {});
    expect(next?.level).toBe(1);
    expect(Object.keys(next!.updates.resonanceChains!)).toEqual(["SequenceNode1WarmLightandBedsideWishesAbsolution"]);
  });

  it("merges updates into a copy, keeping each entry's other fields and never changing the record", () => {
    const record = { resonanceChains: { a: { isEnabled: false, target: "x" } }, buffs: { k: { isEnabled: true, stacks: 3 } } };
    const before = JSON.parse(JSON.stringify(record));
    const next = applyToggleUpdates(record, { resonanceChains: { a: { isEnabled: true } }, buffs: { k: { isEnabled: false } } });
    expect(next.resonanceChains.a).toEqual({ isEnabled: true, target: "x" });
    expect(next.buffs.k).toEqual({ isEnabled: false, stacks: 3 });
    expect(record).toEqual(before);
  });
});
