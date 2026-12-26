// Tune Break.
import { parseTalentString, toNum } from "./internal.js";
import { DEFAULT_ENEMY_BASE_DEF, calcAvgDamage, calcCritDamage, getDefenseModifier, getEnemyDefense, getEnemyResistValue } from "./modifiers.js";
import type { InstanceDamage, InstanceDamageEntry, TuneBreakResult } from "./types.js";

export function calcTuneBreak(
  talent: string,
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  enemyType: string,
  resistanceReduction: number,
  defIgnore: number = 0,
  defReduction: number = 0,
  tuneBreakBoost: number = 0,
  talentModifierMultiply: number = 0,
  specialMultiplier: number = 0,
  bonusDmg: number = 0,
  critRate: number = 0,
  critDamage: number = 1,
  count: number = 1,
  resistanceIgnore: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
): TuneBreakResult {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defIgnore = toNum(defIgnore);
  defReduction = toNum(defReduction);
  tuneBreakBoost = toNum(tuneBreakBoost);
  talentModifierMultiply = toNum(talentModifierMultiply);
  specialMultiplier = toNum(specialMultiplier);
  bonusDmg = toNum(bonusDmg);
  critRate = toNum(critRate);
  critDamage = toNum(critDamage);
  count = toNum(count, 1);
  resistanceIgnore = toNum(resistanceIgnore);
  const levelModifier = getTuneBreakLevelModifier(charLevel);
  const defenseModifier = getDefenseModifier(
    charLevel,
    enemyLevel,
    defIgnore,
    defReduction,
    enemyBaseDef,
  );
  const resistModifier = getEnemyResistValue(
    enemyResist,
    resistanceReduction,
    resistanceIgnore,
  );
  const enemyTypeMultiplier = getTuneBreakEnemyTypeMultiplier(enemyType);

  // Parse the talent string to get individual percentage values
  let talents = parseTalentString(talent);
  // Calculate individual instance damages
  let instanceDamage: InstanceDamage = {};
  let instanceDamageEntries: InstanceDamageEntry[] = [];
  let totalDamage = 0;
  let totalTalent = 0;
  talents.forEach((talent) => {
    const damage = calcTuneBreakHit(
      levelModifier,
      talent,
      defenseModifier,
      resistModifier,
      bonusDmg,
      enemyTypeMultiplier,
      tuneBreakBoost,
      talentModifierMultiply,
      specialMultiplier,
    );
    totalDamage += damage;
    totalTalent += talent;

    // Store the original percentage
    let percentageString = (talent * 100).toFixed(2).toString() + "%";

    // Add to instance damage entries for detailed breakdown
    instanceDamageEntries.push({
      percentage: percentageString,
      damage: damage,
      count: 1,
    });

    // Keep the old instanceDamage structure for backward compatibility
    if (!instanceDamage[percentageString]) {
      instanceDamage[percentageString] = damage;
    }
  });
  const finalDamage = totalDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);

  return {
    instanceDamage,
    instanceDamageEntries,
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    totalDamageContext: {
      type: "tuneBreak",
      talent,
      totalTalent,
      charLevel,
      enemyLevel,
      enemyBaseDef,
      enemyDef: getEnemyDefense(enemyLevel, enemyBaseDef),
      enemyResist,
      enemyType,
      resistanceReduction,
      resistanceIgnore,
      defIgnore,
      defReduction,
      tuneBreakBoost,
      bonusDmg,
      count,
      levelModifier,
      defenseModifier,
      resistModifier,
      enemyTypeMultiplier,
      talentModifierMultiply,
      specialMultiplier,
      critRate,
      critDamage,
    },
  };
}

export function calcTuneBreakHit(
  levelModifier: number,
  tuneAmp: number,
  defenseModifier: number,
  resistModifier: number,
  bonusDmg: number,
  enemyTypeMultiplier: number,
  tuneBreakBoost: number,
  talentModifierMultiply: number = 0,
  specialMultiplier: number = 0,
): number {
  levelModifier = toNum(levelModifier);
  tuneAmp = toNum(tuneAmp);
  defenseModifier = toNum(defenseModifier);
  resistModifier = toNum(resistModifier);
  bonusDmg = toNum(bonusDmg);
  enemyTypeMultiplier = toNum(enemyTypeMultiplier);
  tuneBreakBoost = toNum(tuneBreakBoost);
  talentModifierMultiply = toNum(talentModifierMultiply);
  specialMultiplier = toNum(specialMultiplier);
  return (
    levelModifier *
    (1 + talentModifierMultiply) *
    (1 + specialMultiplier) *
    tuneAmp *
    defenseModifier *
    resistModifier *
    (1 + bonusDmg) *
    enemyTypeMultiplier *
    (1 + tuneBreakBoost)
  );
}

export function getTuneBreakLevelModifier(charLevel: string): number {
  // remove any + since ascension doesn't affect the data
  const characterLevel = charLevel.replace("+", "");
  const tuneBreakLevelModifiersByLevel: Record<string, number> = {
    "1": 2.215,
    "20": 5.932,
    "40": 29.357,
    "50": 60.934,
    "60": 130.868,
    "70": 249.715,
    "80": 437.085,
    "90": 716.22,
  };
  return tuneBreakLevelModifiersByLevel?.[characterLevel] ?? 716.22;
}

export function getTuneBreakEnemyTypeMultiplier(enemyType: string): number {
  const enemyTypeMultiplier: Record<string, number> = {
    Common: 1,
    Elite: 3,
    Overlord: 14,
    Calamity: 14,
  };
  return enemyTypeMultiplier?.[enemyType] ?? 14;
}
