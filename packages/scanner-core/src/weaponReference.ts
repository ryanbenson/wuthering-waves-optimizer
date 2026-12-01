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
 * for attack/secondary. Unavailable includes unsupported or malformed reference data.
 * Incomplete observations remain the parser's responsibility. */
export type WeaponReferenceStatus = "valid" | "mismatch" | "not-observed" | "unavailable";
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

/** Review only observed values. Never interpolate, coerce, fill or mutate data. */
export function reviewWeaponReference(reference: WeaponReference, observed: ObservedWeaponStats): WeaponReferenceReview {
  const { level, maxLevel, attack, secondary } = observed;
  const key = level === null || maxLevel === null ? null : weaponLevelKey(level, maxLevel);
  const invalidLevel = (level !== null && (!Number.isInteger(level) || level < 1 || level > 90)) ||
    (maxLevel !== null && (!CAPS.some(cap => cap === maxLevel) ||
      ((reference.rarity === 1 || reference.rarity === 2) && maxLevel > 70))) ||
    (level !== null && maxLevel !== null && key === null) ||
    ((reference.rarity === 1 || reference.rarity === 2) && level !== null && level > 70);
  const levelStatus: WeaponReferenceStatus = invalidLevel ? "mismatch" : key === null ? "not-observed" : "valid";
  const row = levelStatus === "valid" && key !== null ? own(reference.levels, key) : undefined;
  const expectedStat = reference.mainStat;
  const knownStat = typeof expectedStat === "string" && Object.values(STAT_KEYS).includes(expectedStat);
  const kind: WeaponReferenceStatus = secondary === null ? "not-observed" : !knownStat ? "unavailable" :
    own(STAT_KEYS, secondary.label.toLowerCase().replace(/[^a-z]/g, "")) === expectedStat && secondary.percent ? "valid" : "mismatch";
  const attackStatus: WeaponReferenceStatus = attack === null ? "not-observed" :
    !Number.isSafeInteger(attack) || attack <= 0 ? "mismatch" :
    !row || !Number.isSafeInteger(row.attack) || row.attack <= 0 ? "unavailable" : attack === row.attack ? "valid" : "mismatch";
  let secondaryStatus: WeaponReferenceStatus = "unavailable";
  if (secondary === null) secondaryStatus = "not-observed";
  else if (!Number.isFinite(secondary.value) || secondary.value <= 0 || (secondary.percent && secondary.value > 100) || kind === "mismatch") secondaryStatus = "mismatch";
  else if (kind === "valid" && row && Number.isFinite(row.mainStatValue) && row.mainStatValue > 0 && row.mainStatValue <= 1) {
    // Compare the displayed percentage; keep differences visible for review.
    const expected = displaySecondary(row.mainStatValue);
    secondaryStatus = Math.abs(secondary.value - expected) <= 1e-6 ? "valid" : "mismatch";
  }
  return { level: levelStatus, attack: attackStatus, secondary: secondaryStatus, secondaryKind: kind };
}

/** Project mismatches into field names. No flag does not mean reference validation succeeded. */
export function weaponReferenceFlags(reference: WeaponReference, observed: ObservedWeaponStats): WeaponReferenceField[] {
  const review = reviewWeaponReference(reference, observed);
  // Preserve old ordering for label/unit conflicts, then level, attack, numeric secondary.
  const flags: WeaponReferenceField[] = [];
  if (review.secondaryKind === "mismatch") flags.push("secondary");
  if (review.level === "mismatch") flags.push("level");
  if (review.attack === "mismatch") flags.push("attack");
  if (review.secondary === "mismatch" && !flags.includes("secondary")) flags.push("secondary");
  return flags;
}
