/**
 * The build assistant's per-message snapshot (ADR 0065): what the server-side
 * tools can read about the user, precomputed here with the same calculator
 * code the UI uses (buildCharacterCalculationContext, the weapon and echo
 * impact helpers), so every number the assistant quotes matches the app.
 *
 * Pure async TS over plain store data: no Vue, no Pinia. The raw echo
 * inventory never leaves the browser; only the user's equipped echoes, a few
 * ranked replacement candidates and tuning picks are included.
 */
import { buildCharacterCalculationContext, resolveCharacterEchoes, resolveTeamEnemyConfig } from "../calculator/buildCharacterContext";
import { toLiveStatValues, type LiveStatValues } from "../calculator/buildOnlyStats";
import type { LiveResultBarDamageType } from "../calculator/liveResultBar";
import { formatLiveStatValue } from "../calculator/statSplit";
import { characterPickerRoster, getCharByName } from "../characters/characters";
import { resolveCharacterSubstatWeights } from "../characters/substatPriorities";
import { mainEchoesData } from "../echoes";
import { estimateEchoSwapImpactBatch } from "../echoes/echoImpact";
import { getEchoEquippedBy } from "../echoes/equippedBy";
import { getSubstatScoreGrade } from "../echoes/rating";
import { getEchoSetLabelByType, getEchoSubStatEntries, getReadableSubStatLabel } from "../echoes/stats";
import { ECHO_SUBSTAT_SLOTS, TUNING_GOAL_PRESETS, getUnfinishedEchoTag, goalOdds } from "../echoes/tuningOdds";
import { estimateWeaponSwapImpactBatch } from "../weapons/weaponImpact";
import { getEchoIdentityKey } from "../utils/echoIdentity";
import { getWeaponsByType } from "../weapons/weapons";
import {
  emptyAgentSnapshot,
  type AgentBuild,
  type AgentEcho,
  type AgentEchoUpgrade,
  type AgentRosterEntry,
  type AgentSnapshot,
  type AgentStat,
  type AgentTuningPick,
  type AgentWeaponOption,
} from "./protocol";

export type SnapshotInputs = {
  characterKey: string | null;
  /** The character store's `characters`. */
  characters: Record<string, any>;
  /** The inventory store's `echoes`. */
  inventoryEchoes: any[];
  /** The settings store's `config` (for the Live Result Bar's rotation and damage type). */
  settingsConfig?: Record<string, any> | null;
  /** The inventory store's `equipped` map, `{ echoId: { characterKey: slot } }`: who wears each echo (#773). */
  inventoryEquipped?: Record<string, Record<string, number>> | null;
};

export const ECHO_CANDIDATES_PER_SLOT = 6;
export const ECHO_REPLACEMENTS_KEPT = 3;
export const TUNING_PICKS = 5;

const RARITY_BUCKETS: Array<[string, number]> = [
  ["five", 5],
  ["four", 4],
  ["three", 3],
  ["two", 2],
  ["one", 1],
];

const ELEMENT_PROP: Record<string, keyof LiveStatValues> = {
  Glacio: "glacio",
  Fusion: "fusion",
  Electro: "electro",
  Aero: "aero",
  Spectro: "spectro",
  Havoc: "havoc",
};

/** The Stats panel's rows the assistant needs, read and formatted the same way (useLiveResultStatRows). */
const STAT_ROWS: Array<{ key: string; label: string; raw: (s: LiveStatValues) => number }> = [
  { key: "totalHp", label: "HP", raw: (s) => s.totalHp },
  { key: "totalAtk", label: "ATK", raw: (s) => s.totalAtk },
  { key: "totalDef", label: "DEF", raw: (s) => s.totalDef },
  { key: "totalCritRate", label: "Crit Rate", raw: (s) => s.totalCritRate },
  { key: "totalCritDMG", label: "Crit DMG", raw: (s) => s.totalCritDmg },
  { key: "energyRegen", label: "Energy Regen", raw: (s) => s.energyRegen },
  { key: "basicAttackDmgBonus", label: "Basic Attack DMG Bonus", raw: (s) => s.basicAttackDmgBonus },
  { key: "heavyAttackDmgBonus", label: "Heavy Attack DMG Bonus", raw: (s) => s.heavyAttackDmgBonus },
  { key: "resonanceSkillDmgBonus", label: "Resonance Skill DMG Bonus", raw: (s) => s.resonanceSkillDmgBonus },
  { key: "resonanceLiberationDmgBonus", label: "Resonance Liberation DMG Bonus", raw: (s) => s.resonanceLiberationDmgBonus },
  { key: "healingBonus", label: "Healing Bonus", raw: (s) => s.healingBonus },
];

