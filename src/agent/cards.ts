/**
 * What the build assistant's cards show (ADR 0065). A card from the server is
 * only a kind and a key; names, pictures and numbers come from the app's own
 * data here, never from the model's text. Unknown keys resolve to null and
 * the card is not drawn.
 */
import { characterPickerRoster, characterPortraitUrl } from "../characters/characters";
import { resolveCharacterSubstatWeights } from "../characters/substatPriorities";
import { getEchoData } from "../echoes";
import { getSubstatScoreGrade, type RatingColor } from "../echoes/rating";
import { getWeaponMainStatLabel, getWeaponsByType } from "../weapons/weapons";
import type { AgentCard, AgentEcho } from "./protocol";
import { toAgentEcho } from "./snapshot";

const WEAPON_TYPES = ["Swords", "Broadblades", "Rectifiers", "Pistols", "Gauntlets"];
const RARITIES: Array<[string, number]> = [
  ["five", 5],
  ["four", 4],
  ["three", 3],
  ["two", 2],
  ["one", 1],
];

export type CharacterCardView = { key: string; name: string; image: string; owned: boolean };
export type WeaponCardView = { key: string; name: string; type: string; rarity: number; mainStat: string };
export type EchoCardView = AgentEcho & { image: string | null; owner: string | null; gradeColor: RatingColor | null };
export type TeamCardView = { members: CharacterCardView[] };

type Lookup = { characters: Record<string, any>; inventoryEchoes: any[] };

const releasedNames = (): Map<string, string> =>
  new Map([...(characterPickerRoster.five ?? []), ...(characterPickerRoster.four ?? [])].map((c) => [c.key, c.name]));

export function characterCard(key: string, lookup: Lookup): CharacterCardView | null {
  const name = releasedNames().get(key);
  if (!name) return null;
  return { key, name, image: characterPortraitUrl(key), owned: Boolean(lookup.characters?.[key]) };
}

export function weaponCard(key: string): WeaponCardView | null {
  for (const type of WEAPON_TYPES) {
    const list: any = getWeaponsByType(type);
    for (const [bucket, rarity] of RARITIES) {
      const found = (list?.[bucket] ?? []).find((w: { key: string }) => w.key === key);
      if (found) return { key, name: found.name, type, rarity, mainStat: getWeaponMainStatLabel(found.mainStat) };
    }
  }
  return null;
}

export function echoCard(echoId: string, lookup: Lookup, characterKey: string | null): EchoCardView | null {
  const echo = (lookup.inventoryEchoes ?? []).find((e) => e?.echoId === echoId);
  if (!echo?.echo) return null;
  const weights = resolveCharacterSubstatWeights(characterKey ?? "", characterKey ? lookup.characters?.[characterKey]?.substatWeights : null);
  const owner =
    Object.entries(lookup.characters ?? {}).find(([, record]) =>
      Object.values((record as any)?.echoes ?? {}).some((slot: any) => slot?.echoId === echoId),
    )?.[0] ?? null;
  const view = toAgentEcho(echo, weights);
  return {
    ...view,
    gradeColor: view.grade ? (getSubstatScoreGrade(echo, weights).color as RatingColor) : null,
    image: getEchoData(echo.echo)?.image ?? null,
    owner: owner ? (releasedNames().get(owner) ?? owner) : null,
  };
}

export function teamCard(key: string, lookup: Lookup): TeamCardView | null {
  const members = key.split("+").map((member) => characterCard(member, lookup));
  if (members.length !== 3 || members.some((m) => !m)) return null;
  return { members: members as CharacterCardView[] };
}

/** True when the app can draw this card. */
export function isDrawable(card: AgentCard, lookup: Lookup, characterKey: string | null): boolean {
  switch (card.kind) {
    case "character":
      return characterCard(card.key, lookup) !== null;
    case "weapon":
      return weaponCard(card.key) !== null;
    case "echo":
      return echoCard(card.key, lookup, characterKey) !== null;
    case "team":
      return teamCard(card.key, lookup) !== null;
    default:
      return false;
  }
}
