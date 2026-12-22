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
/**
 * Coerces to a finite number, defaulting to 0 otherwise (including numeric
 * *strings* that survived upstream from form inputs, persisted save data,
 * or buff definitions without being converted). This is the last common
 * gate before any arithmetic in this file: "+" silently does string
 * concatenation instead of addition when either operand is a string (e.g.
 * `1 + "0.3"` becomes `"10.3"`, not `1.3`), so every numeric input is
 * normalized here rather than trusting each of the many upstream callers
 * (across attacks.ts, stats.ts, buffs/, characters/) to have done it
 * correctly — a new caller can never reintroduce this bug class.
 */
function toNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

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

interface InstanceDamage {
  [instanceDamage: string]: number;
}

interface InstanceDamageEntry {
  percentage: string;
  damage: number;
  count: number;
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
) {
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

    // Store the original percentage for grouping
    let percentageString = (originalTalent * 100).toFixed(2).toString() + "%";

    // Add to instance damage entries for detailed breakdown
    instanceDamageEntries.push({
      percentage: percentageString,
      damage: damage,
      count: 1,
    });

    // Keep the old instanceDamage structure for backward compatibility
    // But now we'll handle grouping properly in buildDetailedCalculationString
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
  // Build the detailed damage calculation string
  let detailedCalculation = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate,
    critDamage,
    null,
    count,
  );
  let detailedCalculationCrit = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate,
    critDamage,
    "crit",
    count,
  );
  let detailedCalculationAvg = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate,
    critDamage,
    "average",
    count,
  );

  let totalCritDmg = calcCritDamage(finalDamage, critDamage);
  let totalAvgDmg = calcAvgDamage(finalDamage, critRate, critDamage);
  const totalDamageContext = {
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
  };

  // Return detailed damage information
  return {
    instanceDamage,
    instanceDamageEntries,
    totalDamage: finalDamage,
    critDamage: totalCritDmg,
    avgDamage: totalAvgDmg,
    detailedCalculation,
    detailedCalculationCrit,
    detailedCalculationAvg,
    totalDamageContext,
  };
}

export function calcFixedDamage(talent: string, count: number = 1): any {
  count = toNum(count, 1);
  const finalDamage = Number(talent) * count;
  const instanceDamage = { talent: Number(talent) };
  let detailedCalculation = buildDetailedCalculationStringFixedDamage(
    talent,
    count,
  );
  return {
    instanceDamage,
    totalDamage: finalDamage,
    critDamage: finalDamage,
    avgDamage: finalDamage,
    detailedCalculation,
    detailedCalculationCrit: detailedCalculation,
    detailedCalculationAvg: detailedCalculation,
    totalDamageContext: {
      type: "attack",
      isFixed: true,
    },
  };
}

function calcCritDamage(damage: number, critDamage: number): number {
  return toNum(damage) * toNum(critDamage);
}