const releasedKeys = (): Map<string, string> =>
  new Map([...(characterPickerRoster.five ?? []), ...(characterPickerRoster.four ?? [])].map((c) => [c.key, c.name]));

/** Highest switched-on sequence node, from the chain definitions' "Sequence Node N" names. */
export function sequenceFrom(chainDefs: Array<{ key?: string; name?: string }>, config: Record<string, any> | undefined): number {
  let sequence = 0;
  for (const def of chainDefs ?? []) {
    if (!def?.key || !config?.[def.key]?.isEnabled) continue;
    const node = /Sequence Node\s*(\d)/i.exec(def.name ?? "");
    if (node) sequence = Math.max(sequence, Number(node[1]));
  }
  return sequence;
}

function toNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? n : null;
}

/** One echo as the assistant sees it. Returns an all-null echo for an empty slot. */
export function toAgentEcho(echo: any, weights: Record<string, number>): AgentEcho {
  const key: string | null = echo?.echo ?? null;
  if (!echo || (!key && !echo.echoId)) {
    return {
      echoId: null,
      key: null,
      name: null,
      cost: null,
      rarity: null,
      mainStat: null,
      set: null,
      substats: [],
      score: null,
      grade: null,
      provisional: false,
      inInventory: false,
    };
  }
  const entries = getEchoSubStatEntries(echo);
  const rating = entries.length ? getSubstatScoreGrade(echo, weights) : null;
  return {
    echoId: echo.echoId ?? null,
    key,
    name: key ? ((mainEchoesData as Record<string, { name?: string }>)[key]?.name ?? key) : null,
    cost: toNumber(echo.type),
    rarity: toNumber(echo.rank),
    mainStat: echo.stat ? getReadableSubStatLabel(echo.stat) : null,
    set: echo.echoSet ? (getEchoSetLabelByType(echo.echoSet) ?? echo.echoSet) : null,
    substats: entries.map(([stat, value]) => ({ stat: getReadableSubStatLabel(stat), value })),
    score: rating ? Math.round(rating.percent) : null,
    // The same Substat Score grade the echo tiles show (CalculatorEchoCard.vue).
    grade: rating?.grade ?? null,
    provisional: rating?.provisional ?? false,
    // Inventory echoes always have an id; one saved only on the character doesn't (#773).
    inInventory: Boolean(echo.echoId),
  };
}

function weaponOptionsFor(weaponType: string | null): Array<{ key: string; name: string; rarity: number }> {
  if (!weaponType) return [];
  const list: any = getWeaponsByType(weaponType);
  return RARITY_BUCKETS.flatMap(([bucket, rarity]) =>
    (list?.[bucket] ?? []).map((w: { key: string; name: string }) => ({ key: w.key, name: w.name, rarity })),
  );
}

async function buildRoster(characters: Record<string, any>): Promise<AgentRosterEntry[]> {
  const released = releasedKeys();
  const keys = Object.keys(characters ?? {}).filter((key) => released.has(key));
  return Promise.all(
    keys.map(async (key) => {
      const data: any = await getCharByName(key).catch(() => null);
      return {
        key,
        name: released.get(key) ?? key,
        level: String(characters[key]?.characterLevel ?? "90"),
        sequence: sequenceFrom(data?.resonanceChains ?? [], characters[key]?.resonanceChains),
      };
    }),
  );
}

