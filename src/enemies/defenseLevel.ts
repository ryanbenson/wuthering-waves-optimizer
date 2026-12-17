import { DEFAULT_ENEMY_BASE_DEF } from "@wutheringtools/formulas";

/**
 * Enemy Defense Levels (#791): the number the game shows by a boss's HP bar.
 * Builds store the base DEF itself, not the level, so saved numbers don't
 * depend on what each level is taken to mean here.
 *
 * Level 1 (base DEF up to 200) has no button: no released enemy uses it and
 * its exact value isn't known. Custom covers it until then.
 */
export const DEFENSE_LEVEL_OPTIONS = [
  { level: 2, baseDef: DEFAULT_ENEMY_BASE_DEF },
  { level: 3, baseDef: 1600 },
] as const;

/** A saved base DEF, or 800 for builds saved before the setting existed. Zero is a real value. */
export function resolveEnemyBaseDef(value: unknown): number {
  if (value === null || value === undefined || value === "") return DEFAULT_ENEMY_BASE_DEF;
  const baseDef = Number(value);
  return Number.isFinite(baseDef) && baseDef >= 0 ? baseDef : DEFAULT_ENEMY_BASE_DEF;
}

/** The Defense Level the game shows for a base DEF. */
export function getDefenseLevel(baseDef: number): 1 | 2 | 3 {
  if (baseDef <= 200) return 1;
  return baseDef <= 800 ? 2 : 3;
}
