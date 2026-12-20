/**
 * Display text for app values whose English lives in modules the calculator
 * and workers also load (#784), so it's translated here, where it's shown,
 * and those modules stay free of Vue.
 */
import type { CharacterBuildStatus } from "../../characters/characterBuildStatus";
import type { StatSplitRow } from "../../calculator/statSplit";
import type { DpsReading } from "../../calculator/teamRotation";
import type { StatDeltaPart } from "../../utils/statDeltas";
import { getReadableSubStatLabel } from "../../echoes/stats";
import { contentLanguage } from "../contentLanguage";
import { formatNumber, formatPercent, formatPlain } from "../formatNumber";
import { uiText } from "./index";

/** "Won't build", "Finished"… in the language showing. */
export function buildStatusText(status: CharacterBuildStatus): string {
  return uiText(`character.buildStatus.${status}`);
}

/** The five forte branches, by the keys characters use. */
export const FORTE_BRANCHES = ["basic", "skill", "forte", "liberation", "intro"] as const;
export type ForteBranch = (typeof FORTE_BRANCHES)[number];

/** "Basic Attack", "Resonance Skill"… in the language showing (the game's words). */
export function forteBranchText(branch: ForteBranch): string {
  return uiText(`character.forte.${branch}`);
}

/** The tags on a character's suggested weapons, by their English text in the character data. */
const WEAPON_SUGGESTION_KEYS: Record<string, string> = {
  Signature: "signature",
  Recommended: "recommended",
  Alternate: "alternate",
  Standard: "standard",
  BP: "battlePass",
  "4*": "fourStar",
  "3*": "threeStar",
  "Stat stick": "statStick",
  Event: "event",
  "Last resort": "lastResort",
  "2nd best": "secondBest",
};

/** A suggested weapon's tag in the language showing; a tag the app doesn't know stays as written. */
export function weaponSuggestionText(label: string): string {
  const key = WEAPON_SUGGESTION_KEYS[label];
  return key ? uiText(`weapon.suggestion.${key}`) : label;
}

/** For the tests: every known tag's message key. */
export const WEAPON_SUGGESTION_MESSAGE_KEYS = Object.values(WEAPON_SUGGESTION_KEYS).map((key) => `weapon.suggestion.${key}`);

/**
 * Stat names by their English, which is also the id the stat rows emit and the
 * breakdown reads (`stat-selected`, `resolveStatSelection`): the id stays
 * English and only what's shown is translated.
 */
const STAT_NAME_KEYS: Record<string, string> = {
  HP: "hp",
  ATK: "atk",
  DEF: "def",
  "Crit Rate": "critRate",
  "Crit DMG": "critDmg",
  "Energy Regen": "energyRegen",
  "Basic Attack DMG Bonus": "basicDmgBonus",
  "Heavy Attack DMG Bonus": "heavyDmgBonus",
  "Resonance Skill DMG Bonus": "skillDmgBonus",
  "Resonance Liberation DMG Bonus": "liberationDmgBonus",
  "Glacio DMG Bonus": "glacioDmgBonus",
  "Fusion DMG Bonus": "fusionDmgBonus",
  "Electro DMG Bonus": "electroDmgBonus",
  "Aero DMG Bonus": "aeroDmgBonus",
  "Spectro DMG Bonus": "spectroDmgBonus",
  "Havoc DMG Bonus": "havocDmgBonus",
  "Element DMG Bonus": "elementDmgBonus",
  "Healing Bonus": "healingBonus",
  "Tune Break Boost": "tuneBreakBoost",
  "Echo DMG Bonus": "echoDmgBonus",
};

/** A stat's name in the language showing, from its English ("ATK", "ATK%"); one the app doesn't know stays as written. */
export function statDisplayName(english: string): string {
  const isPercent = english.endsWith("%");
  const key = STAT_NAME_KEYS[isPercent ? english.slice(0, -1) : english];
  return key ? `${uiText(`stats.name.${key}`)}${isPercent ? "%" : ""}` : english;
}

/**
 * A stat bonus node's tooltip: its own English text, or the stat and its value
 * in another language ("攻撃力% +1.8%"), since those texts aren't in the kit files.
 */
export function statBonusTooltip(details: string, statLabel: string, fraction: number): string {
  return contentLanguage() === "en" ? details : `${statDisplayName(statLabel)} +${formatPercent(fraction * 100)}`;
}

/**
 * An echo stat's name by its type ("CritRate", "ATK_FLAT", "ATK" for ATK%), in
 * the language showing; the type stays the id everywhere else.
 */
export function echoStatText(type: string | null | undefined): string {
  if (!type || type === "none") return "";
  const english = getReadableSubStatLabel(type);
  return english ? statDisplayName(english) : type;
}

const ECHO_CLASSES = ["Common", "Elite", "Overlord", "Calamity"];

/** "Calamity", "Overlord"… (an echo's class, which sets its cost) in the language showing. */
export function echoClassText(echoClass: string): string {
  return ECHO_CLASSES.includes(echoClass) ? uiText(`echoes.class.${echoClass}`) : echoClass;
}

