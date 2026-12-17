/**
 * Display names in the chosen language (#783). Components use these; the
 * English helpers in src/characters/ stay as they are for the calculator,
 * workers, exports and the assistant.
 */
import { getCharacterRosterDisplayName } from "../characters/characters";
import { getEchoSetKeyFromBonusLabel } from "../echoes/sets";
import { contentName, matchesContentName } from "./contentLanguage";
import { uiText } from "./ui";

/** A character's name in the chosen language. */
export function characterDisplayName(key: string, english = getCharacterRosterDisplayName(key)): string {
  return contentName("characters", key, english);
}

/** Search for a character list entry by its shown or English name. */
export function characterMatches(character: { key: string; name: string }, query: string): boolean {
  return matchesContentName("characters", character.key, character.name, query);
}

/** A weapon's name in the chosen language (#783 PR 3a), by weapon key. */
export function weaponDisplayName(key: string | null | undefined, english: string): string {
  return key ? contentName("weapons", key, english) : english;
}

/** Search for a weapon by its shown or English name. */
export function weaponMatches(weapon: { key: string; name: string }, query: string): boolean {
  return matchesContentName("weapons", weapon.key, weapon.name, query);
}

/** An echo set's name in the chosen language, by set key (`CelestialLight`). */
export function setDisplayName(key: string | null | undefined, english: string): string {
  return key ? contentName("sets", key, english) : english;
}

/** Search for an echo set by its shown or English name. */
export function setMatches(set: { key: string; name: string }, query: string): boolean {
  return matchesContentName("sets", set.key, set.name, query);
}

/** An enemy's name in the chosen language, by enemy key. */
export function enemyDisplayName(key: string | null | undefined, english: string): string {
  return key ? contentName("enemies", key, english) : english;
}

/** Search for an enemy by its shown or English name. */
export function enemyMatches(enemy: { key: string; name: string }, query: string): boolean {
  return matchesContentName("enemies", enemy.key, enemy.name, query);
}

/**
 * A set bonus label such as "Celestial Light 5 Set" in the chosen language:
 * the set's name and its piece count. These labels are also saved data, so
 * this is for showing only (#784).
 */
export function setBonusDisplayName(label: string): string {
  const match = /^(.+) (\d+) Set$/.exec(label);
  const key = match ? getEchoSetKeyFromBonusLabel(label) : null;
  return match && key ? `${setDisplayName(key, match[1]!)} ${uiText("echoes.sets.pieces", { n: match[2] })}` : label;
}

/** An echo's name in the chosen language (#783 PR 3b), by echo key. */
export function echoDisplayName(key: string | null | undefined, english: string): string {
  return key ? contentName("echoes", key, english) : english;
}

/** Search for an echo by its shown or English name. */
export function echoMatches(echo: { key: string; name: string }, query: string): boolean {
  return matchesContentName("echoes", echo.key, echo.name, query);
}
