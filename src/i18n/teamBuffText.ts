/**
 * A team buff's name and text in the chosen language (#783 PR 3e), for the
 * team buff cards (classic and v3). Character buffs come from that
 * character's kit file; echo, set and weapon buffs from their area's file,
 * named after the echo, set or weapon. English is the fallback.
 *
 * Display only: keys never change, and the calculator and workers never
 * import this.
 */
import { echoDisplayName, setDisplayName, weaponDisplayName } from "./displayNames";
import { kitText, type KitEntryText } from "./kitText";
import { echoTeamBuffText, weaponTeamBuffText } from "./passiveText";

/** Where a team buff comes from: a teammate (by character key), an echo or set, or a weapon. */
export type TeamBuffSource =
  | { kind: "character"; characterKey: string | null | undefined }
  | { kind: "echo" }
  | { kind: "weapon"; weaponKey: string | null | undefined };

/** A weapon team buff's weapon: its picture's file name is the weapon key. */
export function teamBuffWeaponKey(imageUrl: string | null | undefined): string | undefined {
  return imageUrl?.split("/").pop()?.replace(/\.[a-z]+$/i, "") || undefined;
}

export function teamBuffText(
  source: TeamBuffSource,
  buff: { key: string; name: string; details: string },
): KitEntryText {
  if (source.kind === "character") {
    const kit = kitText(source.characterKey);
    const text = kit?.teamBuffs?.[buff.key];
    const translated = !!text?.details?.trim();
    return {
      name: text?.name?.trim() ? text.name : buff.name,
      details: translated ? text!.details! : buff.details,
      untranslated: !!kit && !translated && !!buff.details.trim(),
    };
  }
  if (source.kind === "weapon") {
    const text = weaponTeamBuffText(source.weaponKey, buff.key, buff.details);
    return { name: weaponDisplayName(source.weaponKey, buff.name), ...text };
  }
  // An echo's buff is keyed by the echo; a set's by the set, with an app suffix ("(Unison)") kept.
  const text = echoTeamBuffText(buff.key, buff.details);
  const suffix = /\s*\(.*\)$/.exec(buff.name)?.[0] ?? "";
  const base = buff.name.slice(0, buff.name.length - suffix.length);
  const setKey = suffix ? buff.key.replace(/[A-Z][a-z]+$/, "") : buff.key;
  const echoName = echoDisplayName(buff.key, buff.name);
  const name = echoName !== buff.name ? echoName : `${setDisplayName(setKey, base)}${suffix}`;
  return { name, ...text };
}