/** For the tests: every stat's English name. */
export const STAT_NAMES = Object.keys(STAT_NAME_KEYS);

/** "Core", "Crit", "DMG Bonuses": the Overview's groups (STAT_GROUPS), by their English. */
const STAT_GROUP_KEYS: Record<string, string> = { Core: "core", Crit: "crit", "DMG Bonuses": "dmgBonuses" };

export function statGroupText(english: string): string {
  const key = STAT_GROUP_KEYS[english];
  return key ? uiText(`stats.group.${key}`) : english;
}

/** A stat breakdown row's source: "Team buffs", or "Character base ATK" for HP, ATK and DEF's own base rows. */
export function statSourceText(row: Pick<StatSplitRow, "source" | "isAbsolute">, stat: string): string {
  if (row.isAbsolute && row.source === "base") return uiText("stats.characterBase", { stat: statDisplayName(stat) });
  if (row.isAbsolute && row.source === "weapon") return uiText("stats.weaponStat", { stat: statDisplayName(stat) });
  return uiText(`stats.source.${row.source}`);
}

const ELEMENTS = ["Glacio", "Fusion", "Electro", "Aero", "Spectro", "Havoc"];
const WEAPON_TYPES = ["Broadblades", "Swords", "Pistols", "Gauntlets", "Rectifiers"];

/** An element's name in the language showing (the game's words), Physical included. */
export function elementText(element: string): string {
  return ELEMENTS.includes(element) || element === "Physical" ? uiText(`stats.element.${element}`) : element;
}

/** "Broadblades", "Swords"… in the language showing (the game's words). */
export function weaponTypeText(weaponType: string): string {
  return WEAPON_TYPES.includes(weaponType) ? uiText(`stats.weaponType.${weaponType}`) : weaponType;
}

/** A rotation DPS reading's label: its seconds come from frame data or the typed duration (ADR 0048). */
export function dpsReadingText(reading: Pick<DpsReading, "source" | "seconds">): string {
  return reading.source === "frames"
    ? uiText("results.dpsFromFrames", {
        seconds: formatNumber(reading.seconds, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      })
    : uiText("results.dps", { seconds: formatPlain(reading.seconds) });
}

/** The damage charts' slices, by the bucket names CalculatorDamageChart.vue groups into. */
const CHART_BUCKET_KEYS: Record<string, string> = {
  Basic: "basic",
  Skill: "skill",
  Liberation: "liberation",
  Heavy: "heavy",
  Intro: "intro",
  Outro: "outro",
  Utility: "utility",
  Shield: "shield",
  Healing: "healing",
  Echo: "echo",
  TuneBreak: "tuneBreak",
  "Tune Break": "tuneBreak",
  NegativeStatus: "negativeStatus",
  "Negative Status": "negativeStatus",
  "Normal Attack": "normalAttack",
  "Resonance Skill": "resonanceSkill",
  "Resonance Liberation": "resonanceLiberation",
  "Forte Circuit": "forteCircuit",
};

/** A chart slice's name in the language showing; a bucket the app doesn't know stays as written. */
export function chartBucketText(bucket: string): string {
  const key = CHART_BUCKET_KEYS[bucket];
  return key ? uiText(`results.chart.bucket.${key}`) : bucket;
}

/** Items joined as a plain list: "A, B, C", or "A、B、C" in Japanese and Chinese. */
export function listText(items: string[]): string {
  const lang = contentLanguage();
  return items.join(lang === "ja" || lang === "zh-Hans" || lang === "zh-Hant" ? "、" : ", ");
}

/** A stat change part's name (`StatDeltaPart`, src/utils/statDeltas.ts): "HP%", "Flat", "Stat". */
export function statDeltaPartText(part: Pick<StatDeltaPart, "kind" | "stat" | "label">): string {
  if (part.kind === "percent" && part.stat) return `${statDisplayName(part.stat)}%`;
  if (part.kind === "flat") return uiText("optimizer.delta.flat");
  if (part.kind === "points") return uiText("optimizer.delta.stat");
  return part.label;
}

/** Echo stat types the build card shortens, by message key. */
const SHORT_STAT_KEYS: Record<string, string> = {
  BasicAttackDMGBonus: "basic",
  HeavyAttackDMGBonus: "heavy",
  ResonanceSkillDMGBonus: "skill",
  ResonanceLiberationDMGBonus: "liberation",
  HealingBonus: "healing",
};

/**
 * An echo stat's short name for tight spaces (the build card): "Skill DMG",
 * "Glacio DMG", "ATK%". Stats without a short form use their usual name.
 */
export function shortStatText(type: string): string {
  if (SHORT_STAT_KEYS[type]) return uiText(`buildCard.short.${SHORT_STAT_KEYS[type]}`);
  if (ELEMENTS.includes(type)) return uiText("buildCard.short.element", { element: elementText(type) });
  return echoStatText(type);
}
