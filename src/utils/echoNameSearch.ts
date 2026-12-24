import { echoDisplayName, echoMatches } from "../i18n/displayNames";
import { mainEchoesData } from "../echoes/index.ts";
import { otherSkinKey } from "../echoes/phantomSkins";

/**
 * Whether an inventory echo matches a free-text name search, the same
 * case-insensitive substring match the weapon and character browsers use.
 * A blank search matches everything; an echo with no type set matches
 * nothing once there is a search.
 */
export function echoMatchesNameSearch(
  echoKey: string | null | undefined,
  search: string,
): boolean {
  const needle = search.trim().toLowerCase();
  if (!needle) return true;
  if (!echoKey) return false;
  // The shown name or the English one (#783).
  return echoMatches({ key: echoKey, name: mainEchoesData[echoKey]?.name ?? echoKey }, search);
}

/** Picker search: pickers list an echo once, but "Phantom" still finds the ones with that skin. */
export function echoOrSkinMatches(echoKey: string, search: string): boolean {
  return echoMatchesNameSearch(echoKey, search) || echoMatchesNameSearch(otherSkinKey(echoKey), search);
}

/** Everything a select's search should find an echo by: its English name and its other skin's names. */
export function echoSearchText(echoKey: string, english: string): string {
  const other = otherSkinKey(echoKey);
  const otherName = other ? mainEchoesData[other].name : null;
  return otherName ? `${english} ${otherName} ${echoDisplayName(other, otherName)}` : english;
}
