---
status: accepted
date: 2026-12-06
tags: [buffs, components, persistence, characters]
supersedes: [59]
---

# 63. Saved teams per character

## Context

A character has one team on the Team Buffs tab: two teammate slots and the team buffs turned on, stored in `characters[id].teamBuffs`. Players switch between setups for the same character, such as a hypercarry team and a budget team, or one teammate's two modes (Denia), and had to rebuild the team by hand each time (issue #756). `teamBuffs` is build data (`src/characters/buildFields.ts`), so each build holds one team, and the calculator reads it directly.

## Decision

1. **A team list per character, shared by every build.** `characters[id].savedTeams` is `[{ id, name, createdAt, updatedAt, team }]`, where `team` is `{ selectedCharacter1, selectedCharacter2, buffs }`. It's in `SHARED_FIELD_KEYS`, so builds don't copy it. Which team a build uses is `activeTeamId`, which is build data like any other field. The view toggles (`hideUnused`, `hideImpossible`) aren't part of a team, and applying a team keeps them.
2. **The calculator keeps reading the live `teamBuffs`.** Saving and applying copy between the live team and the list (`src/characters/savedTeams.ts`), so no calculation code changes.
3. **The current saved team stays in step with the live one.** The character store copies the live team into the active saved team after every team change (`setCharacterData` with `teamBuffs`, `removeTeamBuffKeys`), whichever UI made it. There's no "unsaved changes" state for a saved team.
4. **A different team is never written into a saved one.** A team is identified by its id, not by who's in it: the same teammates with other buffs are another team. Applying a team, using a recommended team and Reset all (`clearAllTeamBuffs`) all switch away from the current saved team first. Using a recommended team or Reset all while a saved team is current starts an **Unsaved team** and says the saved team wasn't changed. Applying a saved team when the current team is unsaved and not empty asks first: Save first, Discard or Cancel.
5. **Switching builds brings in the latest version.** `equipBuild` reapplies the build's saved team (it may have changed under another build). If that team no longer exists (deleted, or a build imported from another device), the build falls back to an unsaved team with its buffs as they were.
6. **Deleting a team never removes buffs.** The live team stays on as an unsaved team, and every build that used it switches to unsaved.
7. **No migration.** Both fields are optional; a missing list is empty and a missing `activeTeamId` is an unsaved team. Existing teams show as Unsaved team, unchanged.

**Addendum 2026-12-07 (issue #758):** a **New team** button sits next to Reset all. Both empty the team (keeping the view toggles) and leave any saved team unchanged; New team asks Save first / Discard / Cancel like applying a team, where Reset all is a plain confirm. Both stay: one is for starting another team, the other for clearing the current setup. An unsaved team with nothing on shows no team name at all, rather than "Unsaved team".

## Consequences

- Pros: switching setups is one click, saved teams work from any build, and nothing is lost without the player being asked or told.
- Cons: two builds using the same team share every change to it. Teammates' sequence and Sig for recommended teams (ADR 0059's `teammateCopies`) stay global, not per team. Build export carries only `activeTeamId`, not the team. v3 UI only; classic edits still sync to the current team but classic has no team controls.

## Guidance

- Any new action that changes `teamBuffs` must go through `setCharacterData` or call `syncActiveTeam`, and anything that replaces the team with a different one must call `detachTeam` first.
- Keep preferences out of `TeamSetup`; add new view toggles beside `hideUnused`, not inside a team.
- The My teams preview shows buff and stat names only, never values, so it can't disagree with the calculator.

## Related

- ADR [0059](./0059-recommended-team-typical-buffs.md) (recommended teams; using one now starts an unsaved team).
- ADR [0017](./0017-team-buffs-workspace-redesign.md), [0033](./0033-team-buffs-summary-grouping-and-hide-impossible.md) (Team Buffs workspace).
- Issue #278 / `docs/src-stores.md` (multiple builds).
