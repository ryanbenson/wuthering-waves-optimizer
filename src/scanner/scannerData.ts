/**
 * Builds `scanner-data.json`: the game data the desktop scanner (Wavescan) feeds to
 * @wutheringtools/scanner-core. Published at https://wutheringtools.com/scanner-data.json
 * on every deploy, so installed copies pick up new echoes without an app update
 * (ADR 0035). Generated from the same tables this app uses, so it can't drift.
 *
 * Pure: no I/O. The Vite plugin in vite.config.ts serialises and hashes it. Per-character
 * and per-weapon tables are read with `import.meta.glob`, so outside Vite/Vitest load this
 * module through Vite (`runnerImport`), as vite.config.ts and scripts/scanner-icons.ts do.
 */
import type { ScannerEcho, ScannerGameData } from "@wutheringtools/scanner-core/gameData";
import { allCharactersList } from "../characters/characters";
import { echoCostClassMap, mainEchoesData } from "../echoes/index";
import {
  echoSetImageMap,
  echoSetLabelMap,
  flatBonusesByRankByType,
  statsTable,
  subStatsTable,
  verboseStatLabelMap,
} from "../echoes/stats";
import { getWeaponsByType } from "../weapons/weapons";

type LevelTable<T> = Record<string, T>;
interface BuffModifierSource {
  modifier?: string;
  modifierValue?: unknown;
  [extra: string]: unknown;
}
interface BuffSource {
  key: string;
  name: string;
  hasStacks?: boolean;
  modifiers?: BuffModifierSource[];
}

const characterLevelModules = import.meta.glob("../characters/*/character.ts", { eager: true }) as Record<
  string,
  { character: LevelTable<{ hp: number; attack: number; defense: number }> }
>;
const characterBuffModules = import.meta.glob("../characters/*/buffs.ts", { eager: true }) as Record<
  string,
  { buffs: BuffSource[] }
>;
const weaponModules = import.meta.glob("../weapons/*/*.ts", { eager: true }) as Record<
  string,
  { getWeaponData?: () => LevelTable<{ attack: number; modifier: string; modifierValue: number }> }
>;

/** Bump when the shape of `data` changes in a way consumers must handle. */
export const SCANNER_DATA_VERSION = 1;

/** An echo as published: what scanner-core needs, plus its picture for display. */
export interface ScannerDataEcho extends ScannerEcho {
  /** URL of the echo's picture on the assets site, or null if it has none. */
  icon: string | null;
}

export interface ScannerDataPayload extends ScannerGameData {
  /** Every echo, keyed by its registry key, with its picture (Wavescan shows it on echo cards). */
  echoes: Record<string, ScannerDataEcho>;
  /** Sonata sets: display name and icon URL (for set-icon matching). */
  echoSets: Record<string, { name: string; icon: string | null }>;
  /** Playable characters (for reading "Equipped by …" and character scans). */
  characters: ScannerDataCharacter[];
  /** Weapons (for weapon scans). */
  weapons: ScannerDataWeapon[];
}

/** Ascension levels in game order: "20+" is level 20 after ascending. Keys of every `levels` map. */
export const SCANNER_LEVELS = ["1", "20", "20+", "40", "40+", "50", "50+", "60", "60+", "70", "70+", "80", "80+", "90"];

export interface ScannerDataCharacter {
  key: string;
  name: string;
  rarity: number;
  weapon: string;
  element: string;
  /** Base HP, ATK and DEF at each of SCANNER_LEVELS. */
  levels: Record<string, { hp: number; attack: number; defense: number }>;
  /** Forte-tree unlocks (Stat Bonus and Inherent Skill nodes), in the app's order. */
  buffs: ScannerDataBuff[];
}

/**
 * A self buff, keyed as the app stores it. Some characters list more than one variant of
 * an Inherent Skill (one per condition); consumers pick the one they need.
 */
export interface ScannerDataBuff {
  key: string;
  name: string;
  kind: "statBonus" | "inherentSkill";
  /**
   * Set only when the buff is a single panel stat (every Stat Bonus, and Inherent Skills
   * like "+20% Spectro DMG Bonus"), whatever in-game condition turns it on. Keys as in
   * `verboseStatLabelMap`; values are fractions (0.018 = 1.8%), and ATK/HP/DEF are percentage
   * bonuses. Stacking buffs and ones tied to specific skills have neither.
   */
  stat?: string;
  value?: number;
}

export interface ScannerDataWeapon {
  key: string;
  name: string;
  type: string;
  rarity: number;
  /** The weapon's secondary stat, a `WEAPON_MAIN_STAT_LABELS` key. */
  mainStat: string;
  /** Base ATK and main-stat value (fraction) per SCANNER_LEVELS level. 1–2★ weapons stop at 70. */
  levels: Record<string, { attack: number; mainStatValue: number }>;
}

export interface ScannerDataFile {
  format: "WutheringToolsScannerData";
  version: number;
  /** SHA-256 (hex) of `JSON.stringify(data)`; identifies the data version in reports. */
  hash: string;
  data: ScannerDataPayload;
}

const RARITY_BY_TIER: Record<string, number> = { five: 5, four: 4, three: 3, two: 2, one: 1 };

/** Weapon type as named in the character table → the list name getWeaponsByType expects. */
const WEAPON_TYPES: Record<string, string> = {
  Sword: "Swords",
  Broadblade: "Broadblades",
  Rectifier: "Rectifiers",
  Pistol: "Pistols",
  Gauntlet: "Gauntlets",
};

type WeaponTiers = Record<string, { key: string; name: string; mainStat: string }[]>;

/** Stat keys a buff may publish as `stat`: the panel stats the app names. */
const PLAIN_STATS = new Set(Object.values(verboseStatLabelMap));

