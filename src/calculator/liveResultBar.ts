/**
 * Pure helpers for the Live Result Bar (Labs-flagged pinned summary strip —
 * see `CalculatorCommandBar.vue` / `CalculatorLiveResultDetail.vue`).
 *
 * Targets are encoded as the same `"Stat:key"` / `"Attack:group|key"` /
 * `"Rotation:id"` strings `CalculatorOptimizerTarget.vue` already uses, so a
 * character's declared default (or the bar's own picker) stays compatible
 * with the Optimizer's target vocabulary instead of inventing a second one.
 * Unlike the Optimizer (which re-derives a target's value per loadout via
 * `optimize()`), this resolves directly against the already-computed
 * `allDamages` / stat refs the rest of the calculator is already showing —
 * no recomputation.
 */

export const LIVE_RESULT_BAR_STAT_META: Record<
  string,
  { label: string; format: "int" | "percent" }
> = {
  totalHp: { label: "HP", format: "int" },
  totalAtk: { label: "ATK", format: "int" },
  totalDef: { label: "DEF", format: "int" },
  totalCritRate: { label: "Crit Rate", format: "percent" },
  totalCritDMG: { label: "Crit DMG", format: "percent" },
  energyRegen: { label: "Energy Regen", format: "percent" },
  // Added for the pinned-stat favorites strip (CalculatorLiveResultOverview.vue)
  // — these don't appear in DEFAULT_LIVE_RESULT_BAR_STATS or the Optimizer's
  // own Stat: target vocabulary, only in the panel's full 13-row grouping.
  basicAttackDmgBonus: { label: "Basic Attack DMG Bonus", format: "percent" },
  heavyAttackDmgBonus: { label: "Heavy Attack DMG Bonus", format: "percent" },
  resonanceSkillDmgBonus: {
    label: "Resonance Skill DMG Bonus",
    format: "percent",
  },
  resonanceLiberationDmgBonus: {
    label: "Resonance Liberation DMG Bonus",
    format: "percent",
  },
  // A character only ever shows one element's DMG bonus row (their own) —
  // this generic key stands in for whichever one that is, so pinning it
  // doesn't require a separate key per element. The caller resolves the
  // actual label/value from the character's element.
  elementDmgBonus: { label: "Element DMG Bonus", format: "percent" },
  healingBonus: { label: "Healing Bonus", format: "percent" },
  tuneBreakBoost: { label: "Tune Break Boost", format: "percent" },
};

export const DEFAULT_LIVE_RESULT_BAR_STATS = [
  "totalAtk",
  "totalCritRate",
  "totalCritDMG",
  "energyRegen",
];

// Preference order when a character hasn't declared `liveResultBarDefaultTarget`
// and has no saved rotation yet — picks the first group with any attacks.
// Exported for reuse by src/weapons/weaponImpact.ts, which needs the same
// "no saved rotation, pick a representative attack" fallback headlessly.
export const FALLBACK_ATTACK_GROUP_PRIORITY: LiveResultBarAttackGroup[] = [
  "liberationAttacks",
  "skillAttacks",
  "forteCircuitAttacks",
  "basicAttacks",
  "introAttacks",
  "tuneBreakAttacks",
  "outroAttacks",
];

export interface ResolvedLiveResultBarTarget {
  value: number;
  label: string;
}

export type LiveResultBarDamageType = "Normal" | "Average" | "Crit";

// Matches optimizer.ts's own two field maps (individual attacks vs.
// rotation aggregates use different field names for the same three modes).
export const ATTACK_DAMAGE_FIELD: Record<LiveResultBarDamageType, string> = {
  Normal: "totalDamage",
  Average: "avgDamage",
  Crit: "critDamage",
};
// Exported for src/calculator/rotationComparison.ts, which needs to pick the
// same damage-aggregation field a swap-impact estimate is compared against
// (Normal/Average/Crit) as whatever the user currently has the Live Result
// Bar showing for this character — not always "Average".
export const ROTATION_DAMAGE_FIELD: Record<LiveResultBarDamageType, string> = {
  Normal: "normalDamage",
  Average: "avgDamage",
  Crit: "critDamage",
};

/**
 * Turns a character's declared `liveResultBarDefaultTarget` into a target
 * string, given that character's currently saved rotations. A `"rotation"`
 * preference with no saved rotations yet resolves to `null` (nothing to
 * default to) rather than guessing a rotation that doesn't exist.
 */
export function buildLiveResultBarTarget(
  config: CharacterBasicInfo["liveResultBarDefaultTarget"] | undefined | null,
  rotations: Array<{ id: string }> | undefined | null,
): string | null {
  if (!config) return null;
  if (config.type === "rotation") {
    return rotations?.length ? `Rotation:${rotations[0].id}` : null;
  }
  return `Attack:${config.group}|${config.key}`;
}

/**
 * Cross-character fallback for when neither a character-declared default
 * nor a saved rotation is available — the first attack in the
 * highest-priority non-empty group, so every character shows *something*
 * rather than an empty bar on first load.
 */