function calcAvgDamage(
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

// Helper function to parse the talent string
function parseTalentString(talent: string) {
  let talents: any[] = [];
  let talentParts = talent.split("+").map((part) => part.trim());

  talentParts.forEach((part: string) => {
    if (part.includes("*")) {
      //@ts-ignore: this is fine, it's just not understanding what's going on
      let [percentage, times] = part.split("*").map((str) => str.trim());
      let percentVal: number = parseFloat(percentage.replace("%", "")) / 100;
      let timesNum: number = parseInt(times);

      for (let i = 0; i < timesNum; i++) {
        talents.push(percentVal);
      }
    } else {
      let percentage = parseFloat(part.replace("%", "")) / 100;
      talents.push(percentage);
    }
  });
  return talents;
}

function buildDetailedCalculationStringFixedDamage(
  talent: string,
  count: number = 1,
): string {
  let countPrefix = "";
  if (count > 1) {
    countPrefix = `${count} x `;
  }
  const calcString = `<strong>${Number(talent)}</strong>`;
  const finalCalcString = `${countPrefix}${calcString}`;
  return finalCalcString;
}

// Helper function to build the detailed calculation string
function buildDetailedCalculationString(
  talent: string,
  instanceDamageEntries: InstanceDamageEntry[],
  critRate: number,
  critDamage: number,
  adjustDamage: string | null = null,
  count: number = 1,
): string {
  let talentParts = talent.split("+").map((part) => part.trim());
  let countPrefix = "";
  if (count > 1) {
    countPrefix = `${count} x `;
  }

  let detailedParts: string[] = [];
  let entryIndex = 0;

  talentParts.forEach((part) => {
    if (part.includes("*")) {
      let [percentage, times] = part.split("*").map((str) => str.trim());
      let percentageValue = parseFloat(percentage.replace("%", ""));
      let timesNum = parseInt(times);

      // Group consecutive entries with the same percentage
      let groupedDamage = 0;
      let groupedCount = 0;

      while (
        entryIndex < instanceDamageEntries.length &&
        groupedCount < timesNum
      ) {
        const entry = instanceDamageEntries[entryIndex];
        let entryPercentageValue = parseFloat(
          entry.percentage.replace("%", ""),
        );

        // Check if this entry matches the current part's percentage (with small tolerance for floating point)
        if (Math.abs(entryPercentageValue - percentageValue) < 0.01) {
          let damage = entry.damage;
          if (adjustDamage === "average") {
            damage = calcAvgDamage(damage, critRate, critDamage);
          }
          if (adjustDamage === "crit") {
            damage = calcCritDamage(damage, critDamage);
          }
          groupedDamage += damage;
          groupedCount++;
          entryIndex++;
        } else {
          break;
        }
      }

      if (groupedCount > 0) {
        const avgDamage = groupedDamage / groupedCount;
        detailedParts.push(
          `<strong>${Math.ceil(avgDamage)}</strong> * ${times}`,
        );
      }
    } else {
      let percentageValue = parseFloat(part.replace("%", ""));

      // Get the next entry
      if (entryIndex < instanceDamageEntries.length) {
        const entry = instanceDamageEntries[entryIndex];
        let entryPercentageValue = parseFloat(
          entry.percentage.replace("%", ""),
        );

        // Check if this entry matches the current part's percentage (with small tolerance for floating point)
        if (Math.abs(entryPercentageValue - percentageValue) < 0.01) {
          let damage = entry.damage;
          if (adjustDamage === "average") {
            damage = calcAvgDamage(damage, critRate, critDamage);
          }
          if (adjustDamage === "crit") {
            damage = calcCritDamage(damage, critDamage);
          }
          detailedParts.push(`<strong>${Math.ceil(damage)}</strong>`);
          entryIndex++;
        }
      }
    }
  });

  const calcString = detailedParts.join(" + ");
  const finalCalcString = `${countPrefix}${calcString}`;
  return finalCalcString;
}

export function calcHeal(
  talent: string,
  finalAtkDefHpVal: number = 0,
  totalSkillDmgBonus: number = 0, // char stat of healing bonus
  specificSkillDmg: number = 0, // any buffs for the skill
  talentModifierAdd: number = 0,
  talentModifierMultiply: number = 0,
  talentModifierSpecialMultiply: number = 0,
  count: number = 1,
): any {
  finalAtkDefHpVal = toNum(finalAtkDefHpVal);
  totalSkillDmgBonus = toNum(totalSkillDmgBonus);
  specificSkillDmg = toNum(specificSkillDmg);
  talentModifierAdd = toNum(talentModifierAdd);
  talentModifierMultiply = toNum(talentModifierMultiply);
  talentModifierSpecialMultiply = toNum(talentModifierSpecialMultiply);
  count = toNum(count, 1);
  // Parse the talent string to get individual percentage values
  let { flatBase, talentVal } = parseHealTalentString(talent);
  const originalFlatBase = flatBase;
  const originalTalentVal = talentVal;
  // add any flat talent modifiers (e.g. Jinshi Incandescence)
  if (talentModifierAdd) {
    talentVal += talentModifierAdd;
  }
  // if we have a talent multiplier, do it first before adding it to the total
  // make sure to add 1 to it (e.g. 100% * (1 + 1.2)
  if (talentModifierMultiply) {
    let updatedTalentAfterMultiply = talentVal * (1 + talentModifierMultiply);
    talentVal = updatedTalentAfterMultiply;
    let updatedFlatbase = flatBase * (1 + talentModifierMultiply);
    flatBase = updatedFlatbase;
  }
  // if we have a special talent multiplier, do it first before adding it to the total
  // make sure to add 1 to it (e.g. 100% * (1 + 1.2)
  if (talentModifierSpecialMultiply) {
    let updatedTalentAfterMultiply =
      talentVal * (1 + talentModifierSpecialMultiply);
    talentVal = updatedTalentAfterMultiply;
    let updatedFlatbase = flatBase * (1 + talentModifierSpecialMultiply);
    flatBase = updatedFlatbase;
  }

  const totalHealBonus = totalSkillDmgBonus + specificSkillDmg;
  // Apply defense shred and any other multipliers
  let healAmount = calcHitHeal(
    talentVal,
    flatBase,
    finalAtkDefHpVal,
    totalHealBonus,
  );

  // multiply the heal by the number of count, usually 1
  const finalHealAmount = count * healAmount;

  // make the detailed calc for the tooltip
  let countPrefix = "";
  if (count > 1) {
    countPrefix = `${count} x `;
  }
  let detailedCalculation = `${countPrefix}<strong>${Math.ceil(
    healAmount,
  )}</strong>`;

  // Return detailed damage information
  return {
    healAmount: finalHealAmount,
    detailedCalculation,
    totalDamageContext: {
      talentVal,
      flatBase,
      originalFlatBase,
      originalTalentVal,
      finalAtkDefHpVal,
      talentModifierMultiply,
      talentModifierSpecialMultiply,
      talentModifierAdd,
      totalHealBonus,
      type: "healing",
    },
  };
}

function calcHitHeal(
  talent: number, // percent value of healing against hp/def/atk
  flatBase: number = 0, // flat healing amount
  finalAtkDefHpVal: number = 0,
  totalHealBonus: number = 0, // total healing bonus
): number {
  talent = toNum(talent);
  flatBase = toNum(flatBase);
  finalAtkDefHpVal = toNum(finalAtkDefHpVal);
  totalHealBonus = toNum(totalHealBonus);
  return (talent * finalAtkDefHpVal + flatBase) * (1 + totalHealBonus);
}

function parseHealTalentString(talent: string): any {
  let flatBase;
  let talentVal;
  // all heal talents are either: 100 + 20.00% or just 20%
  const hasFlatBase = talent.includes("+");
  if (hasFlatBase) {
    const [flatBaseString, talentPercentString] = talent.split("+");
    flatBase = Number(flatBaseString.trim());
    talentVal = parseFloat(talentPercentString.replace("%", "")) / 100;
  } else {
    talentVal = parseFloat(talent.replace("%", "")) / 100;
  }
  return {
    flatBase,
    talentVal,
  };
}

export function calcShield(
  talent: string,
  finalAtkDefHpVal: number = 0,
  totalSkillDmgBonus: number = 0, // char stat of healing bonus
  specificSkillDmg: number = 0, // any buffs for the skill
  talentModifierAdd: number = 0,
  talentModifierMultiply: number = 0,
  count: number = 1,
): any {
  finalAtkDefHpVal = toNum(finalAtkDefHpVal);
  totalSkillDmgBonus = toNum(totalSkillDmgBonus);
  specificSkillDmg = toNum(specificSkillDmg);
  talentModifierAdd = toNum(talentModifierAdd);
  talentModifierMultiply = toNum(talentModifierMultiply);
  count = toNum(count, 1);
  // Parse the talent string to get individual percentage values
  let { flatBase, talentVal } = parseShieldTalentString(talent);
  const originalFlatBase = flatBase;
  const originalTalentVal = talentVal;
  // add any flat talent modifiers (e.g. Jinshi Incandescence)
  if (talentModifierAdd) {
    talentVal += talentModifierAdd;
  }
  // if we have a talent multiplier, do it first before adding it to the total
  // make sure to add 1 to it (e.g. 100% * (1 + 1.2)
  if (talentModifierMultiply) {
    let updatedTalentAfterMultiply = talentVal * (1 + talentModifierMultiply);
    talentVal = updatedTalentAfterMultiply;
  }

  const totalShieldBonus = totalSkillDmgBonus + specificSkillDmg;
  // Apply defense shred and any other multipliers
  let shieldAmount = calcHitShield(
    talentVal,
    flatBase,
    finalAtkDefHpVal,
    totalShieldBonus,
  );

  // multiply the heal by the number of count, usually 1
  const finalShieldAmount = count * shieldAmount;

  // make the detailed calc for the tooltip
  let countPrefix = "";
  if (count > 1) {
    countPrefix = `${count} x `;
  }
  let detailedCalculation = `${countPrefix}<strong>${Math.ceil(
    shieldAmount,
  )}</strong>`;
  // Return detailed damage information
  return {
    shieldAmount: finalShieldAmount,
    detailedCalculation,
    totalDamageContext: {
      talentVal,
      flatBase,
      originalFlatBase,
      originalTalentVal,
      finalAtkDefHpVal,
      totalShieldBonus,
      talentModifierAdd,
      talentModifierMultiply,
      type: "shield",
    },
  };
}

function calcHitShield(
  talent: number, // percent value of healing against hp/def/atk
  flatBase: number = 0, // flat healing amount
  finalAtkDefHpVal: number = 0,
  totalShieldBonus: number = 0, // total healing bonus
): number {
  talent = toNum(talent);
  flatBase = toNum(flatBase);
  finalAtkDefHpVal = toNum(finalAtkDefHpVal);
  totalShieldBonus = toNum(totalShieldBonus);
  return (talent * finalAtkDefHpVal + flatBase) * (1 + totalShieldBonus);
}

function parseShieldTalentString(talent: string): any {
  let flatBase;
  let talentVal;
  // all shield talents are either: 100 + 20.00% or just 20%
  const hasFlatBase = talent.includes("+");
  if (hasFlatBase) {
    const [flatBaseString, talentPercentString] = talent.split("+");
    flatBase = Number(flatBaseString.trim());
    talentVal = parseFloat(talentPercentString.replace("%", "")) / 100;
  } else {
    talentVal = parseFloat(talent.replace("%", "")) / 100;
  }
  return {
    flatBase,
    talentVal,
  };
}

/** Shared formula: levelConstant × (MV ÷ 10000) × DEF × RES × (1 + amp), same as Fusion Burst. DEF ignore does not apply to this damage type in-game. */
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
): any {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defReduction = toNum(defReduction);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalDeepenEffect = toNum(totalDeepenEffect);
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
    (1 + totalDeepenEffect);
  const finalDamage = baseDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);
  const breakdownCountStr = count > 1 ? `${count} x ` : "";
  const detailedCalculation = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  const detailedCalculationCrit = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  const detailedCalculationAverage = `${breakdownCountStr}${Math.ceil(baseDamage)}`;

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    detailedCalculation,
    detailedCalculationCrit,
    detailedCalculationAvg: detailedCalculationAverage,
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

