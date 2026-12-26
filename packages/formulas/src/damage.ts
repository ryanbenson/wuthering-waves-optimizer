// Attacks: hits scaled by a talent, and fixed damage.
import { parseTalentString, toNum } from "./internal.js";
import { DEFAULT_ENEMY_BASE_DEF, calcAvgDamage, calcCritDamage, getBonusDamageValue, getDefenseModifier, getEnemyDefense, getEnemyResistValue } from "./modifiers.js";
import type { InstanceDamage, InstanceDamageEntry, AttackContext, AttackResult, FixedDamageResult } from "./types.js";

/**
  // 707 * (.2678 * (1+0+0)) * (1+.1) * (1+0) * (1+0) * 0.5136986301369864 * (1-.1 + 0) => 97 => same as in-game
  // attack * (talent * (1 + bonusTotalSkillDmg + bonusSpecificSkillDmg)) * (1 + bonusElementDmg) * (1 + totalDeepenEffect) * (1 + specialMultiplier) * (1 + totalDamage) * DEFModifier * (1- EnemyResistance + ResistanceReduction)
 * @param charLevel
 * @param enemyLevel
 * @param enemyResist
 * @param talent
 * @param attack
 * @param defIgnore
 * @param bonusTotalSkillDmg
 * @param bonusSpecificSkillDmg
 * @param bonusElementDmg
 * @param totalDeepenEffect
 * @param resistanceReduction
 * @returns
 */
export function calcHitDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  talent: number,
  attack: number,
  defIgnore: number = 0,
  bonusTotalSkillDmg: number = 0,
  bonusSpecificSkillDmg: number = 0,
  bonusElementDmg: number = 0,
  totalDeepenEffect: number = 0,
  resistanceReduction: number = 0,
  specialMultiplier: number = 0,
  defReduction: number = 0,
  resistanceIgnore: number = 0,
  totalDamage: number = 0,
  totalDamageEndgame: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
  // critRate: number,
  // critDamage: number,
): number {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  talent = toNum(talent);
  attack = toNum(attack);
  defIgnore = toNum(defIgnore);
  bonusTotalSkillDmg = toNum(bonusTotalSkillDmg);
  bonusSpecificSkillDmg = toNum(bonusSpecificSkillDmg);
  bonusElementDmg = toNum(bonusElementDmg);
  totalDeepenEffect = toNum(totalDeepenEffect);
  resistanceReduction = toNum(resistanceReduction);
  specialMultiplier = toNum(specialMultiplier);
  defReduction = toNum(defReduction);
  resistanceIgnore = toNum(resistanceIgnore);
  totalDamage = toNum(totalDamage);
  totalDamageEndgame = toNum(totalDamageEndgame);
  const baseDamageValue = getBonusDamageValue(
    bonusTotalSkillDmg,
    bonusSpecificSkillDmg,
    bonusElementDmg,
    totalDeepenEffect,
  );
  const defModifier = getDefenseModifier(
    charLevel,
    enemyLevel,
    defIgnore,
    defReduction,
    enemyBaseDef,
  );
  const resistValue = getEnemyResistValue(
    enemyResist,
    resistanceReduction,
    resistanceIgnore,
  );
  const baseDamage = getBaseDamage(
    talent,
    attack,
    baseDamageValue,
    defModifier,
    resistValue,
    specialMultiplier,
    totalDamage,
    totalDamageEndgame,
  );
  return baseDamage;
}

export function getBaseDamage(
  talent: number,
  attack: number,
  baseDamageValue: number,
  defModifier: number,
  resistValue: number,
  specialMultiplier: number = 0,
  totalDamage: number = 0,
  totalDamageEndgame: number = 0,
): number {
  talent = toNum(talent);
  attack = toNum(attack);
  baseDamageValue = toNum(baseDamageValue);
  defModifier = toNum(defModifier);
  resistValue = toNum(resistValue);
  specialMultiplier = toNum(specialMultiplier);
  totalDamage = toNum(totalDamage);
  totalDamageEndgame = toNum(totalDamageEndgame);
  return (
    attack *
    talent *
    baseDamageValue *
    (1 + specialMultiplier) *
    (1 + totalDamage) *
    (1 + totalDamageEndgame) *
    defModifier *
    resistValue
  );
}

function getNightfallStacksPerHit(stacks: number): number[] {
  const caps = [5, 5, 10, 20];
  const result = [];

  for (let cap of caps) {
    const value = Math.min(stacks, cap);
    result.push(value);
    stacks -= value;
  }

  return result;
}