/** Indexes glob results by a name taken from the path (`../characters/Jinhsi/buffs.ts` → `Jinhsi`). */
const moduleByName = <T>(modules: Record<string, T>, segment: (parts: string[]) => string) =>
  new Map(Object.entries(modules).map(([path, mod]) => [segment(path.split("/")), mod]));

const characterLevelsByKey = moduleByName(characterLevelModules, (parts) => parts[parts.length - 2]);
const characterBuffsByKey = moduleByName(characterBuffModules, (parts) => parts[parts.length - 2]);
const weaponsByTypeAndKey = moduleByName(
  weaponModules,
  (parts) => `${parts[parts.length - 2]}/${parts[parts.length - 1].replace(/\.ts$/, "")}`,
);

/**
 * Copies a level table, keyed by SCANNER_LEVELS. JSON key order isn't game order ("1", "20", …
 * come before "20+"), so consumers use SCANNER_LEVELS for that. Fails loudly on an unknown
 * level or a table without level 1; shorter tables are fine (1–2★ weapons stop at 70).
 */
function levelsOf<T, R>(owner: string, table: LevelTable<T>, map: (row: T) => R): Record<string, R> {
  const unknown = Object.keys(table).filter((level) => !SCANNER_LEVELS.includes(level));
  if (unknown.length || !table["1"]) {
    throw new Error(`scanner-data: ${owner} has an unexpected level table (${Object.keys(table).join(", ")})`);
  }
  return Object.fromEntries(
    SCANNER_LEVELS.filter((level) => table[level]).map((level) => [level, map(table[level])]),
  );
}

function scannerBuff(buff: BuffSource): ScannerDataBuff | null {
  const kind = buff.key.startsWith("StatBonus")
    ? "statBonus"
    : buff.key.startsWith("InherentSkill")
      ? "inherentSkill"
      : null;
  if (!kind) return null;
  const out: ScannerDataBuff = { key: buff.key, name: buff.name, kind };
  const only = buff.modifiers?.length === 1 ? buff.modifiers[0] : null;
  const plain =
    only &&
    !buff.hasStacks &&
    typeof only.modifier === "string" &&
    PLAIN_STATS.has(only.modifier) &&
    typeof only.modifierValue === "number" &&
    Object.keys(only).every((field) => field === "modifier" || field === "modifierValue");
  if (plain) {
    out.stat = only.modifier as string;
    out.value = only.modifierValue as number;
  }
  return out;
}

function characterTables(key: string) {
  const levels = characterLevelsByKey.get(key)?.character;
  const buffs = characterBuffsByKey.get(key)?.buffs;
  if (!levels || !buffs) throw new Error(`scanner-data: no character data for ${key}`);
  return {
    levels: levelsOf(key, levels, ({ hp, attack, defense }) => ({ hp, attack, defense })),
    buffs: buffs.map(scannerBuff).filter((buff): buff is ScannerDataBuff => buff !== null),
  };
}

function weaponLevels(listName: string, key: string, mainStat: string) {
  const data = weaponsByTypeAndKey.get(`${listName}/${key}`)?.getWeaponData?.();
  if (!data) throw new Error(`scanner-data: no weapon data for ${listName}/${key}`);
  const mismatch = Object.values(data).find((row) => row.modifier !== mainStat);
  if (mismatch) {
    throw new Error(`scanner-data: ${key} is listed with ${mainStat} but its table has ${mismatch.modifier}`);
  }
  return levelsOf(key, data, ({ attack, modifierValue }) => ({ attack, mainStatValue: modifierValue }));
}

/** The data payload, with keys in a stable order so the hash only changes when data does. */
export function buildScannerData(): ScannerDataPayload {
  const echoes = Object.fromEntries(
    Object.values(mainEchoesData)
      .map((echo): [string, ScannerDataEcho] => [
        echo.key,
        {
          key: echo.key,
          name: echo.name,
          class: echo.class,
          sets: [...(echo.sets ?? [])],
          icon: echo.image || null,
        },
      ])
      .sort(([a], [b]) => a.localeCompare(b)),
  );

  const echoSets = Object.fromEntries(
    Object.keys(echoSetLabelMap)
      .sort()
      .map((key) => [key, { name: echoSetLabelMap[key], icon: echoSetImageMap[key] ?? null }]),
  );

  const characters = allCharactersList
    .map(({ key, name, rarity, weapon, element }) => ({ key, name, rarity, weapon, element, ...characterTables(key) }))
    .sort((a, b) => a.key.localeCompare(b.key));

  const weapons = Object.entries(WEAPON_TYPES)
    .flatMap(([type, listName]) =>
      Object.entries(getWeaponsByType(listName) as WeaponTiers).flatMap(([tier, list]) =>
        list.map(({ key, name, mainStat }) => ({
          key,
          name,
          type,
          rarity: RARITY_BY_TIER[tier] ?? 0,
          mainStat,
          levels: weaponLevels(listName, key, mainStat),
        })),
      ),
    )
    .sort((a, b) => a.key.localeCompare(b.key));

  return {
    echoes,
    echoCostByClass: { ...echoCostClassMap },
    statsTable,
    subStatsTable,
    verboseStatLabelMap,
    flatBonusesByRankByType,
    echoSets,
    characters,
    weapons,
  };
}

/** Wraps the payload with format/version/hash. `sha256` maps a string to a hex digest. */
export function buildScannerDataFile(sha256: (text: string) => string): ScannerDataFile {
  const data = buildScannerData();
  return {
    format: "WutheringToolsScannerData",
    version: SCANNER_DATA_VERSION,
    hash: sha256(JSON.stringify(data)),
    data,
  };
}
