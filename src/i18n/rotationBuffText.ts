/**
 * Localized title and description for each entry in a rotation action's
 * Buffs panel and active-buff chips (#826), matching the Character, Weapon,
 * Echoes and Team Buffs screens.
 *
 * Display only: keys, `data-test` attributes and saved rotation overrides
 * stay on their English ids, and the calculator and workers never import this.
 */
import { isStatBonusBuff } from "../characters/statBonusBuffs";
import { getEchoData, getMainEchoBuffs } from "../echoes";
import { getReadableSubStatLabel } from "../echoes/stats";
import { escapeHtml } from "../utils/escapeHtml";
import { contentLanguage } from "./contentLanguage";
import { characterDisplayName, echoDisplayName, setDisplayName } from "./displayNames";
import { kitBuff, kitChain } from "./kitText";
import { mainEchoBuffText, setPassiveText, weaponInfoText, weaponPassiveText } from "./passiveText";
import { teamBuffText, teamBuffWeaponKey, type TeamBuffSource } from "./teamBuffText";
import { uiText } from "./ui";
import { statBonusTooltip, statDisplayName } from "./ui/labels";

export interface RotationBuffDisplayText {
  title: string;
  details: string;
}

export interface RotationBuffLike {
  key: string;
  name?: string;
  details?: string;
  modifiers?: Array<{ modifier?: string; modifierValue?: unknown }>;
  weaponKey?: string | null;
  setKey?: string | null;
  imageUrl?: string | null;
  textSource?:
    | { kind: "character"; characterKey?: string | null }
    | { kind: "echo" }
    | { kind: "weapon"; weaponKey?: string | null };
}

/** A character self-buff (inherent skill, kit buff, or Stat Bonus node). */
export function rotationSelfBuffText(
  characterKey: string | null | undefined,
  def: RotationBuffLike,
): RotationBuffDisplayText {
  const englishName = def.name ?? def.key;
  const englishDetails = def.details ?? "";

  if (isStatBonusBuff(def.key)) {
    if (contentLanguage() === "en") {
      return { title: englishName, details: englishDetails };
    }
    const modifier = def.modifiers?.[0];
    const statType = modifier?.modifier ?? "";
    const statLabel = statType ? (getReadableSubStatLabel(statType) ?? statType) : "";
    const title = statLabel ? `${uiText("character.statBonuses")}: ${statDisplayName(statLabel)}+` : englishName;
    const details =
      statLabel && typeof modifier?.modifierValue === "number"
        ? escapeHtml(statBonusTooltip(englishDetails, statLabel, modifier.modifierValue))
        : englishDetails;
    return { title, details };
  }

  const shown = kitBuff(characterKey, { key: def.key, name: def.name ?? "", details: englishDetails });
  const title =
    shown.name !== (def.name ?? "")
      ? shown.name
      : (def.name ? characterDisplayName(def.name) : "") || englishName;
  return { title, details: shown.details };
}

/** A resonance chain (sequence node) buff. */
export function rotationResonanceChainText(
  characterKey: string | null | undefined,
  def: RotationBuffLike,
): RotationBuffDisplayText {
  const englishName = def.name ?? def.key;
  const shown = kitChain(characterKey, {
    key: def.key,
    name: def.name ?? "",
    details: def.details ?? "",
  });
  return { title: shown.name || englishName, details: shown.details };
}

/** A weapon passive toggle (weapon passive name + toggle description). */
export function rotationWeaponPassiveText(def: RotationBuffLike): RotationBuffDisplayText {
  const englishName = def.name ?? def.key;
  const weaponKey = def.weaponKey ?? null;
  const title = weaponInfoText(weaponKey, { passiveName: def.name }).passiveName ?? englishName;
  const details = weaponPassiveText(weaponKey, def.key, def.details ?? "").details;
  return { title, details };
}

/** An echo set effect toggle (set name + toggle description). */
export function rotationEchoSetPassiveText(def: RotationBuffLike): RotationBuffDisplayText {
  const title = def.name ? setDisplayName(def.setKey, def.name) : def.key;
  const details = setPassiveText(def.key, def.details ?? "").details;
  return { title, details };
}

/** A main echo buff (echo name + main echo skill/buff description). */
export function rotationMainEchoText(
  def: { key?: string; name?: string; details?: string; [k: string]: unknown },
  fallbackTitle: string,
): RotationBuffDisplayText {
  const echoKey = def.key ?? null;
  const title = def.name ? echoDisplayName(echoKey, def.name) : fallbackTitle;
  const englishDetails = def.details ?? "";
  const primaryBuff = getMainEchoBuffs(def as Parameters<typeof getMainEchoBuffs>[0])[0];
  const echoEnglish = (echoKey ? getEchoData(echoKey)?.details : null) ?? englishDetails;
  const details = mainEchoBuffText(echoKey, primaryBuff?.key ?? echoKey ?? "", englishDetails, echoEnglish).details;
  return { title, details };
}

/** A team buff (teammate, echo/set, or weapon). */
export function rotationTeamBuffText(def: RotationBuffLike): RotationBuffDisplayText {
  const englishName = def.name ?? def.key;
  const englishDetails = def.details ?? "";
  if (!def.textSource) {
    return { title: englishName, details: englishDetails };
  }
  const source: TeamBuffSource =
    def.textSource.kind === "character"
      ? { kind: "character", characterKey: def.textSource.characterKey }
      : def.textSource.kind === "weapon"
        ? { kind: "weapon", weaponKey: def.textSource.weaponKey ?? teamBuffWeaponKey(def.imageUrl) }
        : { kind: "echo" };

  const shown = teamBuffText(source, {
    key: def.key,
    name: def.name ?? "",
    details: englishDetails,
  });
  const title =
    shown.name !== (def.name ?? "")
      ? shown.name
      : (def.name ? characterDisplayName(def.name) : "") || englishName;
  return { title, details: shown.details };
}