/**
 * The impact helpers return fractions (delta / baseline, so +34% is 0.34); the
 * weapon and echo browsers show them as percents through signedImpact. Every
 * `*Pct` in the snapshot is a percent (34.2 for +34.2%), converted here once.
 */
export function toPercent(fraction: number | null | undefined): number | null {
  return typeof fraction === "number" && Number.isFinite(fraction) ? fraction * 100 : null;
}

/**
 * The character's priority substats (weight at least half the top weight),
 * highest first. Empty for an uncustomized flat profile, where nothing stands out.
 */
export function prioritySubstats(weights: Record<string, number>): string[] {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const max = Math.max(0, ...entries.map(([, w]) => w));
  const min = Math.min(...entries.map(([, w]) => w));
  if (!entries.length || max === min) return [];
  return entries
    .filter(([, w]) => w >= max / 2)
    .sort((a, b) => b[1] - a[1])
    .map(([stat]) => stat);
}

/**
 * Builds the snapshot for one message. Can take a second or two for a full
 * inventory (each echo candidate rebuilds the calculation), so callers cache
 * it by `snapshotFingerprint` until the inputs change.
 */
/**
 * Equipped slots saved on the character without an inventory id are matched
 * to the inventory echo with the same content (the import duplicate check's
 * identity key), so they get an id and a card (#773). Unmatched ones stay as
 * they are.
 */
export function linkEquippedToInventory(equipped: any[], inventoryEchoes: any[]): any[] {
  const byIdentity = new Map<string, any>();
  for (const echo of inventoryEchoes ?? []) {
    if (echo?.echoId && echo.echo) {
      const key = getEchoIdentityKey(echo);
      if (!byIdentity.has(key)) byIdentity.set(key, echo);
    }
  }
  const used = new Set<string>(equipped.map((e) => e?.echoId).filter(Boolean));
  return equipped.map((slot) => {
    if (!slot?.echo || slot.echoId) return slot;
    const match = byIdentity.get(getEchoIdentityKey(slot));
    if (!match || used.has(match.echoId)) return slot;
    used.add(match.echoId);
    return match;
  });
}