export function getSpectroFrazzleModifierByLevelByStacks(
  charLevel: string,
  stacks: number,
): number | null {
  // remove any + since ascension doesn't affect the data
  const characterLevel = charLevel.replace("+", "");
  const levelScalingFactors: Record<string, Record<number, number>> = {
    // TODO: Add the reset of the levels
    "60": {
      10: 10.43,
      9: 10.46,
      8: 10.49,
      7: 10.54,
      6: 10.6,
      5: 10.68,
      4: 10.8,
      3: 11.0,
      2: 11.41,
      1: 12.63,
    },
    "70": {
      10: 26.81,
      9: 26.86,
      8: 26.95,
      7: 27.06,
      6: 27.22,
      5: 27.43,
      4: 27.7,
      3: 28.21,
      2: 29.25,
      1: 32.35,
    },
    "80": {
      10: 52.04,
      9: 52.17,
      8: 52.33,
      7: 52.54,
      6: 52.82,
      5: 53.21,
      4: 53.8,
      3: 54.78,
      2: 56.74,
      1: 62.63,
    },
    "90": {
      10: 91.67,
      9: 91.91,
      8: 92.17,
      7: 92.58,
      6: 93.05,
      5: 93.75,
      4: 94.81,
      3: 96.49,
      2: 99.96,
      1: 110.38,
    },
  };
  const modifier = levelScalingFactors?.[characterLevel]?.[stacks] ?? null;
  if (!modifier) {
    return null;
  }
  return modifier / 100;
}

