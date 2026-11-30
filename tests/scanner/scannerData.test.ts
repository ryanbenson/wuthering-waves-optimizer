import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  resolveEchoByNameAndCost,
  setScannerGameData,
} from "@wutheringtools/scanner-core";
import {
  buildScannerData,
  buildScannerDataFile,
  SCANNER_DATA_VERSION,
  SCANNER_LEVELS,
} from "../../src/scanner/scannerData";
import { verboseStatLabelMap } from "../../src/echoes/stats";
import { WEAPON_MAIN_STAT_LABELS } from "../../src/weapons/weapons";
import { getWeaponData as blazingBrilliance } from "../../src/weapons/Swords/BlazingBrilliance";
import { character as jinhsiLevels } from "../../src/characters/Jinhsi/character";
import { buffs as jinhsiBuffs } from "../../src/characters/Jinhsi/buffs";
import { mainEchoesData } from "../../src/echoes/index";
import { allCharactersList } from "../../src/characters/characters";

const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");

describe("scanner-data.json", () => {
  it("includes every echo with what the scanner needs", () => {
    const data = buildScannerData();
    expect(Object.keys(data.echoes).sort()).toEqual(Object.keys(mainEchoesData).sort());
    const sample = data.echoes.AbyssalGladius;
    expect(sample).toEqual({
      key: "AbyssalGladius",
      name: mainEchoesData.AbyssalGladius.name,
      class: mainEchoesData.AbyssalGladius.class,
      sets: mainEchoesData.AbyssalGladius.sets,
      icon: mainEchoesData.AbyssalGladius.image,
    });
    // Only the scanner fields are published, not descriptions or buff modifiers.
    expect(Object.keys(sample).sort()).toEqual(["class", "icon", "key", "name", "sets"]);
  });

  it("gives every echo a picture URL (Wavescan bundles small copies)", () => {
    const data = buildScannerData();
    const missing = Object.values(data.echoes).filter((echo) => !echo.icon?.startsWith("https://"));
    expect(missing.map((echo) => echo.key)).toEqual([]);
  });

  it("includes characters, weapons with rarity, and echo sets with icons", () => {
    const data = buildScannerData();
    expect(data.characters).toHaveLength(allCharactersList.length);
    expect(data.weapons.length).toBeGreaterThan(50);
    expect(data.weapons.every((w) => w.rarity >= 1 && w.rarity <= 5)).toBe(true);
    expect(new Set(data.weapons.map((w) => w.type))).toEqual(
      new Set(["Sword", "Broadblade", "Rectifier", "Pistol", "Gauntlet"]),
    );
    expect(Object.keys(data.echoSets).length).toBeGreaterThan(20);
    expect(Object.values(data.echoSets).every((s) => s.name.length > 0)).toBe(true);
  });

  it("works as scanner-core game data (what Wavescan does with it)", () => {
    setScannerGameData(buildScannerData());
    const result = resolveEchoByNameAndCost("Sabercat Prowlor", "ATK 100");
    expect(result.echo).toBe("SabercatProwler");
  });

  it("is deterministic and its hash matches its content", () => {
    const a = buildScannerDataFile(sha256);
    const b = buildScannerDataFile(sha256);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.format).toBe("WutheringToolsScannerData");
    expect(a.version).toBe(SCANNER_DATA_VERSION);
    expect(a.hash).toBe(sha256(JSON.stringify(a.data)));
    expect(a.hash).toMatch(/^[0-9a-f]{64}$/);
  });

  describe("weapon stats by level", () => {
    const data = buildScannerData();

    it("gives every weapon its main stat and every level, 3★ and up to 90", () => {
      for (const weapon of data.weapons) {
        expect(Object.keys(WEAPON_MAIN_STAT_LABELS)).toContain(weapon.mainStat);
        const levels = Object.keys(weapon.levels).sort();
        const expected = weapon.rarity >= 3 ? SCANNER_LEVELS : SCANNER_LEVELS.filter((l) => !/^(80|90|70\+)/.test(l));
        expect(levels, weapon.key).toEqual([...expected].sort());
        for (const row of Object.values(weapon.levels)) {
          expect(row.attack, weapon.key).toBeGreaterThan(0);
          expect(row.mainStatValue, weapon.key).toBeGreaterThan(0);
        }
      }
    });

    it("copies the weapon's own table", () => {
      const weapon = data.weapons.find((w) => w.key === "BlazingBrilliance")!;
      const source = blazingBrilliance();
      expect(weapon.mainStat).toBe(source["90"].modifier);
      expect(weapon.levels["90"]).toEqual({ attack: 587, mainStatValue: 0.486 });
      expect(weapon.levels["20+"]).toEqual({ attack: source["20+"].attack, mainStatValue: source["20+"].modifierValue });
    });
  });

  describe("character stats and self buffs", () => {
    const data = buildScannerData();
    const jinhsi = data.characters.find((c) => c.key === "Jinhsi")!;

    it("gives every character an element and base stats at every level", () => {
      for (const character of data.characters) {
        expect(character.element, character.key).toBeTruthy();
        expect(Object.keys(character.levels).sort(), character.key).toEqual([...SCANNER_LEVELS].sort());
      }
      expect(jinhsi.levels["90"]).toEqual({ hp: 10825, attack: 412, defense: 1258 });
      expect(jinhsi.levels["20+"]).toEqual(jinhsiLevels["20+"]);
    });

    it("publishes only Stat Bonus and Inherent Skill buffs, without descriptions", () => {
      const expected = jinhsiBuffs
        .map((buff) => buff.key)
        .filter((key) => key.startsWith("StatBonus") || key.startsWith("InherentSkill"));
      expect(jinhsi.buffs.map((buff) => buff.key)).toEqual(expected);
      for (const character of data.characters) {
        for (const buff of character.buffs) {
          expect(Object.keys(buff).every((field) => ["key", "name", "kind", "stat", "value"].includes(field))).toBe(true);
          expect(buff.kind).toBe(buff.key.startsWith("StatBonus") ? "statBonus" : "inherentSkill");
        }
      }
    });

    it("gives every Stat Bonus a known stat and a fractional value", () => {
      const stats = new Set(Object.values(verboseStatLabelMap));
      for (const character of data.characters) {
        for (const buff of character.buffs.filter((b) => b.kind === "statBonus")) {
          expect(stats.has(buff.stat!), `${character.key} ${buff.key}`).toBe(true);
          expect(buff.value).toBeGreaterThan(0);
          expect(buff.value).toBeLessThan(1);
        }
      }
    });

    it("gives an Inherent Skill a stat only when it's one plain, unconditional stat", () => {
      expect(jinhsi.buffs.find((b) => b.key === "InherentSkillRadiantSurge")).toEqual({
        key: "InherentSkillRadiantSurge",
        name: "Inherent Skill: Radiant Surge",
        kind: "inherentSkill",
        stat: "Spectro",
        value: 0.2,
      });
      // A talent-multiplier buff has no stat to publish.
      expect(jinhsi.buffs.find((b) => b.key === "InherentSkillConvergedFlash")).toEqual({
        key: "InherentSkillConvergedFlash",
        name: "Inherent Skill: Converged Flash",
        kind: "inherentSkill",
      });
    });
  });
});
