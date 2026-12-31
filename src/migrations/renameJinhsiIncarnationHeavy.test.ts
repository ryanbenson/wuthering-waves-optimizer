import { beforeEach, describe, expect, it } from "vitest";
import { CURRENT_DATA_VERSION, DATA_VERSION_KEY, runMigrations, applyMigrationTransforms } from "./index";
import { renameJinhsiIncarnationHeavy } from "./versions/011_renameJinhsiIncarnationHeavy";
import { parseTeamImportPayload } from "../teamRotations/exportImport";

const forteHeavy = (id: string) => ({ id, key: "HeavyAttackDMG", type: "forteCircuit", count: 1 });
const basicHeavy = (id: string) => ({ id, key: "HeavyAttackDMG", type: "basic", count: 1 });

function characterStore() {
  return {
    characters: {
      Jinhsi: {
        rotations: [{ id: "r1", actions: [forteHeavy("a"), basicHeavy("b")] }],
        optimizer: { optimizationTarget: "Attack:forteCircuitAttacks|HeavyAttackDMG" },
        builds: [
          {
            id: "b1",
            rotations: [{ id: "r1", actions: [forteHeavy("a")] }],
            optimizer: { optimizationTarget: "Attack:basicAttacks|HeavyAttackDMG" },
          },
        ],
      },
      // Another character's Forte HeavyAttackDMG is a different attack: never renamed.
      Changli: {
        rotations: [{ id: "r2", actions: [forteHeavy("c")] }],
        optimizer: { optimizationTarget: "Attack:forteCircuitAttacks|HeavyAttackDMG" },
      },
    },
  };
}

describe("migration 11: Jinhsi's Forte heavy attack key", () => {
  beforeEach(() => localStorage.clear());

  it("renames only Jinhsi's Forte Circuit heavy attack in the character store", () => {
    const out = JSON.parse(renameJinhsiIncarnationHeavy(JSON.stringify(characterStore())));
    const jinhsi = out.characters.Jinhsi;
    expect(jinhsi.rotations[0].actions.map((a: { key: string }) => a.key)).toEqual([
      "IncarnationHeavyAttackDMG",
      "HeavyAttackDMG",
    ]);
    expect(jinhsi.optimizer.optimizationTarget).toBe("Attack:forteCircuitAttacks|IncarnationHeavyAttackDMG");
    expect(jinhsi.builds[0].rotations[0].actions[0].key).toBe("IncarnationHeavyAttackDMG");
    expect(jinhsi.builds[0].optimizer.optimizationTarget).toBe("Attack:basicAttacks|HeavyAttackDMG");
    expect(out.characters.Changli).toEqual(characterStore().characters.Changli);
  });

  it("renames team actions only in Jinhsi's slot", () => {
    const store = {
      teams: [
        {
          id: "t1",
          characterIds: ["Changli", "Jinhsi", null],
          actions: [
            { ...forteHeavy("x"), slot: 0 },
            { ...forteHeavy("y"), slot: 1 },
            { ...basicHeavy("z"), slot: 1 },
          ],
        },
      ],
    };
    const out = JSON.parse(renameJinhsiIncarnationHeavy(JSON.stringify(store)));
    expect(out.teams[0].actions.map((a: { key: string }) => a.key)).toEqual([
      "HeavyAttackDMG",
      "IncarnationHeavyAttackDMG",
      "HeavyAttackDMG",
    ]);
  });

  it("renames Jinhsi's pins and live result bar target in the settings", () => {
    const settings = {
      config: {
        pinnedAttacksByCharacter: {
          Jinhsi: { "forteCircuitAttacks|HeavyAttackDMG": true, "basicAttacks|HeavyAttackDMG": true },
          Changli: { "forteCircuitAttacks|HeavyAttackDMG": true },
        },
        liveResultBarByCharacter: { Jinhsi: { target: "Attack:forteCircuitAttacks|HeavyAttackDMG" } },
      },
    };
    const out = JSON.parse(renameJinhsiIncarnationHeavy(JSON.stringify(settings))).config;
    expect(out.pinnedAttacksByCharacter.Jinhsi).toEqual({
      "basicAttacks|HeavyAttackDMG": true,
      "forteCircuitAttacks|IncarnationHeavyAttackDMG": true,
    });
    expect(out.pinnedAttacksByCharacter.Changli).toEqual({ "forteCircuitAttacks|HeavyAttackDMG": true });
    expect(out.liveResultBarByCharacter.Jinhsi.target).toBe("Attack:forteCircuitAttacks|IncarnationHeavyAttackDMG");
  });

  it("returns the same string when there's nothing to rename", () => {
    const input = JSON.stringify({ characters: { Jinhsi: { rotations: [{ id: "r", actions: [basicHeavy("b")] }] } } });
    expect(renameJinhsiIncarnationHeavy(input)).toBe(input);
    expect(renameJinhsiIncarnationHeavy("not json HeavyAttackDMG Jinhsi")).toBe("not json HeavyAttackDMG Jinhsi");
  });

  it("runs on load from v10, including the settings store, and is safe to run twice", () => {
    localStorage.setItem(DATA_VERSION_KEY, "10");
    localStorage.setItem("character", JSON.stringify(characterStore()));
    localStorage.setItem(
      "settings",
      JSON.stringify({ config: { liveResultBarByCharacter: { Jinhsi: { target: "Attack:forteCircuitAttacks|HeavyAttackDMG" } } } }),
    );
    runMigrations();
    expect(localStorage.getItem(DATA_VERSION_KEY)).toBe(String(CURRENT_DATA_VERSION));
    const character = JSON.parse(localStorage.getItem("character")!);
    expect(character.characters.Jinhsi.rotations[0].actions[0].key).toBe("IncarnationHeavyAttackDMG");
    expect(JSON.parse(localStorage.getItem("settings")!).config.liveResultBarByCharacter.Jinhsi.target).toBe(
      "Attack:forteCircuitAttacks|IncarnationHeavyAttackDMG",
    );
    const once = localStorage.getItem("character");
    expect(renameJinhsiIncarnationHeavy(once!)).toBe(once);
  });

  it("applies to an older backup's character store", () => {
    const out = JSON.parse(applyMigrationTransforms(JSON.stringify(characterStore()), 10));
    expect(out.characters.Jinhsi.rotations[0].actions[0].key).toBe("IncarnationHeavyAttackDMG");
  });

  it("applies to an imported team, wrapped or bare", () => {
    const team = { name: "T", characterIds: ["Jinhsi", null, null], actions: [{ ...forteHeavy("a"), slot: 0 }], duration: null, enemyConfig: {} };
    const wrapped = { meta: { version: "1", source: "WutheringTools", type: "teamRotation" }, data: team };
    expect((parseTeamImportPayload(JSON.stringify(wrapped)).actions[0] as { key: string }).key).toBe("IncarnationHeavyAttackDMG");
    expect((parseTeamImportPayload(JSON.stringify(team)).actions[0] as { key: string }).key).toBe("IncarnationHeavyAttackDMG");
  });
});
