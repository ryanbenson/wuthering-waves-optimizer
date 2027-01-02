// Negative statuses: Spectro Frazzle, Aero Erosion, Fusion Burst, Glacio Chafe and Bite, Electro Flare.
import { toNum } from "./internal.js";
import { DEFAULT_ENEMY_BASE_DEF, calcAvgDamage, calcCritDamage, getDefenseModifier, getEnemyDefense, getEnemyResistValue } from "./modifiers.js";
import { getAeroErosionMotionValueByStacks, getElectroFlareMotionValueByStacks, getFusionBurstMotionValueByStacks, getGlacioChafeMotionValueByStacks, getNegativeStatusLevelConstant, getSpectroFrazzleMotionValueByStacks } from "./negativeStatusTables.js";
import type { NegativeStatusResult } from "./types.js";

/** Shared formula: levelConstant × (MV ÷ 10000) × DEF × RES × (1 + amp) × (1 + specialMultiplier), same as Fusion Burst. DEF ignore does not apply to this damage type in-game. */
function calcNegativeStatusStackDamage(
  contextType:
    | "fusionBurst"
    | "spectroFrazzle"
    | "aeroErosion"
    | "glacioChafe",
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number,
  talentModifierMultiply: number,
  totalDeepenEffect: number,
  critRate: number,
  critDamage: number,
  count: number,
  stacks: number,
  getMotionValueByStacks: (stacks: number) => number,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defReduction = toNum(defReduction);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalDeepenEffect = toNum(totalDeepenEffect);
  specialMultiplier = toNum(specialMultiplier);
  critRate = toNum(critRate);
  critDamage = toNum(critDamage);
  count = toNum(count, 1);
  stacks = toNum(stacks);
  const characterLevel = parseInt(charLevel.replace("+", ""), 10);
  const defenseModifier = getDefenseModifier(
    charLevel,
    enemyLevel,
    0,
    defReduction,
    enemyBaseDef,
  );
  const resistModifier = getEnemyResistValue(enemyResist, resistanceReduction);
  const levelConstant = getNegativeStatusLevelConstant(characterLevel);
  const motionValue = getMotionValueByStacks(stacks);
  const baseDamage =
    levelConstant *
    (motionValue / 10000) *
    (1 + talentModifierMultiply) *
    defenseModifier *
    resistModifier *
    (1 + totalDeepenEffect) *
    (1 + specialMultiplier);
  const finalDamage = baseDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    totalDamageContext: {
      type: contextType,
      charLevel,
      enemyLevel,
      enemyBaseDef,
      enemyDef: getEnemyDefense(enemyLevel, enemyBaseDef),
      enemyResist,
      resistanceReduction,
      resistanceIgnore: 0,
      defReduction,
      count,
      defenseModifier,
      resistModifier,
      talentModifierMultiply,
      totalDeepenEffect,
      specialMultiplier,
      critRate,
      critDamage,
      baseDamage,
      finalDamage,
      levelConstant,
      motionValue,
      stacks,
    },
  };
}

export function getSpectroFrazzleDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  stacks: number = 1,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  return calcNegativeStatusStackDamage(
    "spectroFrazzle",
    charLevel,
    enemyLevel,
    enemyResist,
    resistanceReduction,
    defReduction,
    talentModifierMultiply,
    totalDeepenEffect,
    critRate,
    critDamage,
    count,
    stacks,
    getSpectroFrazzleMotionValueByStacks,
    enemyBaseDef,
    specialMultiplier,
  );
}

export function getAeroErosionDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  stacks: number = 1,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  return calcNegativeStatusStackDamage(
    "aeroErosion",
    charLevel,
    enemyLevel,
    enemyResist,
    resistanceReduction,
    defReduction,
    talentModifierMultiply,
    totalDeepenEffect,
    critRate,
    critDamage,
    count,
    stacks,
    getAeroErosionMotionValueByStacks,
    enemyBaseDef,
    specialMultiplier,
  );
}

export function getFusionBurstDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  stacks: number = 1,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  return calcNegativeStatusStackDamage(
    "fusionBurst",
    charLevel,
    enemyLevel,
    enemyResist,
    resistanceReduction,
    defReduction,
    talentModifierMultiply,
    totalDeepenEffect,
    critRate,
    critDamage,
    count,
    stacks,
    getFusionBurstMotionValueByStacks,
    enemyBaseDef,
    specialMultiplier,
  );
}

export function getGlacioChafeDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  stacks: number = 1,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  return calcNegativeStatusStackDamage(
    "glacioChafe",
    charLevel,
    enemyLevel,
    enemyResist,
    resistanceReduction,
    defReduction,
    talentModifierMultiply,
    totalDeepenEffect,
    critRate,
    critDamage,
    count,
    stacks,
    getGlacioChafeMotionValueByStacks,
    enemyBaseDef,
    specialMultiplier,
  );
}

