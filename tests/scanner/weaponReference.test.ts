import { describe, expect, it } from "vitest";
import {
  weaponLevelKey,
  weaponReferenceFlags,
  reviewWeaponReference,
  type WeaponReference,
  type ObservedWeaponStats,
} from "@wutheringtools/scanner-core";
import { buildScannerData } from "../../src/scanner/scannerData";

const reference: WeaponReference & { key: string; name: string; type: string } = {
  key: "DaybreakersSpine", name: "Daybreaker's Spine", type: "Gauntlet", rarity: 5, mainStat: "CritRate",
  levels: { "1": { attack: 47, mainStatValue: 0.054 }, "20": { attack: 122, mainStatValue: 0.095 },
    "20+": { attack: 153, mainStatValue: 0.095 }, "90": { attack: 587, mainStatValue: 0.243 } },
};
const observed: ObservedWeaponStats = { level: 90, maxLevel: 90, attack: 587,
  secondary: { label: "Crit. Rate", value: 24.3, percent: true } };

describe("weapon reference validation", () => {
  it("accepts an exact observed row, without modifying it", () => {
    expect(weaponReferenceFlags(reference, observed)).toEqual([]);
    expect(observed.attack).toBe(587);
  });
  it("flags wrong ATK, numeric value, type and missing percent", () => {
    expect(weaponReferenceFlags(reference, { ...observed, attack: 567 })).toEqual(["attack"]);
    expect(weaponReferenceFlags(reference, { ...observed, secondary: { label: "Crit Rate", value: 24.8, percent: true } })).toEqual(["secondary"]);
    expect(weaponReferenceFlags(reference, { ...observed, secondary: { label: "Crit DMG", value: 24.3, percent: true } })).toEqual(["secondary"]);
    expect(weaponReferenceFlags(reference, { ...observed, secondary: { label: "Crit Rate", value: 24.3, percent: false } })).toEqual(["secondary"]);
  });
  it("uses the level cap to distinguish ascension", () => {
    const secondary = { label: "Crit Rate", value: 9.5, percent: true };
    expect(weaponLevelKey(20, 20)).toBe("20");
    expect(weaponLevelKey(20, 40)).toBe("20+");
    expect(weaponReferenceFlags(reference, { level: 20, maxLevel: 40, attack: 153, secondary })).toEqual([]);
    expect(weaponReferenceFlags(reference, { level: 20, maxLevel: 20, attack: 153, secondary })).toEqual(["attack"]);
    expect(weaponReferenceFlags(reference, { level: 20, maxLevel: 90, attack: 153, secondary })).toEqual(["level"]);
  });
  it("does not invent intermediate or missing reference values", () => {
    expect(weaponReferenceFlags(reference, { ...observed, level: 83, attack: 555 })).toEqual([]);
    expect(weaponReferenceFlags({ rarity: 5 }, observed)).toEqual([]);
    expect(weaponReferenceFlags(reference, { ...observed, attack: null, secondary: null })).toEqual([]);
    expect(weaponReferenceFlags({ ...reference, rarity: 2 }, observed)).toEqual(["level"]);
  });
});