export async function buildAgentSnapshot(inputs: SnapshotInputs): Promise<AgentSnapshot> {
  const { characterKey, characters, inventoryEchoes, settingsConfig } = inputs;
  const snapshot = emptyAgentSnapshot(characterKey);
  snapshot.roster = await buildRoster(characters);

  const record = characterKey ? characters?.[characterKey] : null;
  if (!characterKey || !record || !releasedKeys().has(characterKey)) return snapshot;

  const enemyConfig = resolveTeamEnemyConfig(record);
  const saved = settingsConfig?.liveResultBarByCharacter?.[characterKey];
  const preference = {
    target: saved?.target ?? null,
    damageType: (saved?.damageType ?? "Average") as LiveResultBarDamageType,
  };

  const context = await buildCharacterCalculationContext(characterKey, characters, enemyConfig, inventoryEchoes);
  const chosen: any = context.chosenChar;
  const element: string | null = chosen?.basic?.element ?? null;
  const weaponType: string | null = chosen?.basic?.weapon ?? null;
  const weights = resolveCharacterSubstatWeights(characterKey, record.substatWeights);

  const values = toLiveStatValues(context.finalStats, 0);
  const stats: AgentStat[] = STAT_ROWS.map((row) => ({ key: row.key, label: row.label, value: formatLiveStatValue(row.key, row.raw(values)) }));
  const elementProp = element ? ELEMENT_PROP[element] : undefined;
  if (elementProp) {
    stats.splice(6, 0, { key: "elementDmgBonus", label: `${element} DMG Bonus`, value: formatLiveStatValue("elementDmgBonus", values[elementProp]) });
  }

  const equipped = linkEquippedToInventory(resolveCharacterEchoes(record.echoes, inventoryEchoes ?? []), inventoryEchoes ?? []);
  const echoes = equipped.map((echo) => toAgentEcho(echo, weights));
  const weaponOptions = weaponOptionsFor(weaponType);
  const weaponKey: string | null = record.weapon ?? null;
  const weaponName = weaponOptions.find((w) => w.key === weaponKey)?.name ?? weaponKey;

  // Weapons: every option for this weapon type vs. the current one, at R1.
  let rotation: AgentBuild["rotation"] = null;
  const weapons: AgentWeaponOption[] = [];
  const candidates = weaponOptions.filter((w) => w.key !== weaponKey).map((w) => ({ weaponKey: w.key }));
  if (candidates.length) {
    const impacts = await estimateWeaponSwapImpactBatch(characterKey, characters, candidates, enemyConfig, inventoryEchoes, preference);
    for (const option of weaponOptions) {
      const range = impacts.get(option.key);
      if (!range) continue;
      rotation ??= { damage: range.baselineDamage, damageType: preference.damageType };
      weapons.push({ ...option, statOnlyPct: toPercent(range.statOnlyPct), fullyBuffedPct: toPercent(range.fullyBuffedPct) });
    }
  }

  snapshot.build = {
    characterKey,
    name: chosen?.basic?.name ?? characterKey,
    element,
    weaponType,
    level: String(record.characterLevel ?? "90"),
    sequence: sequenceFrom(chosen?.resonanceChains ?? [], record.resonanceChains),
    // Saved levels can be strings; the server's schema wants numbers.
    talents: Object.fromEntries(Object.entries(context.talentData).map(([k, v]) => [k, toNumber(v) ?? 10])),
    weapon: weaponKey
      ? {
          key: weaponKey,
          name: weaponName ?? weaponKey,
          refinement: Number(record.weapons?.[weaponKey]?.refinement ?? 1) || 1,
          level: String(record.weapons?.[weaponKey]?.weaponLevel ?? "90"),
        }
      : null,
    echoes,
    stats,
    rotation,
    prioritySubstats: prioritySubstats(weights).map(getReadableSubStatLabel),
  };
  snapshot.weapons = weapons;
  const names = new Map(snapshot.roster.map((entry) => [entry.key, entry.name]));
  snapshot.echoUpgrades = await rankEchoUpgrades(inputs, equipped, weights, enemyConfig, preference, Boolean(rotation), names);
  snapshot.tuning = rankTuning(inventoryEchoes, weights, equipped);
  return snapshot;
}

/**
 * Every equipped slot, with its grade and missing priority substats, so a weak
 * echo is reported even when the inventory has nothing better. Candidates are
 * the inventory echoes of the same cost with a better Substat Score (top
 * ECHO_CANDIDATES_PER_SLOT), measured by the calculator, keeping the ones that
 * actually raise rotation damage; none without a rotation to measure against.
 */