/** Forte MV percent (e.g. 102%) as NS-style basis points (10200) for ÷10000 in the formula. */
export function parseGlacioBiteForteMotionValueBasisPoints(
  forteTalentString: string,
): number {
  const firstSegment = forteTalentString.split("+")[0].trim();
  const pct = parseFloat(firstSegment.replace("%", ""));
  if (Number.isNaN(pct)) {
    return 0;
  }
  return Math.round(pct * 100);
}

/**
 * Hiyuki Glacio Bite DMG: same level constant as negative status effects, forte MV as multiplier (÷10000),
 * (1 + talentModifierMultiply) for MV buffs, normal DEF and RES (no def ignore), (1 + deepen),
 * (1 + specialMultiplier), (1 + totalDamage). Does not crit.
 */
export function getGlacioBiteForteDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  specialMultiplier: number = 0,
  totalDamage: number = 0,
  count: number = 1,
  forteTalentString: string,
  totalDamageEndgame: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
): NegativeStatusResult {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defReduction = toNum(defReduction);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalDeepenEffect = toNum(totalDeepenEffect);
  specialMultiplier = toNum(specialMultiplier);
  totalDamage = toNum(totalDamage);
  totalDamageEndgame = toNum(totalDamageEndgame);
  count = toNum(count, 1);
  const characterLevel = parseInt(charLevel.replace("+", ""), 10);
  const defenseModifier = getDefenseModifier(
    charLevel,
    enemyLevel,
    0,
    defReduction,
    enemyBaseDef,
  );
  const resistModifier = getEnemyResistValue(enemyResist, resistanceReduction);
  const levelConstant = getNegativeStatusLevelConstant(characterLevel);
  const motionValue = parseGlacioBiteForteMotionValueBasisPoints(
    forteTalentString,
  );
  const baseDamage =
    levelConstant *
    (motionValue / 10000) *
    (1 + talentModifierMultiply) *
    defenseModifier *
    resistModifier *
    (1 + totalDeepenEffect) *
    (1 + specialMultiplier) *
    (1 + totalDamage) *
    (1 + totalDamageEndgame);
  const finalDamage = baseDamage * count;
  const critRate = 0;
  const critDamage = 1;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    totalDamageContext: {
      type: "glacioBiteForte",
      charLevel,
      enemyLevel,
      enemyBaseDef,
      enemyDef: getEnemyDefense(enemyLevel, enemyBaseDef),
      enemyResist,
      resistanceReduction,
      resistanceIgnore: 0,
      defReduction,
      count,
      defenseModifier,
      resistModifier,
      talentModifierMultiply,
      totalDeepenEffect,
      specialMultiplier,
      totalDamage,
      critRate,
      critDamage,
      baseDamage,
      finalDamage,
      levelConstant,
      motionValue,
      stacks: 0,
    },
  };
}

export function getElectroFlareDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  resistanceReduction: number,
  defReduction: number = 0,
  talentModifierMultiply: number = 0,
  totalDeepenEffect: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  stacks: number = 1,
  electroRageStacks: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  specialMultiplier: number = 0,
): NegativeStatusResult {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defReduction = toNum(defReduction);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalDeepenEffect = toNum(totalDeepenEffect);
  specialMultiplier = toNum(specialMultiplier);
  critRate = toNum(critRate);
  critDamage = toNum(critDamage);
  count = toNum(count, 1);
  stacks = toNum(stacks);
  electroRageStacks = toNum(electroRageStacks);
  const characterLevel = parseInt(charLevel.replace("+", ""), 10);
  const defenseModifier = getDefenseModifier(
    charLevel,
    enemyLevel,
    0,
    defReduction,
    enemyBaseDef,
  );
  const resistModifier = getEnemyResistValue(enemyResist, resistanceReduction);
  const levelConstant = getNegativeStatusLevelConstant(characterLevel);
  const motionValue = getElectroFlareMotionValueByStacks(stacks);
  // if there's electro rage, you get the MV as if it was electro flare stack
  // then it becomes additive to the electro flare MV
  const motionValueRage = getElectroFlareMotionValueByStacks(electroRageStacks);
  // LVLconstant x (MV ÷ 10000) × DEFmul × RESmul × (1 + amp%)
  const baseDamage =
    levelConstant *
    ((motionValue + motionValueRage) / 10000) *
    (1 + talentModifierMultiply) *
    defenseModifier *
    resistModifier *
    (1 + totalDeepenEffect) *
    (1 + specialMultiplier);
  const finalDamage = baseDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    totalDamageContext: {
      type: "electroFlare",
      charLevel,
      enemyLevel,
      enemyBaseDef,
      enemyDef: getEnemyDefense(enemyLevel, enemyBaseDef),
      enemyResist,
      resistanceReduction,
      resistanceIgnore: 0,
      defReduction,
      count,
      defenseModifier,
      resistModifier,
      talentModifierMultiply,
      totalDeepenEffect,
      specialMultiplier,
      critRate,
      critDamage,
      baseDamage,
      finalDamage,
      levelConstant,
      motionValue,
      stacks,
      motionValueRage,
    },
  };
}
