import { transformPersistedStores, type Migration } from "../types";

/**
 * Jinhsi had two attacks under one key, `HeavyAttackDMG`: "Heavy Attack DMG"
 * (Basic) and "Incarnation - Heavy Attack DMG" (Forte Circuit). Damage and
 * rotations told them apart by group, but frame data (rotation timing) and
 * translated names are looked up by key alone, so the Forte one is now
 * `IncarnationHeavyAttackDMG`.
 *
 * `HeavyAttackDMG` is also a key of many other characters, so unlike v10's
 * rename this never renames the bare string: only Jinhsi's Forte Circuit
 * attack, wherever saved data points at it:
 * - rotation actions `{ key, type: "forteCircuit" }` under `characters.Jinhsi`
 *   (her rotations, and the copies inside `builds[]`);
 * - optimizer / live result bar targets `"Attack:forteCircuitAttacks|HeavyAttackDMG"`
 *   and pinned-attack ids `"forteCircuitAttacks|HeavyAttackDMG"` under Jinhsi;
 * - team rotation actions in a slot Jinhsi fills;
 * - the settings store's per-character maps for Jinhsi
 *   (`pinnedAttacksByCharacter`, `liveResultBarByCharacter`).
 */
export const JINHSI = "Jinhsi";
export const OLD_KEY = "HeavyAttackDMG";
export const NEW_KEY = "IncarnationHeavyAttackDMG";
const ACTION_TYPE = "forteCircuit";
const OLD_ID = `forteCircuitAttacks|${OLD_KEY}`;
const NEW_ID = `forteCircuitAttacks|${NEW_KEY}`;

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => !!value && typeof value === "object" && !Array.isArray(value);

/** Renames one rotation action in place when it's the Forte Circuit heavy attack. */
export function renameAction(action: unknown): void {
  if (isObject(action) && action.key === OLD_KEY && action.type === ACTION_TYPE) action.key = NEW_KEY;
}

/** Everything that's already Jinhsi's: actions, targets and pin ids, at any depth. */
function renameWithinJinhsi(value: unknown): unknown {
  if (typeof value === "string") {
    return value === `Attack:${OLD_ID}` ? `Attack:${NEW_ID}` : value === OLD_ID ? NEW_ID : value;
  }
  if (Array.isArray(value)) return value.map(renameWithinJinhsi);
  if (!isObject(value)) return value;
  renameAction(value);
  for (const key of Object.keys(value)) {
    const next = renameWithinJinhsi(value[key]);
    if (key === OLD_ID) {
      delete value[key];
      if (!(NEW_ID in value)) value[NEW_ID] = next;
    } else {
      value[key] = next;
    }
  }
  return value;
}

/** Team rotations: actions in a slot Jinhsi fills. */
export function renameTeamActions(team: unknown): void {
  if (!isObject(team) || !Array.isArray(team.characterIds) || !Array.isArray(team.actions)) return;
  const slots = new Set(team.characterIds.flatMap((id, slot) => (id === JINHSI ? [slot] : [])));
  if (!slots.size) return;
  for (const action of team.actions) {
    if (isObject(action) && slots.has(action.slot as number)) renameAction(action);
  }
}

/**
 * Pure JSON-string transform for any store shape this can see: the
 * `character` store, the `teamRotations` store, a single exported team, or
 * the settings store.
 */
export function renameJinhsiIncarnationHeavy(json: string): string {
  if (!json.includes(OLD_KEY) || !json.includes(JINHSI)) return json;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return json;
  }
  if (!isObject(data)) return json;

  if (isObject(data.characters) && data.characters[JINHSI]) {
    renameWithinJinhsi(data.characters[JINHSI]);
  }
  if (Array.isArray(data.teams)) data.teams.forEach(renameTeamActions);
  renameTeamActions(data);
  const config = isObject(data.config) ? data.config : data;
  for (const map of ["pinnedAttacksByCharacter", "liveResultBarByCharacter"]) {
    const byCharacter = config[map];
    if (isObject(byCharacter) && byCharacter[JINHSI]) renameWithinJinhsi(byCharacter[JINHSI]);
  }

  const next = JSON.stringify(data);
  return next === JSON.stringify(JSON.parse(json)) ? json : next;
}

const migration: Migration = {
  version: 11,
  description: "Rename Jinhsi's Forte Circuit heavy attack key (it shared HeavyAttackDMG with her Basic one)",
  transform: renameJinhsiIncarnationHeavy,
  up() {
    transformPersistedStores(renameJinhsiIncarnationHeavy);
    // The settings store isn't one of the user-data stores, but its
    // per-character pins and live result bar target can point at the attack.
    const raw = localStorage.getItem("settings");
    if (raw) {
      const next = renameJinhsiIncarnationHeavy(raw);
      if (next !== raw) localStorage.setItem("settings", next);
    }
  },
};

export default migration;
