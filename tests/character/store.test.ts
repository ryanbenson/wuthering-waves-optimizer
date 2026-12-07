import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

describe("useCharacterStore builds", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  describe("ensureCharacterBuilds", () => {
    it("synthesizes a Default build from the character's current fields", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", {
        characterLevel: "90",
        talents: { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 },
        weapon: "SwordOfVoid",
      });

      store.ensureCharacterBuilds("Carlotta");

      const builds = store.getBuilds("Carlotta");
      expect(builds).toHaveLength(1);
      expect(builds[0].name).toBe("Default build");
      expect(builds[0].weapon).toBe("SwordOfVoid");
      expect(builds[0]).not.toHaveProperty("characterLevel");
      expect(builds[0]).not.toHaveProperty("talents");
      expect(store.getActiveBuildId("Carlotta")).toBe(builds[0].id);
    });

    it("is a no-op when builds already exist", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid" });
      store.ensureCharacterBuilds("Carlotta");
      const firstBuilds = store.getBuilds("Carlotta");

      store.ensureCharacterBuilds("Carlotta");

      expect(store.getBuilds("Carlotta")).toBe(firstBuilds);
      expect(store.getBuilds("Carlotta")).toHaveLength(1);
    });

    it("creates the character record when it doesn't exist yet", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");

      expect(store.getBuilds("Carlotta")).toHaveLength(1);
      expect(store.getBuilds("Carlotta")[0].name).toBe("Default build");
    });
  });

  describe("createBuild", () => {
    it("duplicates the active build's fields by default and activates the new one", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid" });
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");

      const build = store.createBuild("Carlotta", "Burst");

      expect(build.name).toBe("Burst");
      expect(build.weapon).toBe("SwordOfVoid");
      expect(store.getBuilds("Carlotta")).toHaveLength(2);
      expect(store.getActiveBuildId("Carlotta")).toBe(build.id);
      expect(store.getActiveBuildId("Carlotta")).not.toBe(defaultId);
      expect(store.characters.Carlotta.weapon).toBe("SwordOfVoid");
    });

    it("starts blank when from: 'blank' is passed", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid", buffs: { Foo: { isEnabled: true } } });
      store.ensureCharacterBuilds("Carlotta");

      const build = store.createBuild("Carlotta", "Fresh", { from: "blank" });

      expect(build.weapon).toBeUndefined();
      expect(build.buffs).toBeUndefined();
      expect(store.characters.Carlotta.weapon).toBeUndefined();
    });

    it("defaults an empty name to 'New Build'", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");

      const build = store.createBuild("Carlotta", "");

      expect(build.name).toBe("New Build");
    });
  });

  describe("importBuild", () => {
    it("creates a new build from the given fields, with a fresh id, and equips it", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid" });
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");

      const build = store.importBuild("Carlotta", { name: "Imported", weapon: "AnotherWeapon" });

      expect(build.id).not.toBe(defaultId);
      expect(build.name).toBe("Imported");
      expect(build.weapon).toBe("AnotherWeapon");
      expect(store.getBuilds("Carlotta")).toHaveLength(2);
      expect(store.getActiveBuildId("Carlotta")).toBe(build.id);
      expect(store.characters.Carlotta.weapon).toBe("AnotherWeapon");
    });

    it("defaults a missing name to 'Imported Build'", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");

      const build = store.importBuild("Carlotta", { weapon: "SwordOfVoid" });

      expect(build.name).toBe("Imported Build");
    });

    it("creates the character record when it doesn't exist yet", () => {
      const store = useCharacterStore();

      const build = store.importBuild("Carlotta", { name: "Imported", weapon: "SwordOfVoid" });

      // ensureCharacterBuilds synthesizes a "Default build" first, so the
      // imported build is the second entry, but it's the one left equipped.
      expect(store.characters.Carlotta.builds).toHaveLength(2);
      expect(store.getActiveBuildId("Carlotta")).toBe(build.id);
    });
  });

  describe("renameBuild", () => {
    it("renames the given build", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");
      const buildId = store.getActiveBuildId("Carlotta");

      store.renameBuild("Carlotta", buildId, "My Build");

      expect(store.getBuilds("Carlotta")[0].name).toBe("My Build");
    });

    it("ignores an empty name", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");
      const buildId = store.getActiveBuildId("Carlotta");

      store.renameBuild("Carlotta", buildId, "");

      expect(store.getBuilds("Carlotta")[0].name).toBe("Default build");
    });
  });

  describe("deleteBuild", () => {
    it("refuses to delete the only build", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");
      const buildId = store.getActiveBuildId("Carlotta");

      const result = store.deleteBuild("Carlotta", buildId);

      expect(result).toBe(false);
      expect(store.getBuilds("Carlotta")).toHaveLength(1);
    });

    it("deletes a non-active build", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      const second = store.createBuild("Carlotta", "Second");
      store.equipBuild("Carlotta", defaultId);

      const result = store.deleteBuild("Carlotta", second.id);

      expect(result).toBe(true);
      expect(store.getBuilds("Carlotta")).toHaveLength(1);
      expect(store.getActiveBuildId("Carlotta")).toBe(defaultId);
    });

    it("falls back to the first remaining build when deleting the active one", () => {
      const store = useCharacterStore();
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      store.createBuild("Carlotta", "Second");
      const activeId = store.getActiveBuildId("Carlotta");
      expect(activeId).not.toBe(defaultId);

      const result = store.deleteBuild("Carlotta", activeId);

      expect(result).toBe(true);
      expect(store.getBuilds("Carlotta")).toHaveLength(1);
      expect(store.getActiveBuildId("Carlotta")).toBe(defaultId);
    });
  });

  describe("equipBuild", () => {
    it("commits live edits back into the outgoing build before switching", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid" });
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      const second = store.createBuild("Carlotta", "Second", { from: "blank" });

      // live-edit the (now active) second build
      store.setCharacterData("Carlotta", { weapon: "AnotherWeapon" });

      store.equipBuild("Carlotta", defaultId);

      const secondBuild = store.getBuilds("Carlotta").find((b: any) => b.id === second.id);
      expect(secondBuild.weapon).toBe("AnotherWeapon");
    });

    it("applies the target build's fields onto the live record", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", { weapon: "SwordOfVoid" });
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      store.createBuild("Carlotta", "Second", { from: "blank" });

      store.equipBuild("Carlotta", defaultId);

      expect(store.characters.Carlotta.weapon).toBe("SwordOfVoid");
      expect(store.getActiveBuildId("Carlotta")).toBe(defaultId);
    });

    it("preserves characterLevel and talents across a switch", () => {
      const store = useCharacterStore();
      store.setCharacterData("Carlotta", {
        characterLevel: "90",
        talents: { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 },
        weapon: "SwordOfVoid",
      });
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      const second = store.createBuild("Carlotta", "Second", { from: "blank" });

      store.equipBuild("Carlotta", defaultId);
      store.equipBuild("Carlotta", second.id);

      expect(store.characters.Carlotta.characterLevel).toBe("90");
      expect(store.characters.Carlotta.talents).toEqual({
        basic: 10,
        skill: 10,
        forte: 10,
        liberation: 10,
        intro: 10,
      });
    });

    it("syncs the inventory equipped map to the newly-active build's echoes", () => {
      const store = useCharacterStore();
      const inventoryStore = useInventoryStore();
      store.ensureCharacterBuilds("Carlotta");
      const defaultId = store.getActiveBuildId("Carlotta");
      const second = store.createBuild("Carlotta", "Second", { from: "blank" });

      // real echo-equip path (keeps character.echoes and inventory.equipped in sync)
      store.applyEchoLoadout("Carlotta", { echoIds: ["echo-2", null, null, null, null] });
      expect(inventoryStore.equipped["echo-2"]?.Carlotta).toBe(0);

      store.equipBuild("Carlotta", defaultId);

      // default build has no stored echoes, so switching to it unequips echo-2
      expect(inventoryStore.equipped["echo-2"]?.Carlotta).toBeUndefined();

      store.equipBuild("Carlotta", second.id);

      // switching back restores what was committed into the Second build on the way out
      expect(inventoryStore.equipped["echo-2"]?.Carlotta).toBe(0);
    });
  });

  describe("substat weights", () => {
    it("uses the curated default for a character with one", () => {
      const store = useCharacterStore();
      store.setCharacterData("Camellya", {});
      const weights = store.getCharacterSubstatWeights("Camellya");
      expect(weights.CritRate).toBe(3);
      expect(weights.CritDMG).toBe(4);
      // a curated profile is a deliberate, complete statement of what
      // matters for that character — a stat it doesn't mention is 0
      // (ignored), not the neutral 1 an uncurated character would use
      expect(weights.DEF).toBe(0);
    });

    it("setCharacterSubstatWeights overrides the curated default", () => {
      const store = useCharacterStore();
      store.setCharacterData("Camellya", {});
      store.setCharacterSubstatWeights("Camellya", { CritRate: 2 });
      expect(store.getCharacterSubstatWeights("Camellya").CritRate).toBe(2);
      // other curated entries for this character are untouched by a partial override
      expect(store.getCharacterSubstatWeights("Camellya").CritDMG).toBe(4);
    });

    it("resetCharacterSubstatWeights reverts to the curated/neutral default", () => {
      const store = useCharacterStore();
      store.setCharacterData("Camellya", {});
      store.setCharacterSubstatWeights("Camellya", { CritRate: 2 });
      store.resetCharacterSubstatWeights("Camellya");
      expect(store.getCharacterSubstatWeights("Camellya").CritRate).toBe(3);
      expect(store.characters.Camellya).not.toHaveProperty("substatWeights");
    });

    it("is a no-op when the character record doesn't exist yet", () => {
      const store = useCharacterStore();
      expect(() => store.setCharacterSubstatWeights("NoSuchCharacter", { CritRate: 2 })).not.toThrow();
      expect(store.characters.NoSuchCharacter).toBeUndefined();
    });
  });
});

