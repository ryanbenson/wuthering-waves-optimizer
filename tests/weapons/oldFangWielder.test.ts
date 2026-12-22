import { describe, it, expect } from "vitest";
import { passivesForWielder } from "../../src/weapons/weaponPassives";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import { getWeapon } from "../../src/weapons/Broadblades/OldFang";

// Old Fang (#827): its Liberation DMG Bonus works for everyone; the two Crit DMG
// parts are "When Calcharo is the wielder" only.
const passives = getWeapon().info.passiveData ?? [];

describe("passivesForWielder", () => {
  it("keeps every passive for Calcharo", () => {
    expect(passivesForWielder(passives, "Calcharo").map((p) => p.key)).toEqual([
      "OldFangLiberationDMGBonus",
      "OldFangCalcharoLiberationCritDMG",
      "OldFangCalcharoLawlessZoneCritDMG",
    ]);
  });

  it("drops the Calcharo-only passives for anyone else", () => {
    expect(passivesForWielder(passives, "Augusta").map((p) => p.key)).toEqual(["OldFangLiberationDMGBonus"]);
  });

  it("keeps passives with no wielder for everyone", () => {
    expect(passivesForWielder([{ key: "a" }], undefined)).toEqual([{ key: "a" }]);
  });
});

describe("Old Fang in the calculator", () => {
  const enemy = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };
  const allOn = {
    OldFangLiberationDMGBonus: { isEnabled: true },
    OldFangCalcharoLiberationCritDMG: { isEnabled: true, stacks: 3 },
    OldFangCalcharoLawlessZoneCritDMG: { isEnabled: true },
  };
  const character = (key: string) => ({
    [key]: {
      weapon: "OldFang",
      weapons: { OldFang: { weaponLevel: "90", refinement: "1" } },
      weaponPassives: allOn,
    },
  });

  it("applies the Crit DMG parts for Calcharo, even when saved on for someone else they're ignored", async () => {
    const calcharo = await buildCharacterCalculationContext("Calcharo", character("Calcharo"), enemy);
    const other = await buildCharacterCalculationContext("Augusta", character("Augusta"), enemy);
    const calcharoStats = calcharo.weaponData.weaponPassiveStats as Record<string, number>;
    const otherStats = other.weaponData.weaponPassiveStats as Record<string, number>;

    expect(calcharoStats.ResonanceLiberationDMGBonus).toBeCloseTo(0.12);
    expect(calcharoStats["CritDMG:Liberation"]).toBeCloseTo(0.36);
    expect(calcharoStats.CritDMG).toBeCloseTo(1);

    expect(otherStats.ResonanceLiberationDMGBonus).toBeCloseTo(0.12);
    expect(otherStats["CritDMG:Liberation"] ?? 0).toBe(0);
    expect(otherStats.CritDMG ?? 0).toBe(0);
  });
});
