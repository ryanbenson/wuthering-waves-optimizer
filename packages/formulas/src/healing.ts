// Healing and shields.
import { toNum } from "./internal.js";
import type { HealResult, ShieldResult } from "./types.js";

export function calcHeal(
  talent: string,
  finalAtkDefHpVal: number = 0,
  totalSkillDmgBonus: number = 0, // char stat of healing bonus
  specificSkillDmg: number = 0, // any buffs for the skill
  talentModifierAdd: number = 0,
  talentModifierMultiply: number = 0,
  talentModifierSpecialMultiply: number = 0,
  count: number = 1,
): HealResult {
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

  // Return detailed damage information
  return {
    healAmount: finalHealAmount,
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
      amountPerCast: healAmount,
      count,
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
): ShieldResult {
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
  // Return detailed damage information
  return {
    shieldAmount: finalShieldAmount,
    totalDamageContext: {
      talentVal,
      flatBase,
      originalFlatBase,
      originalTalentVal,
      finalAtkDefHpVal,
      totalShieldBonus,
      talentModifierAdd,
      talentModifierMultiply,
      amountPerCast: shieldAmount,
      count,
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
