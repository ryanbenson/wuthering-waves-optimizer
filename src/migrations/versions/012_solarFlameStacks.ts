import { transformPersistedStores, type Migration } from "../types";

/**
 * Solar Flame's two passive effects were on/off with one large value. In the
 * game they stack up to 4 times (#862), so they now have stacks. "On" used to
 * mean the whole bonus, but saved data has no stack count for them, which
 * would now read as 0 stacks: no bonus at all. This gives switched-on effects
 * the full 4 stacks. Switched-off effects, and ones with a stack count, stay
 * as they are.
 *
 * Weapons of other types share the `OathofTideHuntersATK` key and don't stack,
 * so only characters who use pistols are touched. The settings of a weapon
 * someone has switched away from stay saved, so this doesn't check which
 * weapon is equipped.
 */
const PASSIVE_KEYS = ["OathofTideHuntersATK", "OathofTideHuntersHeavy"];
const STACKS = 4;

/** Everyone who could have Solar Flame equipped before this version. */
export const PISTOL_CHARACTERS = [
  "Aalto",
  "Carlotta",
  "Chixia",
  "Ciaccona",
  "Galbrena",
  "Lily",
  "Lucy",
  "Lynae",
  "Mortefi",
  "Rebecca",
];

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => !!value && typeof value === "object" && !Array.isArray(value);

/** Fills in missing stacks in every `weaponPassives` map at any depth: the character, `builds[]` and rotation overrides. */
export function addSolarFlameStacks(value: unknown): void {
  if (Array.isArray(value)) {
    value.forEach(addSolarFlameStacks);
    return;
  }
  if (!isObject(value)) return;
  if (isObject(value.weaponPassives)) {
    for (const key of PASSIVE_KEYS) {
      const entry = value.weaponPassives[key];
      if (isObject(entry) && entry.isEnabled === true && entry.stacks == null) entry.stacks = STACKS;
    }
  }
  Object.values(value).forEach(addSolarFlameStacks);
}

/** Team rotations: actions in a slot a pistol character fills. */
export function addTeamSolarFlameStacks(team: unknown): void {
  if (!isObject(team) || !Array.isArray(team.characterIds) || !Array.isArray(team.actions)) return;
  const characterIds = team.characterIds;
  for (const action of team.actions) {
    if (isObject(action) && PISTOL_CHARACTERS.includes(characterIds[action.slot as number])) addSolarFlameStacks(action);
  }
}

/** Pure JSON-string transform for the `character` and `teamRotations` stores. */
export function migrateSolarFlameStacks(json: string): string {
  if (!PASSIVE_KEYS.some((key) => json.includes(key))) return json;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return json;
  }
  if (!isObject(data)) return json;
  const before = JSON.stringify(data);
  if (isObject(data.characters)) {
    for (const id of PISTOL_CHARACTERS) addSolarFlameStacks(data.characters[id]);
  }
  if (Array.isArray(data.teams)) data.teams.forEach(addTeamSolarFlameStacks);
  const next = JSON.stringify(data);
  return next === before ? json : next;
}

const migration: Migration = {
  version: 12,
  description: "Give switched-on Solar Flame effects their full 4 stacks (they had no stacks before)",
  transform: migrateSolarFlameStacks,
  up() {
    transformPersistedStores(migrateSolarFlameStacks);
  },
};

export default migration;