describe("swapCharacterEchoes", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("swaps two slots and moves each echo's equipped index with it", () => {
    const store = useCharacterStore() as any;
    const inventory = useInventoryStore() as any;
    store.setCharacterData("Carlotta", {
      echoes: {
        0: { echoId: "main", echo: null },
        1: { echoId: "second", echo: null },
      },
    });
    inventory.setEquippedData("main", { Carlotta: 0, Phoebe: 3 });
    inventory.setEquippedData("second", { Carlotta: 1 });

    store.swapCharacterEchoes("Carlotta", 0, 1);

    expect(store.characters.Carlotta.echoes[0].echoId).toBe("second");
    expect(store.characters.Carlotta.echoes[1].echoId).toBe("main");
    expect(inventory.equipped.main).toEqual({ Carlotta: 1, Phoebe: 3 });
    expect(inventory.equipped.second).toEqual({ Carlotta: 0 });
  });

  it("moves an unsaved echo's inline data and leaves an empty slot behind", () => {
    const store = useCharacterStore() as any;
    store.setCharacterData("Carlotta", {
      echoes: { 0: { echoId: null, echo: "AeroDrake", echoSubStatsType1: "CritRate" } },
    });

    store.swapCharacterEchoes("Carlotta", 0, 3);

    expect(store.characters.Carlotta.echoes[3]).toMatchObject({ echo: "AeroDrake", echoSubStatsType1: "CritRate" });
    expect(store.characters.Carlotta.echoes[0]).toMatchObject({ echo: null, echoId: null });
  });

  it("copies the slots, so later edits to one don't reach the other", () => {
    const store = useCharacterStore() as any;
    store.setCharacterData("Carlotta", {
      echoes: { 0: { echoId: "a", echo: null }, 1: { echoId: "b", echo: null } },
    });
    store.swapCharacterEchoes("Carlotta", 0, 1);
    store.setCharacterData("Carlotta", { echoes: { 0: { rank: "5" } } });
    expect(store.characters.Carlotta.echoes[1].rank).toBeUndefined();
  });
});

