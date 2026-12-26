import { describe, expect, it } from "vitest";
import * as formulas from "@wutheringtools/formulas";

describe("@wutheringtools/formulas exports", () => {
  // A public npm package: adding a name here is a new version, and removing one breaks whoever uses it (ADR 0036).
  it("are the public functions, without the package's internal helpers", () => {
    expect(Object.keys(formulas).sort()).toEqual([
      "DEFAULT_ENEMY_BASE_DEF",
      "calcAvgDamage",
      "calcCritDamage",
      "calcDamage",
      "calcFixedDamage",
      "calcHeal",
      "calcHitDamage",
      "calcMidnightVeilDMG",
      "calcShield",
      "calcTuneBreak",
      "calcTuneBreakHit",
      "getAeroErosionDamage",
      "getAeroErosionModifierByLevelByStacks",
      "getAeroErosionMotionValueByStacks",
      "getBaseDamage",
      "getBonusDamageValue",
      "getDefenseModifier",
      "getElectroFlareDamage",
      "getElectroFlareMotionValueByStacks",
      "getEnemyDefense",
      "getEnemyResistValue",
      "getFusionBurstDamage",
      "getFusionBurstMotionValueByStacks",
      "getGlacioBiteForteDamage",
      "getGlacioChafeDamage",
      "getGlacioChafeMotionValueByStacks",
      "getNegativeStatusLevelConstant",
      "getSpectroFrazzleDamage",
      "getSpectroFrazzleModifierByLevelByStacks",
      "getSpectroFrazzleMotionValueByStacks",
      "getTalentValue",
      "getTuneBreakEnemyTypeMultiplier",
      "getTuneBreakLevelModifier",
      "parseGlacioBiteForteMotionValueBasisPoints",
    ]);
  });
});
