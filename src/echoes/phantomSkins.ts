/**
 * A Phantom echo is the regular echo with a skin on (ADR 0071). Both versions
 * keep their own registry entry and saved key (`Crownless` /
 * `PhantomCrownless`), so nothing saved needs migrating. Anything that
 * *compares* echoes must go through `baseEchoKey` / `isSameEcho`; anything
 * that only shows one uses the saved key as is.
 *
 * Pure: no Vue or Pinia, safe for workers. Enemy keys (`phantomDreamless`)
 * are a separate list and never go through here.
 */
import { mainEchoesData, type Echo } from "./index";
import {
  getMainEchoBuffs,
  type MainEchoBuffState,
  type MainEchoState,
  type OptimizerMainEchoBuffEntry,
} from "./mainEchoBuffs";

const PHANTOM_PREFIX = "Phantom";

/** Phantoms whose regular version isn't just their key without "Phantom". */
const BASE_KEY_OVERRIDES: Record<string, string> = {
  PhantomKronaclaw: "ReminiscenceKronaclaw",
};

const baseByPhantom = new Map<string, string>();
const phantomByBase = new Map<string, string>();
for (const key of Object.keys(mainEchoesData)) {
  if (!key.startsWith(PHANTOM_PREFIX)) continue;
  const base = BASE_KEY_OVERRIDES[key] ?? key.slice(PHANTOM_PREFIX.length);
  if (!mainEchoesData[base]) continue;
  baseByPhantom.set(key, base);
  phantomByBase.set(base, key);
}

/** The regular echo's key, for either version. Unknown keys come back unchanged. */
export function baseEchoKey<T extends string | null | undefined>(key: T): T | string {
  return baseByPhantom.get(key as string) ?? key;
}

export function isPhantomSkin(key: string | null | undefined): boolean {
  return baseByPhantom.has(key as string);
}

export function hasPhantomSkin(key: string | null | undefined): boolean {
  return phantomByBase.has(baseEchoKey(key) as string);
}

/** The key for this echo with the skin on or off. Unchanged when it has no skin. */
export function withPhantomSkin(key: string, isOn: boolean): string {
  const base = baseEchoKey(key);
  return isOn ? (phantomByBase.get(base) ?? base) : base;
}

/** The same echo's key with the other skin, or null when it has none. */
export function otherSkinKey(key: string | null | undefined): string | null {
  if (!key) return null;
  return baseByPhantom.get(key) ?? phantomByBase.get(key) ?? null;
}

export function isSameEcho(a: string | null | undefined, b: string | null | undefined): boolean {
  return Boolean(a && b) && baseEchoKey(a) === baseEchoKey(b);
}

/** Drops keys that repeat an earlier echo with a different skin. */
export function dedupeEchoKeys(keys: readonly string[]): string[] {
  const seen = new Set<string>();
  return keys.filter((key) => {
    const base = baseEchoKey(key);
    if (seen.has(base)) return false;
    seen.add(base);
    return true;
  });
}

/**
 * Every echo to offer in a picker: one entry each, without the Phantom ones.
 * `current` keeps the version already chosen, for selects that need the
 * chosen value to be one of their options.
 */
export function pickableEchoes(current?: string | null): Echo[] {
  const chosen = isPhantomSkin(current) ? baseEchoKey(current) : null;
  return Object.values(mainEchoesData)
    .filter((echo) => !baseByPhantom.has(echo.key))
    .map((echo) => (echo.key === chosen ? mainEchoesData[current!] : echo));
}

/**
 * A main echo buff's key on the other version. An echo with one unnamed buff
 * saves it under the echo's own key (`getMainEchoBuffs`), so the key differs
 * between versions; named buffs share theirs.
 */
export function buffKeyForSkin(buffKey: string, from: string, to: string): string {
  return buffKey === from ? to : buffKey;
}

/**
 * Settings saved for this echo, looked up by either version's key: the exact
 * key first, then the other skin's.
 */
export function pickBySkin<T>(byEchoKey: Record<string, T> | null | undefined, key: string | null | undefined): T | undefined {
  if (!byEchoKey || !key) return undefined;
  const own = byEchoKey[key];
  if (own !== undefined) return own;
  const other = otherSkinKey(key);
  return other ? byEchoKey[other] : undefined;
}

/**
 * The key to save when an echo is picked as an optimizer main echo. Its buff
 * settings are saved per key, so if only the Phantom version has any (from
 * when pickers listed both), that version is kept and its settings with it.
 */
