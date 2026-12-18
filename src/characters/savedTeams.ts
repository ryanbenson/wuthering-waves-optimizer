/**
 * Saved teams (issue #756, ADR 0063): a character's named Team Buffs setups.
 *
 * A team is the part of `characters[id].teamBuffs` that describes who's on
 * the team and which of their buffs are on: both teammate slots and the
 * `buffs` map. The tab's view toggles (`hideUnused`, `hideImpossible`) are
 * preferences, not part of a team, so they never go into one and applying a
 * team leaves them as they are.
 *
 * Pure, no Vue/Pinia — used by the character store and the Team Buffs tab.
 */

export interface TeamSetup {
  selectedCharacter1: string | null;
  selectedCharacter2: string | null;
  buffs: Record<string, Record<string, unknown>>;
}

export interface SavedTeam {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  team: TeamSetup;
}

type StoredTeamBuffs = {
  selectedCharacter1?: string | null;
  selectedCharacter2?: string | null;
  buffs?: Record<string, Record<string, unknown>>;
  [key: string]: unknown;
} | null | undefined;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

/** The team part of a stored `teamBuffs`, deep-cloned. */
export function teamFromTeamBuffs(teamBuffs: StoredTeamBuffs | TeamSetup): TeamSetup {
  return {
    selectedCharacter1: teamBuffs?.selectedCharacter1 ?? null,
    selectedCharacter2: teamBuffs?.selectedCharacter2 ?? null,
    buffs: clone(teamBuffs?.buffs ?? {}),
  };
}

/**
 * A full `teamBuffs` value with `team` in place of the current team, keeping
 * the current view toggles. Replaces `buffs` whole, so buffs from the
 * previous team don't carry over.
 */
export function teamBuffsWithTeam(current: StoredTeamBuffs, team: TeamSetup): Record<string, unknown> {
  const { selectedCharacter1: _1, selectedCharacter2: _2, buffs: _b, ...preferences } = current ?? {};
  return { ...clone(preferences), ...teamFromTeamBuffs(team) };
}

/** True when no teammate is picked and no buff is turned on. */
export function isTeamEmpty(team: TeamSetup): boolean {
  if (team.selectedCharacter1 || team.selectedCharacter2) {
    return false;
  }
  return !Object.values(team.buffs ?? {}).some((entry) => entry?.isEnabled === true);
}

/** "Zhezhi · Shorekeeper", from display names; empty when nobody is picked. */
export function defaultTeamName(memberNames: (string | null | undefined)[]): string {
  return memberNames.filter(Boolean).join(" · ");
}

/** A saved team list read defensively: anything malformed is dropped. */
export function readSavedTeams(value: unknown): SavedTeam[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(
    (entry): entry is SavedTeam =>
      Boolean(entry) &&
      typeof entry.id === "string" &&
      typeof entry.name === "string" &&
      Boolean(entry.team) &&
      typeof entry.team === "object",
  );
}

export interface PreviewBuffDef {
  key: string;
  name: string;
  alwaysEnabled?: boolean;
  modifiers?: { modifier?: string }[];
}

export interface TeamPreviewGroup {
  id: string;
  label: string;
  memberKey: string | null;
  entries: { key: string; name: string; stats: string[] }[];
}

/**
 * A saved team's buffs grouped by where they come from (teammate 1,
 * teammate 2, echoes, weapons), for the My teams preview. Buff and stat
 * names only: no values, so nothing here can disagree with the calculator.
 * Mirrors the Active buffs tray: always-on buffs count as on.
 */
export function groupTeamPreview(
  team: TeamSetup,
  sources: {
    buffsByCharacter: Record<string, PreviewBuffDef[]>;
    echoBuffs: PreviewBuffDef[];
    weaponBuffs: PreviewBuffDef[];
    displayName: (characterKey: string) => string;
    modifierLabel: (modifier: string) => string;
    /** Screen text in the language showing; English when left out. */
    echoLabel?: string;
    weaponLabel?: string;
    buffName?: (def: PreviewBuffDef, groupId: string, memberKey: string | null) => string;
  },
): TeamPreviewGroup[] {
  const isOn = (def: PreviewBuffDef) => def.alwaysEnabled === true || team.buffs?.[def.key]?.isEnabled === true;
  const entriesFor = (defs: PreviewBuffDef[], groupId: string, memberKey: string | null = null) =>
    defs.filter(isOn).map((def) => ({
      key: def.key,
      name: sources.buffName ? sources.buffName(def, groupId, memberKey) : def.name,
      stats: [
        ...new Set(
          (def.modifiers ?? [])
            .map((m) => m.modifier)
            .filter((m): m is string => Boolean(m))
            .map(sources.modifierLabel),
        ),
      ],
    }));
  const member = (id: string, key: string | null): TeamPreviewGroup => ({
    id,
    label: key ? sources.displayName(key) : "",
    memberKey: key,
    entries: key ? entriesFor(sources.buffsByCharacter[key] ?? [], id, key) : [],
  });
  return [
    member("team1", team.selectedCharacter1),
    member("team2", team.selectedCharacter2),
    { id: "echo", label: sources.echoLabel ?? "Echo Buffs", memberKey: null, entries: entriesFor(sources.echoBuffs, "echo") },
    { id: "weapon", label: sources.weaponLabel ?? "Weapon Buffs", memberKey: null, entries: entriesFor(sources.weaponBuffs, "weapon") },
  ].filter((group) => group.entries.length > 0);
}
