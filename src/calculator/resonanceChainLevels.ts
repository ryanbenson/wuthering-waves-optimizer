/**
 * Sequence (resonance chain) levels over a character's per-buff toggles,
 * shared by the workspace's chain track (`WorkspaceResonanceChain.vue`) and
 * the build assistant's "what does the next sequence add" estimate (#781),
 * so both switch on exactly the same buffs. Pure: callers pass the
 * stance-filtered chain definitions and the saved `resonanceChains` config,
 * and get back store updates to merge (never applied here).
 */
import { getRealisticMaxStacks } from "../characters/effectiveBuffStacks";
import {
  buildBuffToggleUpdate,
  type CategoryToggleUpdates,
  type MutuallyExclusiveRef,
} from "../characters/mutuallyExclusiveBuffs";

export interface ResonanceChainBuffDef {
  key: string;
  name?: string;
  icon?: string;
  alwaysEnabled?: boolean;
  hasStacks?: boolean;
  maxStacks?: number | string;
  realisticMaxStacks?: number;
  mutuallyExclusiveWith?: MutuallyExclusiveRef[];
}

export type ResonanceChainConfig = Record<string, { isEnabled?: boolean; stacks?: number; [key: string]: unknown }>;

export interface ResonanceChainGroup<T extends ResonanceChainBuffDef = ResonanceChainBuffDef> {
  level: number;
  buffs: T[];
  icon?: string;
}

export type ResonanceChainUpdate = { isEnabled: boolean; stacks?: number };

/**
 * Groups buffs by sequence level. Each buff's `name` reliably reads
 * "Sequence Node {N}: ..." across the roster, more reliable than the `key`,
 * which sometimes packs extra digits into the same slot (Danjin's
 * "SequenceNode51"/"SequenceNode52" are both Sequence 5) or drops the number
 * (Mortefi's "SequenceNodeFuneraryQuartet" is Sequence 5). A level can hold
 * more than one buff: stance variants (filtered upstream by
 * `filterBuffsForStance`) or two effects of the same node. A name without a
 * number takes the level after the previous buff's.
 */
export function groupChainBuffs<T extends ResonanceChainBuffDef>(buffs: T[]): ResonanceChainGroup<T>[] {
  const byLevel = new Map<number, T[]>();
  let lastLevel = 0;
  for (const buff of buffs ?? []) {
    const match = buff.name?.match(/Sequence Node (\d+):/);
    const level = match ? Number(match[1]) : lastLevel + 1;
    lastLevel = level;
    if (!byLevel.has(level)) byLevel.set(level, []);
    byLevel.get(level)!.push(buff);
  }
  return Array.from(byLevel.entries())
    .sort(([a], [b]) => a - b)
    .map(([level, levelBuffs]) => ({ level, buffs: levelBuffs, icon: levelBuffs.find((b) => b.icon)?.icon }));
}

export function isChainBuffEnabled(config: ResonanceChainConfig | null | undefined, key: string): boolean {
  return config?.[key]?.isEnabled ?? false;
}

export function isChainGroupEnabled(group: ResonanceChainGroup, config: ResonanceChainConfig | null | undefined): boolean {
  return group.buffs.some((b) => isChainBuffEnabled(config, b.key) || b.alwaysEnabled);
}

/**
 * Highest level such that every group from the first up to it is on. The
 * track is a layer over the per-buff toggles (no separate "level" field), so
 * this stays correct with gaps from before the track existed.
 */
export function currentChainLevel(groups: ResonanceChainGroup[], config: ResonanceChainConfig | null | undefined): number {
  let level = 0;
  for (const group of groups) {
    if (!isChainGroupEnabled(group, config)) break;
    level = group.level;
  }
  return level;
}

/**
 * Adds the disables for everything an enabled chain buff is mutually
 * exclusive with (e.g. Lupa's Sequence 3 superseding her own inherent self
 * buffs), so both land in one `setCharacterData` call. The caller's own
 * resonanceChains entries (which may carry `stacks`) are kept as they are.
 */
export function withMutualExclusionDisables(
  resonanceChainUpdates: Record<string, ResonanceChainUpdate>,
  buffs: ResonanceChainBuffDef[],
): CategoryToggleUpdates {
  const merged: CategoryToggleUpdates = { resonanceChains: { ...resonanceChainUpdates } };
  for (const [key, update] of Object.entries(resonanceChainUpdates)) {
    if (!update.isEnabled) continue;
    const def = buffs.find((b) => b.key === key);
    const toggle = buildBuffToggleUpdate("resonanceChains", key, true, def?.mutuallyExclusiveWith);
    for (const category of Object.keys(toggle) as (keyof CategoryToggleUpdates)[]) {
      for (const [disabledKey, disabledUpdate] of Object.entries(toggle[category] ?? {})) {
        if (category === "resonanceChains" && disabledKey === key) continue;
        merged[category] = { ...(merged[category] ?? {}), [disabledKey]: disabledUpdate };
      }
    }
  }
  return merged;
}

/** What clicking a node on the track does: every level up to `level` on, every later one off (always-on buffs stay on). */
export function chainLevelUpdates(groups: ResonanceChainGroup[], level: number): Record<string, ResonanceChainUpdate> {
  const updates: Record<string, ResonanceChainUpdate> = {};
  for (const group of groups) {
    const shouldEnable = group.level <= level;
    for (const buff of group.buffs) {
      if (buff.alwaysEnabled && !shouldEnable) continue;
      updates[buff.key] = { isEnabled: shouldEnable };
    }
  }
  return updates;
}

/** A stacked buff's stacks as Max all sets them: the realistic max. */
export function realisticChainStacks(buff: ResonanceChainBuffDef): number {
  return getRealisticMaxStacks(Number(buff.maxStacks) || 0, buff.realisticMaxStacks);
}

/**
 * The store update that switches on the next sequence level (the first
 * level not yet on, as the track counts it), leaving every other level as
 * it is. Stacked buffs get their realistic max, as Max all does, since that's
 * how the node is normally played. Null when every level is already on.
 */
export function nextChainLevelUpdates(
  buffs: ResonanceChainBuffDef[],
  config: ResonanceChainConfig | null | undefined,
): { level: number; updates: CategoryToggleUpdates } | null {
  const groups = groupChainBuffs(buffs);
  const next = groups.find((group) => !isChainGroupEnabled(group, config));
  if (!next) return null;
  const updates: Record<string, ResonanceChainUpdate> = {};
  for (const buff of next.buffs) {
    updates[buff.key] = buff.hasStacks ? { isEnabled: true, stacks: realisticChainStacks(buff) } : { isEnabled: true };
  }
  return { level: next.level, updates: withMutualExclusionDisables(updates, buffs) };
}

/**
 * A copy of a character record with toggle updates merged in, the way the
 * store's `setCharacterData` merges them (each entry's other fields, such as
 * stacks, kept). The record itself is never changed.
 */
export function applyToggleUpdates<T extends Record<string, any>>(record: T, updates: CategoryToggleUpdates): T {
  const next: Record<string, any> = { ...record };
  for (const [category, entries] of Object.entries(updates)) {
    const current: Record<string, any> = record?.[category] ?? {};
    const merged: Record<string, any> = { ...current };
    for (const [key, update] of Object.entries(entries ?? {})) merged[key] = { ...(current[key] ?? {}), ...update };
    next[category] = merged;
  }
  return next as T;
}