async function rankEchoUpgrades(
  inputs: SnapshotInputs,
  equipped: any[],
  weights: Record<string, number>,
  enemyConfig: ReturnType<typeof resolveTeamEnemyConfig>,
  preference: { target: any; damageType: LiveResultBarDamageType },
  canMeasure: boolean,
  names: Map<string, string> = new Map(),
): Promise<AgentEchoUpgrade[]> {
  const { characterKey, characters, inventoryEchoes } = inputs;
  if (!characterKey) return [];
  // What's equipped, by id and by content, so the echo a character wears is never its own replacement (#773).
  const equippedIds = new Set(equipped.map((e) => e?.echoId).filter(Boolean));
  const equippedIdentities = new Set(equipped.filter((e) => e?.echo).map((e) => getEchoIdentityKey(e)));
  const wornBy = (echoId: string) =>
    getEchoEquippedBy(inputs.inventoryEquipped, echoId, characterKey).others.map((key) => names.get(key) ?? key);
  const scored = (inventoryEchoes ?? [])
    .filter((echo) => echo?.echoId && echo.echo && !equippedIds.has(echo.echoId) && !equippedIdentities.has(getEchoIdentityKey(echo)))
    .map((echo) => ({ echo, agent: toAgentEcho(echo, weights) }));
  const priority = prioritySubstats(weights);

  const upgrades: AgentEchoUpgrade[] = [];
  for (let slot = 0; slot < equipped.length; slot++) {
    const current = toAgentEcho(equipped[slot], weights);
    if (current.cost === null) continue;
    const have = new Set(getEchoSubStatEntries(equipped[slot]).map(([stat]) => stat));
    const missingPrioritySubstats = priority.filter((stat) => !have.has(stat)).map(getReadableSubStatLabel);
    const pool = scored
      .filter((c) => c.agent.cost === current.cost && (c.agent.score ?? 0) > (current.score ?? 0))
      .sort((a, b) => (b.agent.score ?? 0) - (a.agent.score ?? 0))
      .slice(0, ECHO_CANDIDATES_PER_SLOT);
    if (!pool.length || !canMeasure) {
      upgrades.push({ slot, current, missingPrioritySubstats, candidates: [] });
      continue;
    }
    const impacts = await estimateEchoSwapImpactBatch(
      characterKey,
      characters,
      pool.map((c) => ({ echoId: c.echo.echoId, slotIndex: slot })),
      enemyConfig,
      inventoryEchoes,
      preference,
    );
    const candidates = pool
      .map((c) => ({ ...c.agent, deltaPct: toPercent(impacts.get(c.echo.echoId)?.pct), equippedBy: wornBy(c.echo.echoId) }))
      .filter((c): c is AgentEcho & { deltaPct: number; equippedBy: string[] } => c.deltaPct !== null && c.deltaPct > 0)
      .sort((a, b) => b.deltaPct - a.deltaPct)
      .slice(0, ECHO_REPLACEMENTS_KEPT);
    upgrades.push({ slot, current, missingPrioritySubstats, candidates });
  }
  return upgrades;
}

/**
 * Unfinished echoes most worth tuning toward double crit (the Tuning Odds
 * default goal), among those that fit one of the character's equipped slots:
 * same cost and main stat, in a set she already wears. An echo from a set she
 * doesn't use isn't worth tuning for her, however good its odds.
 */
export function rankTuning(inventoryEchoes: any[], weights: Record<string, number>, equipped: any[]): AgentTuningPick[] {
  const goal = TUNING_GOAL_PRESETS["double-crit"].goal;
  const freshChance = goalOdds([], goal).chance;
  const slots = (equipped ?? []).filter((e) => e?.echo && e.echoSet && e.stat);
  const fits = (echo: any) =>
    slots.some((slot) => toNumber(slot.type) === toNumber(echo.type) && slot.stat === echo.stat && slot.echoSet === echo.echoSet);
  return (inventoryEchoes ?? [])
    .filter((echo) => echo?.echoId && echo.echo && getEchoSubStatEntries(echo).length < ECHO_SUBSTAT_SLOTS && fits(echo))
    .map((echo) => {
      const tuned = getEchoSubStatEntries(echo);
      const chance = goalOdds(tuned, goal).chance;
      return {
        echo: toAgentEcho(echo, weights),
        tunedCount: tuned.length,
        chancePct: chance * 100,
        tag: getUnfinishedEchoTag(chance, freshChance, tuned.length),
      };
    })
    .filter((pick) => pick.tag === "keep")
    .sort((a, b) => b.chancePct - a.chancePct)
    .slice(0, TUNING_PICKS);
}

/** Changes whenever anything the snapshot reads changes, so it can be cached between messages. */
export function snapshotFingerprint(inputs: SnapshotInputs): string {
  const key = inputs.characterKey ?? "";
  return JSON.stringify([
    key,
    inputs.characters,
    inputs.inventoryEchoes,
    inputs.settingsConfig?.liveResultBarByCharacter?.[key] ?? null,
    inputs.inventoryEquipped ?? null,
  ]);
}
