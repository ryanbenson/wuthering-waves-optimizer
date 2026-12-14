/**
 * Display names in the chosen language (#783). Components use these; the
 * English helpers in src/characters/ stay as they are for the calculator,
 * workers, exports and the assistant.
 */
import { getCharacterRosterDisplayName } from "../characters/characters";
import { contentName, matchesContentName } from "./contentLanguage";

/** A character's name in the chosen language. */
export function characterDisplayName(key: string, english = getCharacterRosterDisplayName(key)): string {
  return contentName("characters", key, english);
}

/** Search for a character list entry by its shown or English name. */
export function characterMatches(character: { key: string; name: string }, query: string): boolean {
  return matchesContentName("characters", character.key, character.name, query);
}