export function getAeroErosionModifierByLevelByStacks(
  charLevel: string,
  stacks: number,
): number | null {
  // remove any + since ascension doesn't affect the data
  const characterLevel = charLevel.replace("+", "");
  const levelScalingFactors: Record<string, Record<number, number>> = {
    "1": {
      6: 0.0103,
      5: 0.00987,
      4: 0.0093,
      3: 0.00823,
      2: 0.00625,
      1: 0.00509,
    },
    "20": {
      6: 0.0225,
      5: 0.0218,
      4: 0.02022,
      3: 0.0182,
      2: 0.0135,
      1: 0.0109,
    },
    "40": {
      6: 0.07971,
      5: 0.07653,
      4: 0.07175,
      3: 0.0635,
      2: 0.0477,
      1: 0.0382,
    },
    "50": {
      6: 0.21475,
      5: 0.2061,
      4: 0.19318,
      3: 0.1718,
      2: 0.1288,
      1: 0.10355,
    },
    "60": {
      6: 0.3562,
      5: 0.3422,
      4: 0.3207,
      3: 0.2855,
      2: 0.214,
      1: 0.171,
    },
    "70": {
      6: 0.9422,
      5: 0.90454,
      4: 0.8479,
      3: 0.7537,
      2: 0.5651,
      1: 0.4531,
    },
    "80": {
      9: 2.005,
      8: 1.97375,
      7: 1.93345,
      6: 1.8799,
      5: 1.8045,
      4: 1.691875,
      3: 1.5038,
      2: 1.1279,
      1: 0.903,
    },
    "90": {
      6: 3.4444,
      5: 3.30675,
      4: 3.1,
      3: 2.7556,
      2: 2.06695,
      1: 1.6535,
    },
  };
  const modifier = levelScalingFactors?.[characterLevel]?.[stacks] ?? null;
  if (!modifier) {
    return null;
  }
  return modifier;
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
): any {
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
): any {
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
  );
}

