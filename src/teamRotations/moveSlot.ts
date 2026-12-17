/**
 * Moving a character to another slot of a Team Rotation (issue #760).
 *
 * A team keeps its three characters in `characterIds`, each slot's pinned
 * build in `buildIds`, and every action names its character by `slot`. A move
 * reorders all three together, so each action stays with its character and
 * the team's damage doesn't change. Action order and ids are kept.
 *
 * Pure, no Vue/Pinia.
 */

type Slot = 0 | 1 | 2;

export interface MovableTeam<Action extends { slot: Slot }> {
  characterIds: (string | null)[];
  buildIds?: (string | null)[] | null;
  actions: Action[];
}

/** Old slot index → new slot index after moving `from` to `to` (the others shift). */
export function slotMoveMap(from: number, to: number, size = 3): number[] {
  const order = Array.from({ length: size }, (_, i) => i);
  const [moved] = order.splice(from, 1);
  order.splice(to, 0, moved);
  const map: number[] = [];
  order.forEach((oldIndex, newIndex) => {
    map[oldIndex] = newIndex;
  });
  return map;
}

/** The team's slot data with the character in `from` moved to `to`; null when nothing moves. */
export function moveTeamSlot<Action extends { slot: Slot }>(
  team: MovableTeam<Action>,
  from: number,
  to: number,
): { characterIds: (string | null)[]; buildIds: (string | null)[]; actions: Action[] } | null {
  const valid = (i: number) => Number.isInteger(i) && i >= 0 && i <= 2;
  if (!valid(from) || !valid(to) || from === to) {
    return null;
  }
  const map = slotMoveMap(from, to);
  const reorder = (values: (string | null)[]) => {
    const next: (string | null)[] = [null, null, null];
    for (let i = 0; i < 3; i++) next[map[i]] = values[i] ?? null;
    return next;
  };
  return {
    characterIds: reorder(team.characterIds),
    buildIds: reorder(team.buildIds ?? []),
    actions: team.actions.map((action) => ({ ...action, slot: map[action.slot] as Slot })),
  };
}