describe("weapon reference status and field flags", () => {
  const caps = [20, 40, 50, 60, 70, 80, 90];
  it("checks all 630 level and cap pairs including ascension boundaries", () => {
    for (const [i, cap] of caps.entries()) for (let level = 1; level <= 90; level++) {
      const floor = i ? caps[i - 1]! : 1;
      const expected = level < floor || level > cap ? null : String(level) + (i && level === floor ? "+" : "");
      expect(weaponLevelKey(level, cap)).toBe(expected);
    }
  });
  it("checks exact reference rows without modifying inputs", () => {
    const levels = Object.freeze(Object.fromEntries(Object.entries(reference.levels!).map(([k, v]) => [k, Object.freeze({ ...v })])));
    const r = Object.freeze({ ...reference, levels });
    for (const [key, row] of Object.entries(levels)) {
      const level = Number.parseInt(key, 10);
      const maxLevel = key === "1" ? 20 : key.endsWith("+") ? caps[caps.indexOf(level) + 1]! : level;
      const o = Object.freeze({ level, maxLevel, attack: row.attack, secondary: Object.freeze({ label: "Crit Rate", value: row.mainStatValue * 100, percent: true }) });
      expect(reviewWeaponReference(r, o)).toEqual({ level: "valid", attack: "valid", secondary: "valid", secondaryKind: "valid" });
    }
  });
  it("distinguishes missing, sparse, malformed and inherited rows from matches", () => {
    const references: WeaponReference[] = [{ rarity: 5 }, { ...reference, levels: {} },
      { ...reference, levels: { "90": { attack: NaN, mainStatValue: Infinity } } },
      { ...reference, levels: Object.create(reference.levels!) as NonNullable<WeaponReference["levels"]> }];
    for (const r of references) {
      expect(reviewWeaponReference(r, observed)).toMatchObject({ attack: "unavailable", secondary: "unavailable" });
      expect(weaponReferenceFlags(r, observed)).toEqual([]);
    }
    expect(reviewWeaponReference(reference, { ...observed, level: 83 })).toMatchObject({ attack: "unavailable", secondary: "unavailable", secondaryKind: "valid" });
  });
  it("flags impossible levels and rarity caps even without a reference table", () => {
    for (const [level, maxLevel] of [[20,90],[91,90],[0,20],[20,30],[20.5,40],[NaN,90],[90,Infinity]] as const) {
      expect(weaponReferenceFlags({ rarity: 5 }, { ...observed, level, maxLevel })).toEqual(["level"]);
    }
    for (const rarity of [1,2]) {
      expect(weaponReferenceFlags({ rarity }, observed)).toEqual(["level"]);
      expect(weaponReferenceFlags({ rarity }, { ...observed, level: 70, maxLevel: 70 })).toEqual([]);
    }
  });
  it("distinguishes missing observations from invalid partial values", () => {
    expect(reviewWeaponReference(reference, { level: null, maxLevel: null, attack: null, secondary: null })).toEqual({
      level: "not-observed", attack: "not-observed", secondary: "not-observed", secondaryKind: "not-observed",
    });
    expect(weaponReferenceFlags({ rarity: 5 }, { ...observed, level: null, maxLevel: 15 })).toEqual(["level"]);
    expect(weaponReferenceFlags({ rarity: 2 }, { ...observed, level: 80, maxLevel: null })).toEqual(["level"]);
  });
  it("distinguishes legal partial level observations from missing or invalid values", () => {
    for (const partial of [{ level: 90, maxLevel: null }, { level: null, maxLevel: 90 }]) {
      const observation = { ...observed, ...partial };
      expect(reviewWeaponReference(reference, observation)).toEqual({
        level: "incomplete", attack: "unavailable", secondary: "unavailable", secondaryKind: "valid",
      });
      expect(weaponReferenceFlags(reference, observation)).toEqual([]);
      expect(reviewWeaponReference(reference, { ...observation, attack: null, secondary: null })).toEqual({
        level: "incomplete", attack: "not-observed", secondary: "not-observed", secondaryKind: "not-observed",
      });
    }
    for (const partial of [{ level: 0, maxLevel: null }, { level: null, maxLevel: 30 },
      { level: 90, maxLevel: null }, { level: null, maxLevel: 90 }]) {
      expect(reviewWeaponReference({ ...reference, rarity: 2 }, { ...observed, ...partial }).level).toBe("mismatch");
    }
    expect(reviewWeaponReference(reference, { ...observed, level: null, maxLevel: 90, attack: -1 }).attack).toBe("mismatch");
    expect(reviewWeaponReference(reference, { ...observed, maxLevel: null,
      secondary: { label: "HP", value: 24.3, percent: true } })).toMatchObject({
      level: "incomplete", secondary: "mismatch", secondaryKind: "mismatch",
    });
  });
  it("rejects invalid numbers independently of reference availability", () => {
    for (const attack of [NaN, Infinity, -1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(weaponReferenceFlags({ rarity: 5 }, { ...observed, attack })).toEqual(["attack"]);
    }
    for (const value of [NaN, Infinity, -1, 0, 100.1]) {
      expect(weaponReferenceFlags(reference, { ...observed, secondary: { ...observed.secondary!, value } })).toEqual(["secondary"]);
    }
  });
  it("compares fractional references to one-decimal displayed percentages for all six stat keys", () => {
    for (const [mainStat, label] of [["ATK","ATK"],["HP","HP"],["DEF","DEF"],["CritRate","Crit. Rate"],["CritDMG","Crit. DMG"],["EnergyRegen","Energy Regen"]] as const) {
      const r = { ...reference, mainStat, levels: { "90": { attack: 587, mainStatValue: .3355 } } };
      const o = { ...observed, secondary: { label, value: 33.6, percent: true } };
      expect(weaponReferenceFlags(r, o)).toEqual([]);
      expect(weaponReferenceFlags(r, { ...o, secondary: { ...o.secondary, value: 33.5 } })).toEqual(["secondary"]);
      expect(weaponReferenceFlags(r, { ...o, secondary: { ...o.secondary, percent: false } })).toEqual(["secondary"]);
    }
  });
  it("preserves flag ordering and does not duplicate flags", () => {
    expect(weaponReferenceFlags(reference, { ...observed, attack: -1, level: 20,
      secondary: { label: "HP", value: NaN, percent: false } })).toEqual(["secondary", "level", "attack"]);
  });
});

describe("weapon reference integration with generated scanner data", () => {
  const data = buildScannerData();
  it("accepts every published exact level row under the documented display policy", () => {
    const labels: Record<string, string> = {
      ATK: "ATK", HP: "HP", DEF: "DEF", CritRate: "Crit. Rate",
      CritDMG: "Crit. DMG", EnergyRegen: "Energy Regen",
    };
    const caps = [20, 40, 50, 60, 70, 80, 90];
    let compared = 0;
    for (const weapon of data.weapons) {
      expect(labels[weapon.mainStat], weapon.key).toBeDefined();
      for (const [key, row] of Object.entries(weapon.levels)) {
        const level = Number.parseInt(key, 10);
        const maxLevel = key === "1" ? 20 : key.endsWith("+") ? caps[caps.indexOf(level) + 1] : level;
        const observed: ObservedWeaponStats = { level, maxLevel, attack: row.attack,
          secondary: { label: labels[weapon.mainStat], value: Math.round(row.mainStatValue * 1000 + 1e-9) / 10, percent: true } };
        expect(weaponLevelKey(level, maxLevel), weapon.key + " " + key).toBe(key);
        expect(reviewWeaponReference(weapon, observed), weapon.key + " " + key).toEqual({
          level: "valid", attack: "valid", secondary: "valid", secondaryKind: "valid",
        });
        compared++;
      }
    }
    expect(compared).toBeGreaterThan(500);
  });
  it("does not mistake an unavailable stat label or row for a match", () => {
    expect(reviewWeaponReference({ ...reference, mainStat: "UnknownStat" }, observed)).toMatchObject({
      attack: "valid", secondary: "unavailable", secondaryKind: "unavailable",
    });
    expect(reviewWeaponReference(reference, { ...observed, maxLevel: null })).toEqual({
      level: "incomplete", attack: "unavailable", secondary: "unavailable", secondaryKind: "valid",
    });
  });
  it("accepts the corrected level-one references for all five Tyro weapon types", () => {
    const keys = ["TyroBroadblade", "TyroGauntlets", "TyroPistols", "TyroRectifier", "TyroSword"];
    const observed: ObservedWeaponStats = { level: 1, maxLevel: 20, attack: 22,
      secondary: { label: "ATK", value: 3.2, percent: true } };
    for (const key of keys) {
      const weapon = data.weapons.find(w => w.key === key);
      expect(weapon, key).toBeDefined();
      expect(reviewWeaponReference(weapon!, observed), key).toEqual({
        level: "valid", attack: "valid", secondary: "valid", secondaryKind: "valid",
      });
    }
  });
  it("preserves the known display discrepancy instead of silently accepting it", () => {
    // Synthetic reproduction of the observed discrepancy; not a new game-data assertion.
    const reference: WeaponReference = { rarity: 2, mainStat: "ATK", levels: { "1": { attack: 22, mainStatValue: .033 } } };
    const observed: ObservedWeaponStats = { level: 1, maxLevel: 20, attack: 22, secondary: { label: "ATK", value: 3.2, percent: true } };
    expect(reviewWeaponReference(reference, observed)).toEqual({
      level: "valid", attack: "valid", secondary: "mismatch", secondaryKind: "valid",
    });
    expect(weaponReferenceFlags(reference, observed)).toEqual(["secondary"]);
    expect(observed.secondary?.value).toBe(3.2);
    expect(reference.levels?.["1"].mainStatValue).toBe(.033);
  });
});