export function fallbackLiveResultBarTarget(
  allDamages: Record<string, any> | null | undefined,
): string | null {
  for (const group of FALLBACK_ATTACK_GROUP_PRIORITY) {
    const list = allDamages?.[group];
    if (Array.isArray(list) && list.length) {
      return `Attack:${group}|${list[0].key}`;
    }
  }
  return null;
}

/**
 * The Live Result Bar's actual default-target policy: prefer this
 * character's declared default (`buildLiveResultBarTarget`); otherwise, if
 * the character has *any* saved rotation, default to the first one — a
 * rotation is a more meaningful headline number than a single attack, and
 * most characters never declare `liveResultBarDefaultTarget` at all, so
 * without this step almost every character with saved rotations would still
 * fall straight through to the generic attack fallback below. Only once
 * neither exists does this fall back to an attack.
 */
export function defaultLiveResultBarTarget(
  declared: CharacterBasicInfo["liveResultBarDefaultTarget"] | undefined | null,
  rotations: Array<{ id: string }> | undefined | null,
  allDamages: Record<string, any> | null | undefined,
): string | null {
  return (
    buildLiveResultBarTarget(declared, rotations) ??
    (rotations?.length ? `Rotation:${rotations[0].id}` : null) ??
    fallbackLiveResultBarTarget(allDamages)
  );
}

/**
 * Resolves a target string against already-computed data. Returns `null`
 * when the target can't be resolved yet (e.g. stale target after a
 * character switch, or data still loading) — callers should treat that as
 * "no value to show" rather than falling back silently, since a stale
 * resolution reads as more misleading than an empty state.
 */
export function resolveLiveResultBarTarget(
  target: string | null | undefined,
  allDamages: Record<string, any> | null | undefined,
  stats: Record<string, number>,
  damageType: LiveResultBarDamageType = "Average",
): ResolvedLiveResultBarTarget | null {
  if (!target) return null;
  const separatorIndex = target.indexOf(":");
  if (separatorIndex === -1) return null;
  const type = target.slice(0, separatorIndex);
  const rest = target.slice(separatorIndex + 1);

  if (type === "Stat") {
    if (!(rest in stats)) return null;
    return {
      value: stats[rest] ?? 0,
      label: LIVE_RESULT_BAR_STAT_META[rest]?.label ?? rest,
    };
  }

  if (type === "Attack") {
    const pipeIndex = rest.indexOf("|");
    if (pipeIndex === -1) return null;
    const group = rest.slice(0, pipeIndex);
    const key = rest.slice(pipeIndex + 1);
    const list = allDamages?.[group];
    if (!Array.isArray(list)) return null;
    const attack = list.find((a: any) => a?.key === key);
    if (!attack) return null;
    const field = ATTACK_DAMAGE_FIELD[damageType];
    const value =
      attack.damage?.[field] ??
      attack.damage?.healAmount ??
      attack.damage?.shieldAmount ??
      0;
    return { value, label: attack.label ?? key };
  }

  if (type === "Rotation") {
    const rotations = allDamages?.rotations;
    if (!Array.isArray(rotations)) return null;
    const rotation = rotations.find((r: any) => r?.id === rest);
    if (!rotation) return null;
    const field = ROTATION_DAMAGE_FIELD[damageType];
    return {
      value: rotation.damageAggregation?.[field] ?? 0,
      label: rotation.name ?? "Rotation",
    };
  }

  return null;
}

/**
 * Which attack-group key (if any) an `"Attack:group|key"` target belongs to
 * — used by the Attacks tab's accordion (CalculatorLiveResultAttacks.vue) to
 * auto-expand the group matching the user's current optimizer target on
 * open when the player hasn't saved a choice for it (ADR 0060). Built on
 * `attackIdForTarget` below. Non-Attack targets (Stat/Rotation) and
 * unparseable strings resolve to `null` — nothing to auto-expand.
 */
export function attackGroupForTarget(
  target: string | null | undefined,
): string | null {
  const id = attackIdForTarget(target);
  return id === null ? null : id.slice(0, id.indexOf("|"));
}

/**
 * The `group|key` part of an `"Attack:group|key"` target — the exact attack
 * the optimizer is targeting, so the Attacks tab can tag that row (and match
 * it against pinned attacks, which use the same `group|key` id; see
 * pinnedAttacks.ts). Non-Attack targets and unparseable strings resolve to
 * `null`.
 */
export function attackIdForTarget(
  target: string | null | undefined,
): string | null {
  if (!target) return null;
  const separatorIndex = target.indexOf(":");
  if (separatorIndex === -1) return null;
  const type = target.slice(0, separatorIndex);
  if (type !== "Attack") return null;

  const rest = target.slice(separatorIndex + 1);
  const pipeIndex = rest.indexOf("|");
  if (pipeIndex === -1) return null;

  return rest;
}

/**
 * The rotation id of a `"Rotation:<id>"` target, so the Rotations tab can
 * open and tag the rotation the optimizer is targeting (#734). Other
 * targets and empty ids resolve to `null`.
 */
export function rotationIdForTarget(
  target: string | null | undefined,
): string | null {
  if (!target?.startsWith("Rotation:")) return null;
  const id = target.slice("Rotation:".length);
  return id || null;
}