// Issue #756, ADR 0063: saved teams per character.
describe("saved teams", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  const live = (store: ReturnType<typeof useCharacterStore>) => store.characters.Jinhsi.teamBuffs;

  function setUpTeam(store: ReturnType<typeof useCharacterStore>) {
    store.setCharacterData("Jinhsi", {
      teamBuffs: {
        selectedCharacter1: "Zhezhi",
        selectedCharacter2: "Shorekeeper",
        hideUnused: true,
        buffs: { MoonlitClouds: { isEnabled: true }, RejuvenatingGlow: { isEnabled: true } },
      },
    });
  }

  it("saves the live team, without the view toggles, and makes it current", () => {
    const store = useCharacterStore();
    setUpTeam(store);

    const saved = store.saveTeam("Jinhsi", "  Hypercarry  ");

    expect(saved.name).toBe("Hypercarry");
    expect(saved.team).toEqual({
      selectedCharacter1: "Zhezhi",
      selectedCharacter2: "Shorekeeper",
      buffs: { MoonlitClouds: { isEnabled: true }, RejuvenatingGlow: { isEnabled: true } },
    });
    expect(store.getActiveTeam("Jinhsi")?.id).toBe(saved.id);
    expect(store.getSavedTeams("Jinhsi")).toHaveLength(1);
  });

  it("syncs changes to the current saved team, including removed buffs", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    const saved = store.saveTeam("Jinhsi", "Hypercarry");

    store.setCharacterData("Jinhsi", { teamBuffs: { buffs: { ImpermanenceHeron: { isEnabled: true } } } });
    store.removeTeamBuffKeys("Jinhsi", ["MoonlitClouds"]);

    const team = store.getSavedTeams("Jinhsi").find((t: { id: string }) => t.id === saved.id)!.team;
    expect(Object.keys(team.buffs).sort()).toEqual(["ImpermanenceHeron", "RejuvenatingGlow"]);
  });

  it("doesn't sync an unsaved team", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    const saved = store.saveTeam("Jinhsi", "Hypercarry");
    store.detachTeam("Jinhsi");

    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter2: "Verina" } });

    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter2).toBe("Shorekeeper");
    expect(saved.id).toBeTruthy();
  });

  it("applies a saved team whole, keeping the view toggles", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    const first = store.saveTeam("Jinhsi", "Hypercarry");
    store.clearAllTeamBuffs("Jinhsi");
    store.setCharacterData("Jinhsi", {
      teamBuffs: { selectedCharacter1: "Yuanwu", hideImpossible: false, buffs: { OutroSkillBlossom: { isEnabled: true } } },
    });
    store.saveTeam("Jinhsi", "Budget");

    expect(store.applyTeam("Jinhsi", first.id)).toBe(true);

    expect(live(store)).toEqual({
      hideUnused: true,
      hideImpossible: false,
      selectedCharacter1: "Zhezhi",
      selectedCharacter2: "Shorekeeper",
      buffs: { MoonlitClouds: { isEnabled: true }, RejuvenatingGlow: { isEnabled: true } },
    });
    expect(store.getActiveTeam("Jinhsi")?.name).toBe("Hypercarry");
    expect(store.applyTeam("Jinhsi", "missing")).toBe(false);
  });

  it("Reset all (and New team, #758) starts an empty unsaved team, keeps the view toggles and leaves the saved one alone", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    store.saveTeam("Jinhsi", "Hypercarry");

    store.clearAllTeamBuffs("Jinhsi");

    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(store.getSavedTeams("Jinhsi")[0].team.selectedCharacter1).toBe("Zhezhi");
    expect(live(store)).toEqual({ hideUnused: true, selectedCharacter1: null, selectedCharacter2: null, buffs: {} });
  });

  it("renames, ignoring blank names", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    const saved = store.saveTeam("Jinhsi", "Hypercarry");

    store.renameTeam("Jinhsi", saved.id, "   ");
    expect(store.getSavedTeams("Jinhsi")[0].name).toBe("Hypercarry");
    store.renameTeam("Jinhsi", saved.id, "Quickswap");
    expect(store.getSavedTeams("Jinhsi")[0].name).toBe("Quickswap");
  });

  it("deleting the current team keeps its buffs on as an unsaved team, on every build", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    store.ensureCharacterBuilds("Jinhsi");
    const saved = store.saveTeam("Jinhsi", "Hypercarry");
    const first = store.getActiveBuildId("Jinhsi");
    store.createBuild("Jinhsi", "Second", { from: "active" });

    store.deleteTeam("Jinhsi", saved.id);

    expect(store.getSavedTeams("Jinhsi")).toEqual([]);
    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(live(store).selectedCharacter1).toBe("Zhezhi");
    store.equipBuild("Jinhsi", first);
    expect(store.characters.Jinhsi.activeTeamId).toBeNull();
    expect(live(store).selectedCharacter1).toBe("Zhezhi");
  });

  it("shares the team list across builds and brings in a team's latest version when switching", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    store.ensureCharacterBuilds("Jinhsi");
    const saved = store.saveTeam("Jinhsi", "Hypercarry");
    const first = store.getActiveBuildId("Jinhsi");
    const second = store.createBuild("Jinhsi", "Second", { from: "blank" });

    expect(store.getSavedTeams("Jinhsi")).toHaveLength(1);
    expect(store.getActiveTeam("Jinhsi")).toBeNull();
    expect(second).not.toHaveProperty("savedTeams");

    store.applyTeam("Jinhsi", saved.id);
    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter2: "Verina" } });
    store.detachTeam("Jinhsi");
    store.setCharacterData("Jinhsi", { teamBuffs: { selectedCharacter2: "Sanhua" } });

    store.equipBuild("Jinhsi", first);

    expect(store.getActiveTeam("Jinhsi")?.id).toBe(saved.id);
    expect(live(store).selectedCharacter2).toBe("Verina");
    expect(store.getBuilds("Jinhsi").some((b: Record<string, unknown>) => "savedTeams" in b)).toBe(false);
  });

  it("falls back to an unsaved team when a build points at a team that doesn't exist", () => {
    const store = useCharacterStore();
    setUpTeam(store);
    store.ensureCharacterBuilds("Jinhsi");
    const imported = store.importBuild("Jinhsi", { name: "From another device", activeTeamId: "gone", teamBuffs: { selectedCharacter1: "Verina" } });

    expect(store.getActiveBuildId("Jinhsi")).toBe(imported.id);
    expect(store.characters.Jinhsi.activeTeamId).toBeNull();
    expect(live(store).selectedCharacter1).toBe("Verina");
  });
});