export function calcDamage(
  charLevel: string,
  enemyLevel: number,
  enemyResist: number,
  talent: string,
  attack: number,
  defIgnore: number = 0,
  bonusTotalSkillDmg: number = 0,
  bonusSpecificSkillDmg: number = 0,
  bonusElementDmg: number = 0,
  totalDeepenEffect: number = 0,
  resistanceReduction: number = 0,
  critRate: number = 0,
  critDamage: number = 0,
  talentModifierAdd: number = 0,
  talentModifierMultiply: number = 0,
  totalTalentModifierSpecialMultiply: number = 0,
  count: number = 1,
  skillKey: string = "",
  additiveMultiplierStacks: number = 0,
  additiveMultiplierPercent: number = 0,
  specialMultiplier: number = 0,
  defReduction: number = 0,
  resistanceIgnore: number = 0,
  totalDamage: number = 0,
  totalDamageEndgame: number = 0,
  enemyBaseDef: number = DEFAULT_ENEMY_BASE_DEF,
): AttackResult {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  attack = toNum(attack);
  defIgnore = toNum(defIgnore);
  bonusTotalSkillDmg = toNum(bonusTotalSkillDmg);
  bonusSpecificSkillDmg = toNum(bonusSpecificSkillDmg);
  bonusElementDmg = toNum(bonusElementDmg);
  totalDeepenEffect = toNum(totalDeepenEffect);
  resistanceReduction = toNum(resistanceReduction);
  critRate = toNum(critRate);
  critDamage = toNum(critDamage);
  talentModifierAdd = toNum(talentModifierAdd);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalTalentModifierSpecialMultiply = toNum(totalTalentModifierSpecialMultiply);
  count = toNum(count, 1);
  additiveMultiplierStacks = toNum(additiveMultiplierStacks);
  additiveMultiplierPercent = toNum(additiveMultiplierPercent);
  specialMultiplier = toNum(specialMultiplier);
  defReduction = toNum(defReduction);
  resistanceIgnore = toNum(resistanceIgnore);
  totalDamage = toNum(totalDamage);
  totalDamageEndgame = toNum(totalDamageEndgame);
  // Parse the talent string to get individual percentage values
  let talents = parseTalentString(talent);

  // Calculate the base damage for each talent value
  let totalTalentValue = 0;

  // Calculate individual instance damages
  let instanceDamage: InstanceDamage = {};
  let instanceDamageEntries: InstanceDamageEntry[] = [];
  const talentsLen = talents.length;
  let rawTotalTalent = 0;

  talents.forEach((t, index) => {
    // we may modify this, but we need the original values for instanceDamage struct
    let originalTalent = t;
    rawTotalTalent += t;
    // add any flat talent modifiers (e.g. Jinshi Incandescence)
    // only add it to the LAST instance
    // TODO: Change this if this is altered later. Jinhsi only hits once
    // But Zani has multi-hit, and it seems it applies to the last hit only
    // However, this does not apply to HeavySlashNightfallDMG, which is far more complicated
    if (talentModifierAdd) {
      if (
        skillKey !== "HeavySlashNightfallDMG" &&
        skillKey !== "ScarletCodaDMG" &&
        skillKey !== "SawringEradicationDMG" &&
        skillKey !== "ForeclaimingBladeLiberationBaseDMG" &&
        skillKey !== "HeavyAttackSoulRaidDMG" &&
        skillKey !== "HeavyAttackStardomeMeanderDMG"
      ) {
        if (index === talentsLen - 1) {
          t += talentModifierAdd;
        }
      } else if (skillKey === "HeavyAttackSoulRaidDMG") {
        /**
         * Heavy Attack - Soul Raid does 6 hits (8.25%*2+10.61%*3+69.53% at talent
         * level 1, same shape at every level). Fire of Life's talentModifierAdd
         * needs to be split proportionally to each hit's share of the total
         * talent value, matching Aerial Encroaching Yin's own hit shape:
         * 1st and 2nd hit get 7% each, 3rd/4th/5th hit get 9% each, last hit gets 59%
         */
        if (index === 0 || index === 1) {
          t += talentModifierAdd * 0.07;
        } else if (index >= 2 && index <= 4) {
          t += talentModifierAdd * 0.09;
        } else if (index === 5) {
          t += talentModifierAdd * 0.59;
        }
      } else if (skillKey === "HeavyAttackStardomeMeanderDMG") {
        /**
         * Heavy Attack - Stardome Meander does 4 hits (12.09%+12.09%+24.18%+72.54%
         * at talent level 1, same shape at every level). Fire of Life's
         * talentModifierAdd needs to be split proportionally to each hit's share
         * of the total talent value, matching Aerial Scorching Yang's own hit
         * shape: 1st and 2nd hit get 10% each, 3rd hit gets 20%, last hit gets 60%
         */
        if (index === 0 || index === 1) {
          t += talentModifierAdd * 0.1;
        } else if (index === 2) {
          t += talentModifierAdd * 0.2;
        } else if (index === 3) {
          t += talentModifierAdd * 0.6;
        }
      } else if (skillKey === "SawringEradicationDMG") {
        /**
         * Eradication does 2 hits
         * 1st hit gets 20% of the additive bonus
         * 2nd hit gets 80% of the additive bonus
         */
        if (index === 0) {
          t += talentModifierAdd * 0.2; // 20% for first hit
        } else if (index === 1) {
          t += talentModifierAdd * 0.8; // 80% for the second hit
        }
      } else if (skillKey === "ForeclaimingBladeLiberationBaseDMG") {
        /**
         * Foreclaiming: Blade Liberation does 2 hits
         * 1st hit gets 20% of the additive bonus
         * 2nd hit gets 80% of the additive bonus
         */
        if (index === 0) {
          t += talentModifierAdd * 0.2; // 20% for first hit
        } else if (index === 1) {
          t += talentModifierAdd * 0.8; // 80% for the second hit
        }
      } else if (skillKey === "ScarletCodaDMG") {
        /**
         * Scarlet coda does 11 hits. The talentModifierAdd needs to be split according to these rules:
         * 1st and 2nd hit get 5% each of talentModifierAdd
         * The next 8 hits get 1.875% each of talentModifierAdd
         * The last hit gets 75% of talentModifierAdd
         */
        if (index === 0 || index === 1) {
          t += talentModifierAdd * 0.05; // 5% for first two hits
        } else if (index >= 2 && index <= 9) {
          t += talentModifierAdd * 0.01875; // 1.875% for next 8 hits
        } else if (index === 10) {
          t += talentModifierAdd * 0.75; // 75% for the last hit
        }
      } else {
        /**
         * Specific handler for: HeavySlashNightfallDMG
         * It has two major chunks, and 4 major attacks
         * It also has 5 instances of damages that are not direct hits, but "side hits"
         * The additive multiplier has very specific rules. Example: If you have 40 stacks, then it's parsed into:
         * 5+5+15+15. So, assuming talent level 10:
         * Full talent string: 51.7%*2 + 15.91%*2 + 79.53% + 7.96%*2 + 27.84% + 139.17%
         * 51.7 = gets 5 stacks appliedzzs
         * 51.7 = gets 5 stacks applied (this hits twice)
         * 79.53 = gets 10 stacks
         * 139.17 = gets 20 stacks
         * However, you may not have 40 stacks. If you have less, then it starts to subtract at the end
         * so it uses the full quota in each step. Say if you have 30:
         * 51.7 = gets 5 stacks applied
         * 51.7 = gets 5 stacks applied (this hits twice)
         * 79.53 = gets 10 stacks
         * 139.17 = gets 10 stacks
         * But since the talent number changes, we will have to make it index based, assuming max stacks
         * 0 = 5 stacks
         * 1 = 5 stacks
         * 4 = 10 stacks
         * 8 = 20 stacks
         *
         * The stacks is multiplied by a percent, which is based on the talent
         * So it needs to be calculated on-demand
         */
        const nightfallStacksPerHit = getNightfallStacksPerHit(
          additiveMultiplierStacks,
        );
        if (index === 0) {
          const stacks = nightfallStacksPerHit[0] ?? 0;
          const talentModifierAdd = stacks * additiveMultiplierPercent;
          t += talentModifierAdd;
        }
        if (index === 1) {
          const stacks = nightfallStacksPerHit[1] ?? 0;
          const talentModifierAdd = stacks * additiveMultiplierPercent;
          t += talentModifierAdd;
        }
        if (index === 4) {
          const stacks = nightfallStacksPerHit[2] ?? 0;
          const talentModifierAdd = stacks * additiveMultiplierPercent;
          t += talentModifierAdd;
        }
        if (index === 8) {
          const stacks = nightfallStacksPerHit[3] ?? 0;
          const talentModifierAdd = stacks * additiveMultiplierPercent;
          t += talentModifierAdd;
        }
      }
    }
    // if we have a talent multiplier, do it first before adding it to the total
    // make sure to add 1 to it (e.g. 100% * (1 + 1.2)
    if (talentModifierMultiply) {
      let updatedTalentAfterMultiply = t * (1 + talentModifierMultiply);
      t = updatedTalentAfterMultiply;
    }
    // if we have a special multplier, multiply this against the first set of multipliers
    if (totalTalentModifierSpecialMultiply) {
      let updatedTalentAfterSpecialMultiply =
        t * (1 + totalTalentModifierSpecialMultiply);
      t = updatedTalentAfterSpecialMultiply;
    }
    // update total talent value after any talent modifier adjustments
    totalTalentValue += t;

    // Calculate damage for this specific instance
    const damage = calcHitDamage(
      charLevel,
      enemyLevel,
      enemyResist,
      t, // the talent value that's been modified
      attack,
      defIgnore,
      bonusTotalSkillDmg,
      bonusSpecificSkillDmg,
      bonusElementDmg,
      totalDeepenEffect,
      resistanceReduction,
      specialMultiplier,
      defReduction,
      resistanceIgnore,
      totalDamage,
      totalDamageEndgame,
      enemyBaseDef,
    );

    // Store the original percentage
    let percentageString = (originalTalent * 100).toFixed(2).toString() + "%";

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

  // Apply defense shred and any other multipliers
  let finalDamage = calcHitDamage(
    charLevel,
    enemyLevel,
    enemyResist,
    totalTalentValue,
    attack,
    defIgnore,
    bonusTotalSkillDmg,
    bonusSpecificSkillDmg,
    bonusElementDmg,
    totalDeepenEffect,
    resistanceReduction,
    specialMultiplier,
    defReduction,
    resistanceIgnore,
    totalDamage,
    totalDamageEndgame,
    enemyBaseDef,
  );
  // multiply the final damage by the number of hits, usually 1,
  // but can be > 1 in rotations
  finalDamage = finalDamage * count;

  let totalCritDmg = calcCritDamage(finalDamage, critDamage);
  let totalAvgDmg = calcAvgDamage(finalDamage, critRate, critDamage);
  const totalDamageContext: AttackContext = {
    defenseModifier: getDefenseModifier(
      charLevel,
      enemyLevel,
      defIgnore,
      defReduction,
      enemyBaseDef,
    ),
    resistValue: getEnemyResistValue(
      enemyResist,
      resistanceReduction,
      resistanceIgnore,
    ),
    specialMultiplier: specialMultiplier,
    totalDamage,
    totalDamageEndgame,
    // combined Total DMG factor: (1 + totalDamage) * (1 + totalDamageEndgame)
    totalDamageMultiplier: (1 + totalDamage) * (1 + totalDamageEndgame),
    totalDeepenEffect,
    resistanceReduction,
    resistanceIgnore,
    enemyResist,
    bonusTotalSkillDmg,
    bonusSpecificSkillDmg,
    bonusElementDmg,
    totalTalentValue,
    rawTotalTalent,
    totalDmgBonus: bonusTotalSkillDmg + bonusSpecificSkillDmg + bonusElementDmg,
    talentModifierAdd,
    talentModifierMultiply,
    totalTalentModifierSpecialMultiply,
    attack,
    charLevel,
    enemyLevel,
    enemyBaseDef,
    enemyDef: getEnemyDefense(enemyLevel, enemyBaseDef),
    defIgnore,
    critDamage,
    critRate,
    type: "attack",
    isFixed: false,
    defReduction,
    talent,
    count,
  };

  // Return detailed damage information
  return {
    instanceDamage,
    instanceDamageEntries,
    totalDamage: finalDamage,
    critDamage: totalCritDmg,
    avgDamage: totalAvgDmg,
    totalDamageContext,
  };
}

export function calcFixedDamage(talent: string, count: number = 1): FixedDamageResult {
  count = toNum(count, 1);
  const finalDamage = Number(talent) * count;
  const instanceDamage = { talent: Number(talent) };
  return {
    instanceDamage,
    totalDamage: finalDamage,
    critDamage: finalDamage,
    avgDamage: finalDamage,
    totalDamageContext: {
      type: "attack",
      isFixed: true,
      talent,
      count,
    },
  };
}

/**
 * Calculate the damage for MidnightVeilDMG
 * It's a special utility attack that only does 5 damage
 */
export function calcMidnightVeilDMG(): FixedDamageResult {
  return {
    instanceDamage: 100,
    totalDamage: 100,
    critDamage: 100,
    avgDamage: 100,
    totalDamageContext: {
      type: "attack",
      isFixed: true,
      talent: "5*20",
      count: 1,
    },
  };
}
