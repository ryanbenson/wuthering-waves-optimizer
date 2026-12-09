/**
 * Static game data for the private build assistant's server tools (ADR 0065):
 * kits, weapons, echo sets, echoes, recommended teams and substat priorities,
 * as plain JSON. Generated at build time (vite.config.ts → agentGameDataPlugin,
 * or `npm run agent:data`) into api/_lib/agent/generated/, never served.
 *
 * Only the released roster (`characterPickerRoster`) is included, and teams
 * drop anyone outside it (getRecommendedTeams), so nothing unreleased reaches
 * the model. Character modules are loaded with import.meta.glob, so this runs
 * through Vite's module runner, like scannerData.ts.
 */
import { characterPickerRoster, getCharByName } from "../characters/characters";
import { getRecommendedTeams } from "../characters/recommendedTeams";
import { getCuratedSubstatWeights } from "../characters/substatPriorities";
import { getWeaponByName, getWeaponsByType, getWeaponMainStatLabel } from "../weapons/weapons";
import { mainEchoesData, getCostByClass } from "../echoes";
import { setBonusEffectsTwo } from "../echoes/sets";
import { getReadableSubStatLabel } from "../echoes/stats";

export const AGENT_GAME_DATA_VERSION = 1;
export const AGENT_GAME_DATA_FILE = "agent-game-data.json";

const WEAPON_TYPES = ["Swords", "Broadblades", "Pistols", "Gauntlets", "Rectifiers"] as const;
const RARITY_BUCKETS: Array<[string, number]> = [
  ["five", 5],
  ["four", 4],
  ["three", 3],
  ["two", 2],
  ["one", 1],
];
const ATTACK_GROUPS: Array<[string, string]> = [
  ["basicAttacks", "Basic Attack"],
  ["skillAttacks", "Resonance Skill"],
  ["liberationAttacks", "Resonance Liberation"],
  ["forteCircuitAttacks", "Forte Circuit"],
  ["introAttacks", "Intro Skill"],
  ["outroAttacks", "Outro Skill"],
  ["tuneBreakAttacks", "Tune Break"],
];
const MAX_TEXT = 700;

export type GameKitGroup = { type: string; name: string; description: string; attacks: string[] };
export type GameKitEffect = { name: string; text: string };
export type GameChainNode = { node: number; name: string; text: string };

export type GameCharacter = {
  key: string;
  name: string;
  rarity: number;
  element: string | null;
  weaponType: string | null;
  signatureWeapon: string | null;
  suggestedWeapons: Array<{ key: string; label: string }>;
  kit: {
    groups: GameKitGroup[];
    effects: GameKitEffect[];
    statBonuses: string[];
    chains: GameChainNode[];
    rotations: Array<{ name: string; description: string }>;
  };
  teams: Array<{ members: [string, string]; tags: string[] }>;
  substatPriorities: Array<{ stat: string; label: string; weight: number }>;
};

export type GameWeapon = {
  key: string;
  name: string;
  type: string;
  rarity: number;
  mainStat: string | null;
  passiveName: string | null;
  passive: string;
};

export type GameEchoSet = { key: string; name: string; bonuses: Array<{ pieces: number; text: string }> };

export type GameEcho = { key: string; name: string; cost: number; sets: string[] };

export type AgentGameData = {
  version: number;
  characters: Record<string, GameCharacter>;
  weapons: Record<string, GameWeapon>;
  echoSets: Record<string, GameEchoSet>;
  echoes: Record<string, GameEcho>;
};

