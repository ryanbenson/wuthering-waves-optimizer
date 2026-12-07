/**
 * Review parsed weapon stats against host-supplied reference data.
 * No global game-data state, OCR, capture or inventory mutation.
 * A conflict is a review flag, never a replacement of the observation.
 */
export interface WeaponReference {
  rarity: number;
  mainStat?: string;
  levels?: Record<string, { attack: number; mainStatValue: number }>;
}

const CAPS = [20, 40, 50, 60, 70, 80, 90] as const;
const STAT_KEYS: Readonly<Record<string, string>> = {
  atk: "ATK", hp: "HP", def: "DEF", critrate: "CritRate",
  critdmg: "CritDMG", energyregen: "EnergyRegen",
};

export interface ObservedWeaponStats {
  level: number | null;
  maxLevel: number | null;
  attack: number | null;
  secondary: { label: string; value: number; percent: boolean } | null;
}

export type WeaponReferenceField = "level" | "attack" | "secondary";
/** Valid means checked against game rules for level, or against an exact reference
 * for attack/secondary. Not-observed means the field was not read; incomplete means
 * exactly one of level and cap was read and is individually legal. Unavailable means
 * an observed value cannot be checked against an exact, usable reference. */
export type WeaponReferenceStatus = "valid" | "mismatch" | "not-observed" | "incomplete" | "unavailable";
export interface WeaponReferenceReview {
  level: WeaponReferenceStatus;
  attack: WeaponReferenceStatus;
  secondary: WeaponReferenceStatus;
  /** Separate label/unit evidence: useful when the numeric reference is absent. */
  secondaryKind: WeaponReferenceStatus;
}

/** Only exact, possible ascension states have a reference row. */
export function weaponLevelKey(level: number, cap: number): string | null {
  const index = CAPS.findIndex(value => value === cap);
  if (index < 0 || !Number.isInteger(level) || level < 1 || level > cap) return null;
  const previous = CAPS[index - 1] ?? 1;
  if (level < previous) return null;
  return index > 0 && level === previous ? String(level) + "+" : String(level);
}

function own<T>(record: Record<string, T> | undefined, key: string): T | undefined {
  return record && Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

/** Reference display policy: nearest tenth of a percentage point. Not a claim that every game display uses this rounding. */
function displaySecondary(value: number): number {
  return Math.round(value * 1000 + 1e-9) / 10;
}

type WeaponLevelRow = NonNullable<WeaponReference["levels"]>[string];

function levelStatus(rarity: number, level: number | null, cap: number | null): WeaponReferenceStatus {
  const max = rarity === 1 || rarity === 2 ? 70 : 90;
  if (level !== null && (!Number.isInteger(level) || level < 1 || level > max)) {
    return "mismatch";
  }
  if (cap !== null && (!CAPS.some(value => value === cap) || cap > max)) {
    return "mismatch";
  }
  if (level === null && cap === null) return "not-observed";
  if (level === null || cap === null) return "incomplete";
  return weaponLevelKey(level, cap) === null ? "mismatch" : "valid";
}

function secondaryKindStatus(expectedStat: string | undefined, secondary: ObservedWeaponStats["secondary"]): WeaponReferenceStatus {
  if (secondary === null) return "not-observed";
  if (expectedStat === undefined || !Object.values(STAT_KEYS).includes(expectedStat)) {
    return "unavailable";
  }
  const label = secondary.label.toLowerCase().replace(/[^a-z]/g, "");
  return own(STAT_KEYS, label) === expectedStat && secondary.percent ? "valid" : "mismatch";
}

function attackStatus(attack: number | null, row: WeaponLevelRow | undefined): WeaponReferenceStatus {
  if (attack === null) return "not-observed";
  if (!Number.isSafeInteger(attack) || attack <= 0) return "mismatch";
  if (!row || !Number.isSafeInteger(row.attack) || row.attack <= 0) return "unavailable";
  return attack === row.attack ? "valid" : "mismatch";
}

function secondaryStatus(secondary: ObservedWeaponStats["secondary"], kind: WeaponReferenceStatus,
  row: WeaponLevelRow | undefined): WeaponReferenceStatus {
  if (secondary === null) return "not-observed";
  const { value, percent } = secondary;
  if (!Number.isFinite(value) || value <= 0 || (percent && value > 100) || kind === "mismatch") {
    return "mismatch";
  }
  if (kind !== "valid" || !row || !Number.isFinite(row.mainStatValue) ||
      row.mainStatValue <= 0 || row.mainStatValue > 1) {
    return "unavailable";
  }
  // Compare the displayed percentage; keep differences visible for review.
  const expected = displaySecondary(row.mainStatValue);
  return Math.abs(value - expected) <= 1e-6 ? "valid" : "mismatch";
}

/** Review only observed values. Never interpolate, coerce, fill or mutate data. */
export function reviewWeaponReference(reference: WeaponReference, observed: ObservedWeaponStats): WeaponReferenceReview {
  const { level, maxLevel, attack, secondary } = observed;
  const levelResult = levelStatus(reference.rarity, level, maxLevel);
  const key = levelResult === "valid" && level !== null && maxLevel !== null
    ? weaponLevelKey(level, maxLevel) : null;
  const row = key === null ? undefined : own(reference.levels, key);
  const kind = secondaryKindStatus(reference.mainStat, secondary);
  return {
    level: levelResult,
    attack: attackStatus(attack, row),
    secondary: secondaryStatus(secondary, kind, row),
    secondaryKind: kind,
  };
}

/** Project mismatches into field names. No flag does not mean reference validation succeeded. */
export function weaponReferenceFlags(reference: WeaponReference, observed: ObservedWeaponStats): WeaponReferenceField[] {
  const review = reviewWeaponReference(reference, observed);
  // Label/unit conflicts first, then level, attack and numeric secondary.
  const flags: WeaponReferenceField[] = [];
  if (review.secondaryKind === "mismatch") flags.push("secondary");
  if (review.level === "mismatch") flags.push("level");
  if (review.attack === "mismatch") flags.push("attack");
  if (review.secondary === "mismatch" && !flags.includes("secondary")) flags.push("secondary");
  return flags;
}
