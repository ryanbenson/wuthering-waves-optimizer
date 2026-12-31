import { beforeEach, describe, expect, it } from "vitest";
import { DATA_VERSION_KEY, applyMigrationTransforms, runMigrations } from "./index";
import { PISTOL_CHARACTERS, migrateSolarFlameStacks } from "./versions/012_solarFlameStacks";
import { parseTeamImportPayload } from "../teamRotations/exportImport";
import { computeWeaponPassiveStats } from "../weapons/weaponPassives";
import { getWeapon } from "../weapons/Pistols/SolarFlame";
import { allCharactersList } from "../characters/characters";

const ATK = "OathofTideHuntersATK";
const HEAVY = "OathofTideHuntersHeavy";
const on = () => ({ [ATK]: { isEnabled: true }, [HEAVY]: { isEnabled: true } });
const migrated = { [ATK]: { isEnabled: true, stacks: 4 }, [HEAVY]: { isEnabled: true, stacks: 4 } };

function characterStore() {
  return {
    characters: {
      Carlotta: {
        weaponPassives: on(),
        rotations: [{ id: "r", actions: [{ id: "a", advancedConfig: { weaponPassives: on() } }] }],
        builds: [{ id: "b", weaponPassives: on(), rotations: [] }],
      },
      Aalto: { weaponPassives: { [ATK]: { isEnabled: false }, [HEAVY]: { isEnabled: true, stacks: 2 }, Other: { isEnabled: true } } },
      // Radiant Dawn uses the same key and doesn't stack.
      Encore: { weaponPassives: { [ATK]: { isEnabled: true } } },
    },
  };
}
const team = () => ({
  name: "T",
  characterIds: ["Encore", "Carlotta", null],
  actions: [
    { id: "x", slot: 0, advancedConfig: { weaponPassives: { [ATK]: { isEnabled: true } } } },
    { id: "y", slot: 1, advancedConfig: { weaponPassives: on() } },
  ],
  duration: null,
  enemyConfig: {},
});

describe("migration 12: Solar Flame stacks", () => {
  beforeEach(() => localStorage.clear());

  it("gives switched-on effects 4 stacks in the character, its builds and its rotations", () => {
    const { characters } = JSON.parse(migrateSolarFlameStacks(JSON.stringify(characterStore())));
    expect(characters.Carlotta.weaponPassives).toEqual(migrated);
    expect(characters.Carlotta.builds[0].weaponPassives).toEqual(migrated);
    expect(characters.Carlotta.rotations[0].actions[0].advancedConfig.weaponPassives).toEqual(migrated);
  });

  it("leaves switched-off effects, existing stacks, other passives and other weapon types alone", () => {
    const { characters } = JSON.parse(migrateSolarFlameStacks(JSON.stringify(characterStore())));
    expect(characters.Aalto).toEqual(characterStore().characters.Aalto);
    expect(characters.Encore).toEqual(characterStore().characters.Encore);
  });

  it("only touches team actions in a pistol character's slot, stored or imported", () => {
    const stored = JSON.parse(migrateSolarFlameStacks(JSON.stringify({ teams: [team()] }))).teams[0].actions;
    const wrapped = { meta: { version: "1", source: "WutheringTools", type: "teamRotation" }, data: team() };
    for (const actions of [
      stored,
      parseTeamImportPayload(JSON.stringify(wrapped)).actions,
      parseTeamImportPayload(JSON.stringify(team())).actions,
    ]) {
      expect(actions[0]).toEqual(team().actions[0]);
      expect(actions[1].advancedConfig.weaponPassives).toEqual(migrated);
    }
  });

  it("returns the same string when there's nothing to change", () => {
    for (const input of [
      JSON.stringify({ characters: { Carlotta: { weaponPassives: { [ATK]: { isEnabled: false } } } } }),
      JSON.stringify({ characters: {} }),
      `not json ${ATK}`,
    ]) {
      expect(migrateSolarFlameStacks(input)).toBe(input);
    }
  });

  it("runs on load from v11, for older backups, and is safe to run twice", () => {
    localStorage.setItem(DATA_VERSION_KEY, "11");
    localStorage.setItem("character", JSON.stringify(characterStore()));
    runMigrations();
    expect(localStorage.getItem(DATA_VERSION_KEY)).toBe("12");
    const once = localStorage.getItem("character")!;
    expect(JSON.parse(once).characters.Carlotta.weaponPassives).toEqual(migrated);
    expect(migrateSolarFlameStacks(once)).toBe(once);
    expect(applyMigrationTransforms(JSON.stringify(characterStore()), 11)).toBe(once);
  });

  it("keeps a migrated build on the full bonus", () => {
    const { info } = getWeapon();
    const stats = computeWeaponPassiveStats("SolarFlame", info.passiveData as never, migrated, "5");
    expect(stats.ATK).toBeCloseTo(0.288);
    expect(stats.HeavyAttackDMGBonus).toBeCloseTo(0.288);
  });

  it("lists only pistol characters", () => {
    for (const id of PISTOL_CHARACTERS) {
      expect(allCharactersList.find((character) => character.key === id)?.weapon, id).toBe("Pistol");
    }
  });
});