/** Game text is HTML; the model gets plain text with line breaks kept. */
export function htmlToText(html: unknown, max = MAX_TEXT): string {
  if (typeof html !== "string") return "";
  const text = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** "Sequence Node 3: …" → 3. */
export function sequenceNodeNumber(name: unknown): number | null {
  const match = typeof name === "string" ? /Sequence Node\s*(\d)/i.exec(name) : null;
  return match ? Number(match[1]) : null;
}

export function releasedCharacters(): Array<{ key: string; name: string; rarity: number }> {
  return [
    ...(characterPickerRoster.five ?? []).map((c) => ({ ...c, rarity: 5 })),
    ...(characterPickerRoster.four ?? []).map((c) => ({ ...c, rarity: 4 })),
  ];
}

async function buildCharacter(entry: { key: string; name: string; rarity: number }): Promise<GameCharacter> {
  const data: any = await getCharByName(entry.key);
  const basic = data?.basic ?? {};

  const groups: GameKitGroup[] = [];
  for (const [field, type] of ATTACK_GROUPS) {
    const group = data?.[field];
    if (!group) continue;
    const attacks = (group.attacks ?? [])
      .map((attack: any) => attack?.label)
      .filter((label: unknown): label is string => typeof label === "string");
    if (!group.name && !attacks.length) continue;
    groups.push({ type, name: String(group.name ?? type), description: htmlToText(group.description), attacks });
  }

  const statBonuses = new Set<string>();
  const effects: GameKitEffect[] = [];
  for (const buff of data?.buffs ?? []) {
    if (typeof buff?.key === "string" && buff.key.startsWith("StatBonus")) {
      statBonuses.add(String(buff.name ?? "").replace(/^Stat Bonus:\s*/, ""));
      continue;
    }
    if (!buff?.name) continue;
    effects.push({ name: String(buff.name), text: htmlToText(buff.details, 400) });
  }

  const chains: GameChainNode[] = (data?.resonanceChains ?? [])
    .map((chain: any) => ({
      node: sequenceNodeNumber(chain?.name) ?? 0,
      name: String(chain?.name ?? "").replace(/^Sequence Node\s*\d:\s*/i, ""),
      text: htmlToText(chain?.details, 400),
    }))
    .filter((chain: GameChainNode) => chain.node > 0);

  const rotations = (data?.rotations ?? []).slice(0, 3).map((rotation: any) => ({
    name: String(rotation?.name ?? ""),
    description: htmlToText(rotation?.description, 200),
  }));

  const teams = getRecommendedTeams(entry.key, basic.suggestedTeams).map((team) => ({
    members: [team.members[0].key, team.members[1].key] as [string, string],
    tags: [...team.tags],
  }));

  const weights = getCuratedSubstatWeights(entry.key) ?? {};
  const substatPriorities = Object.entries(weights)
    .filter(([, weight]) => typeof weight === "number" && weight > 0)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .map(([stat, weight]) => ({ stat, label: getReadableSubStatLabel(stat), weight: weight as number }));

  return {
    key: entry.key,
    name: entry.name,
    rarity: entry.rarity,
    element: basic.element ?? null,
    weaponType: basic.weapon ?? null,
    signatureWeapon: basic.signatureWeapon ?? null,
    suggestedWeapons: (basic.suggestedWeapons ?? [])
      .filter((w: any) => typeof w?.key === "string")
      .map((w: any) => ({ key: w.key, label: String(w.label ?? "") })),
    kit: { groups, effects, statBonuses: [...statBonuses], chains, rotations },
    teams,
    substatPriorities,
  };
}

async function buildWeapons(): Promise<Record<string, GameWeapon>> {
  const weapons: Record<string, GameWeapon> = {};
  for (const type of WEAPON_TYPES) {
    const list: any = getWeaponsByType(type);
    for (const [bucket, rarity] of RARITY_BUCKETS) {
      for (const entry of list?.[bucket] ?? []) {
        const module: any = await getWeaponByName(type, entry.key);
        const info = module?.info ?? {};
        weapons[entry.key] = {
          key: entry.key,
          name: entry.name,
          type,
          rarity,
          mainStat: entry.mainStat ? getWeaponMainStatLabel(entry.mainStat) : null,
          passiveName: info.passiveName ?? null,
          passive: htmlToText(info.passiveValue, 500),
        };
      }
    }
  }
  return weapons;
}

function buildEchoSets(): Record<string, GameEchoSet> {
  const sets: Record<string, GameEchoSet> = {};
  for (const [label, set] of Object.entries(setBonusEffectsTwo)) {
    const match = /^(.*)\s(\d)\sSet$/.exec(label);
    if (!match) continue;
    const name = match[1];
    const pieces = Number(match[2]);
    const key = name.replace(/[^A-Za-z0-9]/g, "");
    const entry = (sets[key] ??= { key, name, bonuses: [] });
    entry.bonuses.push({ pieces, text: htmlToText((set as any).details, 400) });
  }
  for (const set of Object.values(sets)) set.bonuses.sort((a, b) => a.pieces - b.pieces);
  return sets;
}

function buildEchoes(): Record<string, GameEcho> {
  const echoes: Record<string, GameEcho> = {};
  for (const echo of Object.values(mainEchoesData) as any[]) {
    if (!echo?.key) continue;
    echoes[echo.key] = {
      key: echo.key,
      name: String(echo.name ?? echo.key),
      cost: getCostByClass(echo.class),
      sets: Array.isArray(echo.sets) ? echo.sets : [],
    };
  }
  return echoes;
}

export async function buildAgentGameData(): Promise<AgentGameData> {
  const characters: Record<string, GameCharacter> = {};
  for (const entry of releasedCharacters()) {
    characters[entry.key] = await buildCharacter(entry);
  }
  return {
    version: AGENT_GAME_DATA_VERSION,
    characters,
    weapons: await buildWeapons(),
    echoSets: buildEchoSets(),
    echoes: buildEchoes(),
  };
}
