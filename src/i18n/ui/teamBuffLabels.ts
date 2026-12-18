/**
 * Team buff labels in the language showing (#784): the stat a buff adds
 * ("Crit DMG", "Fusion DMG Amplify"), the stat a buff is based on, and its
 * sequence requirement. The English comes from src/buffs/teamBuffs.ts, which
 * the calculator also loads, so it's translated here, where it's shown.
 */
import { getModifierLabel } from "../../buffs/teamBuffs";
import { elementText, STAT_NAMES, statDisplayName } from "./labels";
import { uiText } from "./index";

const ELEMENT_FORMS = /^(Glacio|Fusion|Electro|Aero|Spectro|Havoc)(Erosion|Flare|Burst|Chafe|Frazzle)?$/;

const AMPLIFY_BY_ATTACK: Record<string, string> = {
  Basic: "amplifyBasic",
  Heavy: "amplifyHeavy",
  Skill: "amplifySkill",
  Liberation: "amplifyLiberation",
  Coordinated: "amplifyCoordinated",
  Echo: "amplifyEcho",
};

const PLAIN: Record<string, string> = {
  "CritRate:Echo": "echoCritRate",
  "CritDMG:Echo": "echoCritDmg",
  DEFIgnore: "defIgnore",
  DefReduction: "defReduction",
  DMGBonus: "dmgBonus",
  DMGDeepen: "amplify",
  EchoDMGBonus: "echoSkillDmgBonus",
  AllElementAttributeBonus: "allAttribute",
  specialMultiplier: "vulnerability",
};

const modifierText = (key: string, values?: Record<string, unknown>) => uiText(`teamBuffs.modifier.${key}`, values);

/** A team buff modifier's name ("Crit DMG", "Aero DMG Amplify") by its key; one it doesn't know keeps its English. */
export function modifierLabelText(modifierKey: string): string {
  const english = getModifierLabel(modifierKey);
  if (STAT_NAMES.includes(english)) return statDisplayName(english);
  if (english.endsWith(" (Flat)")) return modifierText("flat", { stat: statDisplayName(english.slice(0, -7)) });
  if (PLAIN[modifierKey]) return modifierText(PLAIN[modifierKey]);
  const [modifier, qualifier = ""] = modifierKey.split(":");
  const element = ELEMENT_FORMS.exec(qualifier)?.[1];
  if (modifier === "DMGDeepen" && element) return modifierText("elementAmplify", { element: elementText(element) });
  if (modifier === "DMGDeepen" && AMPLIFY_BY_ATTACK[qualifier]) return modifierText(AMPLIFY_BY_ATTACK[qualifier]);
  if (modifier === "DEFIgnore" && element) return modifierText("elementDefIgnore", { element: elementText(element) });
  if (modifier === "ResistShred" && element) return modifierText("resShred", { element: elementText(element) });
  if (modifier === "ResistIgnore" && element) return modifierText("resIgnore", { element: elementText(element) });
  return english;
}

const BASED_ON_IDS: Record<string, string> = { CritRate: "Crit Rate", EnergyRegen: "Energy Regen" };

/** The stat a buff's value is based on ("Energy Regen", "HP"), written either way in the buff data. */
export function modifierBasedOnText(basedOn: string): string {
  return statDisplayName(BASED_ON_IDS[basedOn] ?? basedOn);
}

/** "Requires S2" for a teammate's sequence node buff ("Sequence Node 2: …"), otherwise null. */
export function sequenceRequirementText(buffName: string): string | null {
  const match = /^Sequence Node (\d+):/.exec(buffName);
  return match ? uiText("teamBuffs.requiresSequence", { n: match[1] }) : null;
}
