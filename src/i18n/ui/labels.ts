/**
 * Display text for app values whose English lives in modules the calculator
 * and workers also load (#784), so it's translated here, where it's shown,
 * and those modules stay free of Vue.
 */
import type { CharacterBuildStatus } from "../../characters/characterBuildStatus";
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
