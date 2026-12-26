// What every formula shares: enemy DEF and RES, DMG bonuses, talent values, average and crit.
import { toNum } from "./internal.js";

export function getTalentValue(talentStringWithPercent: string): number {
  // Remove the '%' sign and convert the percentage part to a decimal
  const talentValue = parseFloat(talentStringWithPercent) / 100;
  return talentValue;
}

export function getDefenseModifier(
  charLevelSpec: string,
  enemyLevel: number,
  defIgnore: number,
  defReduction: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
): number {
  enemyLevel = toNum(enemyLevel);
  defIgnore = toNum(defIgnore);
  defReduction = toNum(defReduction);
  const charLevel = Number.parseInt(
    charLevelSpec.slice(-1) == "+" ? charLevelSpec.slice(0, -1) : charLevelSpec,
  );
  const enemyDef = getEnemyDefense(enemyLevel, enemyBaseDef);
  return (
    (800 + 8 * charLevel) /
    (800 + 8 * charLevel + enemyDef * (1 - defIgnore) * (1 - defReduction))
  );
}

/** Base DEF of almost every enemy (Defense Level 2 in game). */
export const DEFAULT_ENEMY_BASE_DEF = 800;

/**
 * Enemy DEF at a level: the enemy's base DEF grows by 1% of itself per level
 * and is rounded down, as in the game's own growth table (levels 1-120). For
 * the default base of 800 this is exactly `8 * level + 792`.
 */
export function getEnemyDefense(
  enemyLevel: number,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
): number {
  const defRatio = 10000 + 100 * (toNum(enemyLevel) - 1);
  return Math.floor(
    (toNum(enemyBaseDef, DEFAULT_ENEMY_BASE_DEF) * defRatio) / 10000,
  );
}

export function getBonusDamageValue(
  bonusTotalSkillDmg: number = 0,
  bonusSpecificSkillDmg: number = 0,
  bonusElementDmg: number = 0,
  totalDeepenEffect: number = 0,
): number {
  bonusTotalSkillDmg = toNum(bonusTotalSkillDmg);
  bonusSpecificSkillDmg = toNum(bonusSpecificSkillDmg);
  bonusElementDmg = toNum(bonusElementDmg);
  totalDeepenEffect = toNum(totalDeepenEffect);
  return (
    (1 + bonusTotalSkillDmg + bonusSpecificSkillDmg + bonusElementDmg) *
    (1 + totalDeepenEffect)
  );
}

// we need to halve the reduction if the resist goes under 0
export function getEnemyResistValue(
  baseResist: number,
  reduction: number,
  ignore: number = 0,
): number {
  baseResist = toNum(baseResist);
  reduction = toNum(reduction);
  ignore = toNum(ignore);
  const totalReduction = reduction + ignore;
  if (totalReduction === 0) {
    return 1 - baseResist;
  }

  if (baseResist <= 0) {
    // If base resist is negative, reduction is halved
    const effectiveResist = baseResist - totalReduction / 2;
    return 1 - effectiveResist;
  } else {
    const reductionExceedsBase = totalReduction - baseResist;
    if (reductionExceedsBase <= 0) {
      // Reduction doesn't fully overcome base resist
      return 1 - (baseResist - totalReduction);
    } else {
      // Resistance dips below 0, the excess is halved
      const remainder = reductionExceedsBase / 2;
      return 1 + remainder;
    }
  }
}

/** The damage of a hit that crits. `critDamage` is the whole multiplier: 2.5 is 250%. */
export function calcCritDamage(damage: number, critDamage: number): number {
  return toNum(damage) * toNum(critDamage);
}

/** The expected damage of a hit at this crit rate, which counts up to 100%. */
export function calcAvgDamage(
  damage: number,
  critRate: number,
  critDamage: number,
): number {
  damage = toNum(damage);
  critRate = toNum(critRate);
  critDamage = toNum(critDamage);
  // don't allow over-crit rate to affect the damage
  if (critRate > 1) {
    critRate = 1;
  }
  return damage * (1 + critRate * (critDamage - 1));
}
