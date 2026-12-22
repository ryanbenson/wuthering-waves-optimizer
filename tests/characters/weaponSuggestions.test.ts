import { describe, it, expect } from "vitest";
import { getWeaponsByType } from "../../src/weapons/weapons";

// Every character's signature and suggested weapons are typed in by hand, so
// check each key is a real weapon the character can equip.
const basics = import.meta.glob<{ getCharacterBasicInfo: () => CharacterBasicInfo }>(
  "../../src/characters/*/basic.ts",
  { eager: true },
);

// Lucielle is held back from 4.0 (her signature weapon Meow is commented out).
// Remove her from this list when she's released.
const HELD_CHARACTERS = new Set(["Lucielle"]);

const characters = Object.values(basics)
  .map((module) => module.getCharacterBasicInfo())
  .filter((info) => !HELD_CHARACTERS.has(info.name));

function weaponKeys(type: string): Set<string> {
  const lists = Object.values(getWeaponsByType(type)) as { key: string }[][];
  return new Set(lists.flat().map((weapon) => weapon.key));
}

describe("character weapon suggestions", () => {
  it.each(characters.map((info) => [info.name, info] as const))(
    "%s only names weapons of its own type",
    (_name, info) => {
      const known = weaponKeys(info.weapon);
      const keys = [
        ...(info.signatureWeapon ? [info.signatureWeapon] : []),
        ...(info.suggestedWeapons ?? []).map((weapon) => weapon.key),
      ];
      expect(keys.filter((key) => !known.has(key))).toEqual([]);
    },
  );
});
