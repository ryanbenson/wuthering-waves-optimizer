import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { moveTeamSlot, slotMoveMap } from "../../src/teamRotations/moveSlot";
import { useTeamRotationsStore } from "../../src/stores/teamRotations";
import { calcTeamRotationDamage, type TeamRotationAction } from "../../src/calculator/teamRotation";

// Issue #760: reordering a Team Rotation's characters.
const actions: TeamRotationAction[] = [
  { id: "a1", slot: 0, order: 0, type: "basic", key: "Part1Damage", count: 1 },
  { id: "a2", slot: 1, order: 1, type: "basic", key: "BasicAttack1DMG", count: 1 },
  { id: "a3", slot: 0, order: 2, type: "basic", key: "Part1Damage", count: 2 },
];

describe("slotMoveMap", () => {
  it("moves one slot and shifts the rest", () => {
    expect(slotMoveMap(2, 0)).toEqual([1, 2, 0]);
    expect(slotMoveMap(0, 2)).toEqual([2, 0, 1]);
    expect(slotMoveMap(0, 1)).toEqual([1, 0, 2]);
  });
});

describe("moveTeamSlot", () => {
  const team = { characterIds: ["Calcharo", "Changli", null], buildIds: ["b1", null, null], actions };

  it("moves the character, its pinned build and its actions together, keeping action order", () => {
    const moved = moveTeamSlot(team, 0, 2)!;
    expect(moved.characterIds).toEqual(["Changli", null, "Calcharo"]);
    expect(moved.buildIds).toEqual([null, null, "b1"]);
    expect(moved.actions.map((a) => [a.id, a.slot, a.order])).toEqual([
      ["a1", 2, 0],
      ["a2", 0, 1],
      ["a3", 2, 2],
    ]);
    // The input isn't changed.
    expect(team.actions[0].slot).toBe(0);
  });

  it("fills missing buildIds and returns null when nothing moves", () => {
    expect(moveTeamSlot({ characterIds: ["A", "B", "C"], actions: [] }, 1, 0)!.buildIds).toEqual([null, null, null]);
    expect(moveTeamSlot(team, 1, 1)).toBeNull();
    expect(moveTeamSlot(team, 0, 3)).toBeNull();
  });

  it("keeps the team's damage exactly the same", async () => {
    const characters = { Calcharo: {}, Changli: {} };
    const enemy = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };
    const before = await calcTeamRotationDamage({ ...team, buildIds: [null, null, null], duration: 10 }, characters, enemy);
    const moved = moveTeamSlot({ ...team, buildIds: [null, null, null] }, 0, 2)!;
    const after = await calcTeamRotationDamage({ ...moved, duration: 10 }, characters, enemy);

    expect(after.total).toEqual(before.total);
    expect(after.perCharacter.Calcharo.damageAggregation).toEqual(before.perCharacter.Calcharo.damageAggregation);
    expect(after.perCharacter.Changli.damageAggregation).toEqual(before.perCharacter.Changli.damageAggregation);
  });
});

describe("useTeamRotationsStore.moveTeamCharacter", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("moves without dropping any actions, and ignores no-op moves", () => {
    const store = useTeamRotationsStore();
    const team = store.createTeam("T");
    store.setTeamCharacter(team.id, 0, "Calcharo");
    store.setTeamCharacter(team.id, 1, "Changli");
    store.setTeamCharacterBuild(team.id, 0, "b1");
    store.setTeamActions(team.id, actions);

    expect(store.moveTeamCharacter(team.id, 0, 1)).toBe(true);
    const updated = store.getTeamById(team.id);
    expect(updated.characterIds).toEqual(["Changli", "Calcharo", null]);
    expect(updated.buildIds).toEqual([null, "b1", null]);
    expect(updated.actions.map((a: TeamRotationAction) => a.slot)).toEqual([1, 0, 1]);

    expect(store.moveTeamCharacter(team.id, 2, 2)).toBe(false);
    expect(store.moveTeamCharacter("missing", 0, 1)).toBe(false);
  });
});
