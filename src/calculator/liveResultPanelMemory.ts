/**
 * Pure helpers for the Full breakdown panel's per-character memory (#734,
 * extending ADR 0060): which tab is open, and which rotations in the
 * Rotations tab are open.
 *
 * Persisted shapes, both inside the free-form `settingsStore.config` (not
 * migrated, so readers ignore anything malformed, ADR 0058):
 * - `liveResultDetailTabByCharacter[character]` — "overview" | "attacks" | "rotations".
 * - `rotationsOpenByCharacter[character]` — `{ [rotationId]: boolean }`.
 *   Only rotations the user opened or closed get a key (Expand all /
 *   Collapse all save every rotation); the rest fall back to the default
 *   (the first rotation and the optimizer's target rotation open).
 *
 * Callers write the whole next config via `setConfig`, like pinnedAttacks.ts.
 */

type Config = Record<string, any> | null | undefined;

export const DETAIL_TABS = ["overview", "attacks", "rotations"] as const;
export type DetailTab = (typeof DETAIL_TABS)[number];

/** The tab saved for `character`; Overview when nothing valid is saved. */
export function resolveDetailTab(config: Config, character: string): DetailTab {
  const saved = config?.liveResultDetailTabByCharacter?.[character];
  return (DETAIL_TABS as readonly unknown[]).includes(saved) ? (saved as DetailTab) : "overview";
}

/** Next settings config with `tab` saved for `character`; doesn't touch the store. */
export function withDetailTab(config: Config, character: string, tab: DetailTab): Record<string, any> {
  const current = config ?? {};
  const byCharacter = current.liveResultDetailTabByCharacter;
  return {
    ...current,
    liveResultDetailTabByCharacter: {
      ...(byCharacter && typeof byCharacter === "object" ? byCharacter : {}),
      [character]: tab,
    },
  };
}

/**
 * Whether a rotation is open: the user's saved choice for this character
 * when there is one, otherwise open for the first rotation in the list or
 * the optimizer's target rotation. A saved "closed" wins over both.
 */
export function isRotationOpen(
  config: Config,
  character: string,
  rotationId: string,
  defaults: { isFirst: boolean; targetRotationId: string | null },
): boolean {
  const saved = config?.rotationsOpenByCharacter?.[character]?.[rotationId];
  if (typeof saved === "boolean") return saved;
  return defaults.isFirst || rotationId === defaults.targetRotationId;
}

/** Next settings config with the given rotations saved as open/closed for `character`. */
export function withRotationsOpen(
  config: Config,
  character: string,
  rotationIds: string[],
  open: boolean,
): Record<string, any> {
  const current = config ?? {};
  const byCharacter = current.rotationsOpenByCharacter;
  const all = byCharacter && typeof byCharacter === "object" ? byCharacter : {};
  const saved = all[character];
  const forChar: Record<string, boolean> = { ...(saved && typeof saved === "object" ? saved : {}) };
  for (const id of rotationIds) forChar[id] = open;
  return {
    ...current,
    rotationsOpenByCharacter: { ...all, [character]: forChar },
  };
}