export function optimizerMainEchoKey(
  picked: string,
  mainEchoBuffs: Record<string, OptimizerMainEchoBuffEntry> | null | undefined,
): string {
  const other = otherSkinKey(picked);
  return other && !mainEchoBuffs?.[picked] && mainEchoBuffs?.[other] ? other : picked;
}

/**
 * The change to a character's `mainEcho` when its skin switches: the new key,
 * plus its buff settings saved under the new version's buff keys. Without
 * this, switching skins would turn those buffs off.
 *
 * `keepExisting` leaves a buff alone if the new version already has a
 * setting for it.
 */
export function switchMainEchoSkin(
  mainEcho: MainEchoState | null | undefined,
  to: string,
  { keepExisting = false } = {},
): { echo: string; buffs?: Record<string, MainEchoBuffState> } {
  const from = mainEcho?.echo;
  if (!from || from === to || !isSameEcho(from, to)) return { echo: to };
  const buffs: Record<string, MainEchoBuffState> = {};
  // Saved per-buff settings only; the older single isEnabled/stacks shape
  // has no buff keys and already applies to either version.
  if (mainEcho.buffs && Object.keys(mainEcho.buffs).length > 0) {
    for (const buff of getMainEchoBuffs(mainEchoesData[from])) {
      const nextKey = buffKeyForSkin(buff.key, from, to);
      if (nextKey === buff.key) continue;
      if (keepExisting && mainEcho.buffs[nextKey]) continue;
      const state = mainEcho.buffs[buff.key];
      if (state || mainEcho.buffs[nextKey]) buffs[nextKey] = { isEnabled: false, stacks: 0, ...state };
    }
  }
  return Object.keys(buffs).length > 0 ? { echo: to, buffs } : { echo: to };
}

/**
 * Follows an inventory echo's skin switch into every character and build
 * wearing it. Mutates `characters` (call inside a store patch).
 */
export function switchEquippedEchoSkin(
  characters: Record<string, any> | null | undefined,
  echoId: string,
  to: string,
): void {
  for (const character of Object.values(characters ?? {})) {
    for (const record of [character, ...(character?.builds ?? [])]) {
      const slots = Object.entries(record?.echoes ?? {}) as Array<[string, { echoId?: string; echo?: string } | null]>;
      for (const [index, slot] of slots) {
        if (slot?.echoId !== echoId) continue;
        // Slots normally only point at the inventory; image imports also copy the echo.
        if (isSameEcho(slot.echo, to)) slot.echo = to;
        if (Number(index) !== 0 || !isSameEcho(record.mainEcho?.echo, to)) continue;
        const { echo, buffs } = switchMainEchoSkin(record.mainEcho, to);
        record.mainEcho.echo = echo;
        if (buffs) record.mainEcho.buffs = { ...record.mainEcho.buffs, ...buffs };
      }
    }
  }
}

/** An owned echo whose skin an import changes, and the version it becomes. */
export interface SkinUpdate {
  echoId: string;
  echo: string;
}

/**
 * Pairs scanned echoes with the owned ones they match, one owned echo each.
 * Copies with the same skin are paired first, so owning both versions never
 * switches either.
 */
export function matchOwnedEchoes<S extends { echo?: unknown }, O extends { echoId: string; echo?: unknown }>(
  scanned: readonly S[],
  owned: Iterable<O>,
  identityOf: (echo: S | O) => string,
): Map<S, { echoId: string; skinUpdate: SkinUpdate | null }> {
  const ownedByIdentity = new Map<string, O[]>();
  for (const echo of owned) {
    const key = identityOf(echo);
    const list = ownedByIdentity.get(key);
    if (list) list.push(echo);
    else ownedByIdentity.set(key, [echo]);
  }
  const matches = new Map<S, { echoId: string; skinUpdate: SkinUpdate | null }>();
  for (const sameSkinOnly of [true, false]) {
    for (const echo of scanned) {
      if (matches.has(echo)) continue;
      const candidates = ownedByIdentity.get(identityOf(echo));
      const index = candidates?.findIndex((own) => !sameSkinOnly || own.echo === echo.echo) ?? -1;
      if (!candidates || index < 0) continue;
      const [own] = candidates.splice(index, 1);
      matches.set(echo, {
        echoId: own.echoId,
        skinUpdate:
          own.echo !== echo.echo && typeof echo.echo === "string" ? { echoId: own.echoId, echo: echo.echo } : null,
      });
    }
  }
  return matches;
}