/**
 * Calculate the damage for MidnightVeilDMG
 * It's a special utility attack that only does 5 damage
 */
export function calcMidnightVeilDMG() {
  return {
    instanceDamage: 100,
    totalDamage: 100,
    critDamage: 100,
    avgDamage: 100,
    detailedCalculation: "<strong>5</strong> * 20",
    detailedCalculationCrit: "<strong>5</strong> * 20",
    detailedCalculationAvg: "<strong>5</strong> * 20",
  };
}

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
): any {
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

    // Store the original percentage for grouping
    let percentageString = (talent * 100).toFixed(2).toString() + "%";

    // Add to instance damage entries for detailed breakdown
    instanceDamageEntries.push({
      percentage: percentageString,
      damage: damage,
      count: 1,
    });

    // Keep the old instanceDamage structure for backward compatibility
    // But now we'll handle grouping properly in buildDetailedCalculationString
    if (!instanceDamage[percentageString]) {
      instanceDamage[percentageString] = damage;
    }
  });
  const finalDamage = totalDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);
  let detailedCalculation = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate, // don't pass in Crit
    critDamage, // don't pass in Crit
    null,
    count,
  );
  let detailedCalculationCrit = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate, // don't pass in Crit
    critDamage, // don't pass in Crit
    "crit",
    count,
  );
  let detailedCalculationAverage = buildDetailedCalculationString(
    talent,
    instanceDamageEntries,
    critRate, // don't pass in Crit
    critDamage, // don't pass in Crit
    "average",
    count,
  );

  // const detailedCalculation = instanceDamage;
  return {
    instanceDamage,
    instanceDamageEntries,
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    detailedCalculation,
    detailedCalculationCrit: detailedCalculationCrit,
    detailedCalculationAvg: detailedCalculationAverage,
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
): any {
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
): any {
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
): any {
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
  const breakdownCountStr = count > 1 ? `${count} x ` : "";
  const detailedCalculation = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  const detailedCalculationCrit = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  const detailedCalculationAverage = `${breakdownCountStr}${Math.ceil(baseDamage)}`;

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    detailedCalculation,
    detailedCalculationCrit,
    detailedCalculationAvg: detailedCalculationAverage,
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
): any {
  enemyLevel = toNum(enemyLevel);
  enemyResist = toNum(enemyResist);
  resistanceReduction = toNum(resistanceReduction);
  defReduction = toNum(defReduction);
  talentModifierMultiply = toNum(talentModifierMultiply);
  totalDeepenEffect = toNum(totalDeepenEffect);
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
    (1 + totalDeepenEffect);
  const finalDamage = baseDamage * count;
  const finalDamageCrit = calcCritDamage(finalDamage, critDamage);
  const finalDamageAverage = calcAvgDamage(finalDamage, critRate, critDamage);
  const breakdownCountStr = count > 1 ? `${count} x ` : '';
  let detailedCalculation = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  let detailedCalculationCrit = `${breakdownCountStr}${Math.ceil(baseDamage)}`;
  let detailedCalculationAverage = `${breakdownCountStr}${Math.ceil(baseDamage)}`;

  return {
    totalDamage: finalDamage,
    critDamage: finalDamageCrit,
    avgDamage: finalDamageAverage,
    detailedCalculation,
    detailedCalculationCrit: detailedCalculationCrit,
    detailedCalculationAvg: detailedCalculationAverage,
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

export function getNegativeStatusLevelConstant(charLevel: number): number {
  const levelConstantMap: Record<string, number> = {
    "1": 11,
    "20": 24,
    "40": 85,
    "50": 229,
    "60": 380,
    "70": 1005,
    "80": 2005,
    "90": 3674,
    "100": 4082,
  };
  return levelConstantMap?.[charLevel] ?? levelConstantMap["90"];
}

export function getFusionBurstMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 8400,
    "2": 15229,
    "3": 22058,
    "4": 28888,
    "5": 35717,
    "6": 42546,
    "7": 49375,
    "8": 56204,
    "9": 63034,
    "10": 69863,
    "11": 93150,
    "12": 116438,
    "13": 139726,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/**
 * 1#2450 | 2#4442 | 3#6434 | 4#8426 | 5#10417 | 6#12409 | 7#14401 | 8#16393 | 9#18385 | 10#20377 | 11#27169 | 12#33961 | 13#40753
 */
export function getGlacioChafeMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 2450,
    "2": 4442,
    "3": 6434,
    "4": 8426,
    "5": 10417,
    "6": 12409,
    "7": 14401,
    "8": 16393,
    "9": 18385,
    "10": 20377,
    "11": 27169,
    "12": 33961,
    "13": 40753,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/** "1#3000 | 2#5439 | 3#7878 | 4#10317 | 5#12756 | 6#15195 | 7#17634 | 8#20073 | 9#22512 | 10#24951 | 11#33268 | 12#41585 | 13#49902" */
export function getSpectroFrazzleMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 3000,
    "2": 5439,
    "3": 7878,
    "4": 10317,
    "5": 12756,
    "6": 15195,
    "7": 17634,
    "8": 20073,
    "9": 22512,
    "10": 24951,
    "11": 33268,
    "12": 41585,
    "13": 49902,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/** "1#4500 | 2#11250 | 3#22500 | 4#33750 | 5#45000 | 6#56250 | 7#67500 | 8#78750 | 9#90000 | 10#101250 | 11#112500 | 12#123750". */
export function getAeroErosionMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 4500,
    "2": 11250,
    "3": 22500,
    "4": 33750,
    "5": 45000,
    "6": 56250,
    "7": 67500,
    "8": 78750,
    "9": 90000,
    "10": 101250,
    "11": 112500,
    "12": 123750,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["12"];
}

export function getElectroFlareMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 5000,
    "2": 9065,
    "3": 13130,
    "4": 17195, 
    "5": 21260,
    "6": 25325,
    "7": 29390,
    "8": 33455,
    "9": 37520,
    "10": 41585,
    "11": 55447,
    "12": 69308,
    "13": 83170,
    "14": 97032,
    "15": 110894,
    "16": 124756,
  }
  return motionValueByStacksMap?.[stacks] ?? 0;
}