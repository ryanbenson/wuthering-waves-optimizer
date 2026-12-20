/**
 * Rotation text in the language showing (#784): attack types and groups on an
 * action, the buffs an action can add, and how an action ends. The English
 * stays in the components and src/calculator/rotationTiming.ts, which the
 * calculator and saved rotations use; this only changes what's shown.
 */
import type { ActionEnd } from "../../calculator/rotationTiming";
import { chartBucketText, echoStatText } from "./labels";
import { uiText } from "./index";

const STATUS = ["GlacioChafe", "FusionBurst", "ElectroFlare", "AeroErosion", "SpectroFrazzle"];

const ATTACK_TYPE_BUCKETS: Record<string, string> = {
  Basic: "Basic",
  Heavy: "Heavy",
  Skill: "Skill",
  Echo: "Echo",
  Liberation: "Liberation",
  Intro: "Intro",
  Outro: "Outro",
  TuneBreak: "Tune Break",
  tuneBreak: "Tune Break",
  Healing: "Healing",
  Shield: "Shield",
  "Negative Status": "Negative Status",
};

/** An attack's type ("Heavy", "Tune Break") as the damage chart names it; one it doesn't know stays as written. */
export function attackTypeText(type: string): string {
  const bucket = ATTACK_TYPE_BUCKETS[type];
  return bucket ? chartBucketText(bucket) : type;
}

/** An attack's sub-type: "Coordinated", or a status effect by the game's name for it. */
export function attackSubTypeText(subType: string): string {
  if (STATUS.includes(subType)) return uiText(`customBuffs.status.${subType}`);
  if (subType === "Coordinated") return uiText("rotations.subType.Coordinated");
  return subType;
}

/** Each skill type's group name in English, as its message has it. */
const GROUPS: Record<string, string[]> = {
  basic: ["Basic"],
  skill: ["Skill"],
  forteCircuit: ["Forte Circuit"],
  liberation: ["Liberation"],
  intro: ["Intro"],
  outro: ["Outro"],
  tuneBreak: ["Tune Break", "TuneBreak"],
  echoSetAttacks: ["Echo Set Attacks"],
  utilityAttacks: ["Utility Attacks"],
  echoAttacks: ["Echo Attacks"],
  negativeStatus: ["Negative Status"],
};

/**
 * A group of attacks ("Forte Circuit", "Echo Attacks") by its skill type. Only
 * when the English is the group's own name: a shorter label ("Echo Set") keeps
 * its English rather than come out longer in other languages.
 */
export function attackGroupText(skillType: string, english: string): string {
  return GROUPS[skillType]?.includes(english) ? uiText(`rotations.group.${skillType}`) : english;
}

const ADVANCED_CATEGORIES = ["buffs", "weaponPassives", "echoSetPassives", "mainEchoBuff", "resonanceChains"];

/** Where an action's buffs come from ("Self Buffs", "Weapon"); team buffs use the Team Buffs title. */
export function buffCategoryText(category: string, english: string): string {
  if (category === "teamBuffs") return uiText("teamBuffs.title");
  return ADVANCED_CATEGORIES.includes(category) ? uiText(`rotations.category.${category}`) : english;
}

const BUFF_TEXT: Record<string, () => string> = {
  DMGDeepen: () => uiText("teamBuffs.modifier.amplify"),
  ResistShred: () => uiText("customBuffs.field.resistReduction"),
  ResistIgnore: () => uiText("customBuffs.field.resistIgnore"),
  DefIgnore: () => uiText("teamBuffs.modifier.defIgnore"),
  DefReduction: () => uiText("teamBuffs.modifier.defReduction"),
  talentModifierMultiply: () => uiText("rotations.buff.dmgMultiplier"),
  talentModifierAdd: () => uiText("rotations.buff.dmgMultiplierAdd"),
  SpecialMultiplier: () => uiText("customBuffs.field.specialMultiplier"),
  TotalDamage: () => uiText("customBuffs.field.totalDamage"),
  TotalDamageEndgame: () => uiText("customBuffs.field.totalEndgame"),
};

/** A buff an action can add ("Crit Rate", "Glacio Chafe DMG Amplify") by its key; one it doesn't know keeps its English. */
export function actionBuffText(key: string, english: string): string {
  if (BUFF_TEXT[key]) return BUFF_TEXT[key]();
  const status = key.startsWith("DMGDeepen:") ? key.slice("DMGDeepen:".length) : null;
  if (status && STATUS.includes(status)) {
    return uiText("customBuffs.field.statusDmgAmplify", { status: uiText(`customBuffs.status.${status}`) });
  }
  return echoStatText(key) || english;
}

/** How an action ends ("Plays out", "Dash cancel"). */
export function actionEndText(type: ActionEnd["type"]): string {
  return uiText(`rotations.end.type.${type}`);
}

const QUICK_ADD_GROUPS: Record<string, string> = {
  basic: "basic",
  skill: "skill",
  fortecircuit: "forteCircuit",
  liberation: "liberation",
  intro: "intro",
  outro: "outro",
  tunebreak: "tuneBreak",
};

/** A quick-add suggestion group ("Forte Circuit") by its action type; "Other" when it has none. */
export function actionGroupText(group: string | undefined): string {
  if (!group) return uiText("rotations.group.other");
  const key = QUICK_ADD_GROUPS[group.toLowerCase()];
  return key ? uiText(`rotations.group.${key}`) : group;
}

/** A kind of action the rotation charts color by ("Basic & Heavy"). */
export function actionKindText(kind: string): string {
  return uiText(`rotations.kind.${kind}`);
}

/** An enemy stack a rotation action can override ("Havoc Bane Stacks"). */
export function enemyStackText(key: string, english: string): string {
  return key === "strainStacks" || key === "havocBaneStacks" ? uiText(`rotations.enemyStack.${key}`) : english;
}
