# Architecture Decision Records (ADRs)

Short, immutable records of **important** technical and product decisions. Written so both humans and coding agents can apply them without re-deriving the debate.

**Two kinds live here — read the right one for what you need:**

- **Architecture ADRs** (0001–0012, 0029) — durable, cross-cutting, rarely reversed (pure calculator, workers, no classes, stores-hold-user-data, etc.). Read these for **why** a lasting constraint exists.
- **Redesign ADRs** (0013+, the "UI Overhaul 3.0" chapters; v3 is the default UI since ADR 0038, with classic as an opt-in) — a dated log of one evolving surface being rebuilt in steps. Each is real and useful as **archaeology** (why a specific layout/behavior exists), but a later chapter routinely rewrites part of an earlier one's Decision without making the earlier one wrong to *cite*, just wrong to *trust wholesale*.

**For current behavior, don't reconstruct it from the redesign-ADR chain.** Start at the relevant area doc (`docs/src-components.md`, etc.) — it describes what's true today and links the ADR(s) for rationale. Read a redesign ADR end-to-end when you need the *why*, are about to touch that surface, or are about to reverse something — not to figure out current state from scratch.

## How to use

1. Skim the index below for anything touching your change. The **Superseded by** column tells you which rows have known-stale parts — for those, trust the newer ADR's Decision over the older one's.
2. Read the ADR body — especially **Decision** and **Guidance**.
3. If you need to reverse a decision:
   - **Architecture ADR:** do not rewrite it. Add a new one that supersedes it, and set the old one's `status` to `superseded`.
   - **Redesign ADR, fully replaced:** same — flip `status` to `superseded`.
   - **Redesign ADR, only partly replaced** (the common case — most of a UI chapter survives, one bullet or section doesn't): don't flip the whole ADR's status. Instead, in the *same PR* that ships the change, add an inline `**Superseded YYYY-MM-DD:**` note directly under the stale bullet in the old ADR (see ADR 0019's "Not done here" section for the pattern already in use), and add that ADR's number to the new ADR's `supersedes` frontmatter and the old ADR's `superseded_by` frontmatter. This is what keeps the index's **Superseded by** column accurate — do it as part of the change, not as later cleanup.
4. **When the `liveResultBar` flag is finally removed and its behavior becomes the only path:** write one closing ADR ("UI Overhaul 3.0 shipped") summarizing final state, and only then flip every chapter ADR's `status` to `superseded` in bulk. Don't do this bulk flip early — mid-rollout, most chapters are still the live description of a Labs-flagged path.

## Format

Files: `NNNN-kebab-title.md` (monotonic numbers).

Each ADR uses YAML frontmatter + MADR-style sections:

| Section | Purpose |
|---------|---------|
| Frontmatter | `status`, `date`, `tags`, optional `supersedes`/`superseded_by` (ADR number lists) — machine-friendly filters |
| Context | Problem and forces |
| Decision | What we chose (past tense, concrete) |
| Consequences | Good and bad outcomes |
| Guidance | Do / don’t for implementers and agents |
| Related | Links to code and docs |

Statuses: `proposed` · `accepted` · `deprecated` · `superseded`.

## Index

Architecture ADRs (0001–0012, 0029, 0031, 0032, 0034, 0035, 0036, 0037, 0038, 0040, 0041, 0042) first, then redesign-chapter ADRs (0013+) in the order they shipped. **Superseded by** is blank unless a later ADR is known to replace part of that row's Decision — see that ADR for exactly which part.

| ADR | Title | Status | Superseded by | Tags |
|-----|-------|--------|----------------|------|
| [0001](./0001-record-architecture-decisions.md) | Record architecture decisions as ADRs | accepted | | process |
| [0002](./0002-accuracy-before-performance.md) | Prioritize calculation accuracy over performance | accepted | | calculator, priorities |
| [0003](./0003-pure-calculator-engine.md) | Keep calculator logic pure TypeScript | accepted | | calculator, workers |
| [0004](./0004-web-workers-for-heavy-work.md) | Run heavy work in web workers | accepted | | performance, workers |
| [0005](./0005-stores-hold-user-data-only.md) | Pinia stores hold user data only | accepted | | stores, persistence |
| [0006](./0006-no-classes-for-domain-logic.md) | Prefer modules over classes | accepted | | style |
| [0007](./0007-daisyui-and-tailwind.md) | DaisyUI + Tailwind for UI | accepted | | ui |
| [0008](./0008-per-character-modules.md) | One folder module per character | accepted | | characters, data |
| [0009](./0009-released-content-only.md) | Ship only officially released content | accepted | | product, content |
| [0010](./0010-persisted-data-migrations.md) | Version and migrate persisted user data | accepted | | persistence, migrations |
| [0011](./0011-headless-character-calculation-context.md) | Headless character calculation context for non-active-character consumers | accepted | | calculator, stores, team-rotations |
| [0012](./0012-echo-substat-ratings.md) | Echo & character substat ratings | accepted | | echoes, characters, stores |
| [0029](./0029-buff-realistic-max-stacks.md) | `realisticMaxStacks`/`realisticBaseAttrValue` are manually-authored fields, not a computed soft cap | accepted | | calculator, characters, buffs |
| [0031](./0031-mutually-exclusive-buffs.md) | `mutuallyExclusiveWith` for buffs/passives/resonance-chain nodes that can't be active together | accepted | | calculator, characters, weapons, buffs, components |
| [0032](./0032-echo-screen-scanner.md) | Echo screen scanner (live share + video upload), OCR in a dedicated worker | accepted | [0045](./0045-v3-side-rail-navigation.md) (out of Labs) | echoes, workers, components, inventory |
| [0034](./0034-scanner-core-package.md) | Extract the echo scanner's logic into `@wutheringtools/scanner-core` | accepted | | scanner, packages, architecture |
| [0035](./0035-publish-scanner-data-json.md) | Publish `scanner-data.json` for the desktop scanner | accepted | 0041 (signature, pictures) | scanner, data, interop |
| [0036](./0036-formulas-package.md) | Publish the damage formulas as `@wutheringtools/formulas` | accepted | | calculator, packages, architecture |
| [0037](./0037-build-card-scanner-package.md) | Extract the build card parser into `@wutheringtools/build-card-scanner` | accepted | | scanner, packages, architecture |
| [0013](./0013-live-result-bar-labs-flag.md) | Live Result Bar (Labs-flagged layout) | accepted | 0018 (detail panel width), 0019 (bar/identity component merged into Command Bar), 0038 (v3 is the default; Labs flag retired) | calculator, components, stores |
| [0038](./0038-wavescan-import.md) | Import Wavescan exports (Labs-flagged, echoes first) | accepted | 0040 (`equippedBy` equips loadouts) | scanner, interop, stores, components |
| [0040](./0040-wavescan-equipped-loadouts.md) | Equip characters from a Wavescan export's `equippedBy` | accepted | | scanner, interop, stores, components |
| [0041](./0041-signed-scanner-data-and-assets.md) | Sign `scanner-data.json`, and publish Wavescan's pictures as `scanner-assets.json` | accepted | 0042 (CI makes the pictures) | scanner, data, interop, security |
| [0042](./0042-ci-commits-scanner-pictures.md) | CI commits Wavescan's pictures to echo pull requests | accepted | | scanner, data, ci |
| [0013](./0013-live-result-bar-labs-flag.md) | Live Result Bar (Labs-flagged layout) | accepted | 0018 (detail panel width), 0019 (bar/identity component merged into Command Bar) | calculator, components, stores |
| [0014](./0014-echo-editor-redesign.md) | Echo display/edit redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0028 (Set Bonus/Main Echo Buff), 0030 (build-context panel → inline tile) | calculator, components, composables, inventory |
| [0015](./0015-rotation-flow-labs-flag.md) | Rotation Flow (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0049](./0049-rotation-timeline-strip.md) (damage strip, with frame data) | calculator, components, composables, stores |
| [0016](./0016-weapons-workspace-redesign.md) | Weapons workspace redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0026 (modal chrome → shared `AppChooserModal`, now `AppModal` ([0062](./0062-dialogs-use-the-app-modal-shell.md))) | calculator, components, weapons, characters |
| [0017](./0017-team-buffs-workspace-redesign.md) | Team Buffs workspace redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0026 (teammate picker → `WorkspaceCharacterBrowser`), 0033 (contribution totals removed) | calculator, components, buffs, characters |
| [0018](./0018-live-result-panel-tabs-redesign.md) | Full breakdown panel — Overview/Attacks/Rotations redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0039 (panel width), 0060 (Attacks tab peek and expand state) | calculator, components, stores |
| [0019](./0019-command-bar-merged-live-result-bar-and-identity.md) | Command Bar (merged live result bar + character identity) | accepted | 0046 (phones: one row plus a sheet) | calculator, components |
| [0020](./0020-enemy-workspace-redesign.md) | Enemy workspace redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0026 (browse modal gained a v3 sibling) | calculator, components, enemies |
| [0021](./0021-utility-nav-dropdown-redesign.md) | Utility nav dropdown redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0045](./0045-v3-side-rail-navigation.md) (Scanners "New" pill) | components, navigation |
| [0022](./0022-settings-page-redesign.md) | Settings page redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0045](./0045-v3-side-rail-navigation.md) | components, settings, stores |
| [0023](./0023-updates-page-search-and-grouping-redesign.md) | Updates page search and grouping redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0054](./0054-visual-info-pages-and-guides.md) (optional tags) | components, content |
| [0024](./0024-info-page-nested-routes-redesign.md) | Info page nested routes redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0045](./0045-v3-side-rail-navigation.md) | components, routing, content |
| [0025](./0025-privacy-legal-formatting-consistency.md) | Privacy & Legal formatting consistency (Labs-flagged, shares the `liveResultBar` flag) | accepted | | components, content |
| [0026](./0026-chooser-modals-redesign.md) | Chooser modal redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | [0062](./0062-dialogs-use-the-app-modal-shell.md) (shell renamed `AppModal`; legacy choosers moved onto it) | calculator, components, echoes, weapons, enemies |
| [0027](./0027-team-presets-browser-redesign.md) | Team presets browser redesign | accepted | [0062](./0062-dialogs-use-the-app-modal-shell.md) (shell renamed `AppModal`) | team-rotations, components |
| [0028](./0028-echo-set-bonus-v3-redesign.md) | Echo Set Bonus / Main Echo Buff redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | | calculator, components, echoes |
| [0030](./0030-echoes-tab-v3-redesign.md) | Echoes tab v3 redesign (Labs-flagged, shares the `liveResultBar` flag) | accepted | 0043 (Presets Guide moved to the Presets menu), 0056 (build card echo substats) | calculator, components, composables, echoes |
| [0033](./0033-team-buffs-summary-grouping-and-hide-impossible.md) | Team Buffs summary: drop contribution totals, group the active tray, add "Hide impossible" | accepted | | components, buffs, weapons |
| [0038](./0038-v3-ui-default.md) | Make the v3 UI the default, with classic as an opt-in | accepted | | components, stores, analytics, release |
| [0039](./0039-resizable-live-result-panel.md) | Drag-to-resize the Full breakdown panel | accepted | | components, stores |
| [0040](./0040-optimizer-buffs-from-calculator.md) | Optimizer echo buffs default to the calculator's settings, with a readiness run bar | accepted | | components, optimizer, stores |
| [0043](./0043-echo-presets-header-button.md) | Echo presets: one header button that shows the preset status | accepted | | components, echoes, stores, analytics |
| [0044](./0044-echo-tuning-odds.md) | Echo tuning odds: one exact engine for the Odds dialog, the planner and "Finish these first" | accepted | | echoes, components, composables |
| [0045](./0045-v3-side-rail-navigation.md) | v3 navigation: a side rail, a section row, a phone bottom bar and a Scanners page | accepted | | components, navigation |
| [0046](./0046-phone-command-bar-sheet.md) | Phone Command Bar: one row, the rest in two sheets | accepted | | calculator, components |
| [0047](./0047-frame-data-rotation-timing.md) | Frame data from wuwalab and a timing engine for rotations | accepted | [0050](./0050-swapped-out-hits-still-land.md) (hits on a swap) | calculator, characters, cli, data |
| [0048](./0048-frame-timing-in-results.md) | Frame-data timing in rotation results and charts | accepted | | calculator, components, labs |
| [0049](./0049-rotation-timeline-strip.md) | Rotation editors' charts on a game-time axis | accepted | [0050](./0050-swapped-out-hits-still-land.md) (swap limit) | calculator, components, labs |
| [0050](./0050-swapped-out-hits-still-land.md) | A swapped-out character's hits all land | accepted | | calculator |
| [0051](./0051-build-vs-live-stats.md) | v3 stats show build vs live (buffs) | accepted | | calculator, components |
| [0052](./0052-team-optimizer.md) | Team optimizer: separate searches, then combine | accepted (parked on `labs/team-optimizer`, #748) | [0053](./0053-team-optimizer-buff-plans.md) (partly), [0061](./0061-team-optimizer-rotation-as-written.md) (saving) | calculator, components, workers, labs, team-rotations |
| [0053](./0053-team-optimizer-buff-plans.md) | Team optimizer: compare who provides which team buff | accepted (parked on `labs/team-optimizer`, #748) | [0061](./0061-team-optimizer-rotation-as-written.md) (empty-slot teams, saving) | calculator, components, labs, team-rotations |
| [0054](./0054-visual-info-pages-and-guides.md) | Visual Info pages and guides as shared data | accepted | | components, content |
| [0055](./0055-in-app-guides-drawer.md) | In-app help opens guides in a drawer | accepted | | components, content |
| [0056](./0056-build-card-layouts-and-curated-art.md) | Build card layouts and curated art | accepted | | components, build-card, persistence |
| [0057](./0057-substat-roll-value.md) | Show what each substat is worth | accepted | | components, calculator |
| [0058](./0058-per-character-filter-memory.md) | Remember picker filters per character (and the inventory's globally) | accepted | | components, composables, persistence |
| [0059](./0059-recommended-team-typical-buffs.md) | Recommended teams turn on hand-written typical buffs | accepted | [0063](./0063-saved-teams-per-character.md) (using one while a saved team is current starts an unsaved team) | buffs, components, labs, persistence |
| [0060](./0060-attacks-tab-pins-and-remembered-groups.md) | Attacks tab: pinned attacks and remembered groups | accepted | | components, composables, persistence |
| [0061](./0061-team-optimizer-rotation-as-written.md) | Team optimizer: the rotation as written, and saving only touches the team | accepted | | calculator, components, labs, team-rotations |
| [0062](./0062-dialogs-use-the-app-modal-shell.md) | Dialogs with a close button use the `AppModal` shell | accepted | | components, ui |
| [0063](./0063-saved-teams-per-character.md) | Saved teams per character | accepted | | buffs, components, persistence, characters |
| [0064](./0064-private-discord-login.md) | Private Discord sign-in on Vercel functions | accepted | [0065](./0065-private-build-assistant.md) (agent endpoint adds dependencies and `fs`) | api, auth, privacy, security |
| [0065](./0065-private-build-assistant.md) | Private AI build assistant: an orchestrator over app-computed data | accepted | [0066](./0066-assistant-per-user-limits.md) (a per-user message count is kept server-side) | api, agent, privacy, security, components |
| [0066](./0066-assistant-per-user-limits.md) | Per-user and per-message limits for the build assistant | accepted | [0067](./0067-shared-kit-summary-cache.md) (the store also holds shared kit summaries) | api, agent, privacy, security |
| [0067](./0067-shared-kit-summary-cache.md) | A shared cache for the assistant's kit summaries | accepted | | api, agent, privacy, performance |
| [0068](./0068-game-text-languages.md) | Game text in other languages: per-language files over the inline English | accepted | [0069](./0069-app-text-languages.md) (the lab stays until all app text is translated) | i18n, cli, data, components, ui |
| [0069](./0069-app-text-languages.md) | The app's own text in other languages: vue-i18n, machine-translated with the game's glossary | accepted | | i18n, components, ui, cli |
| [0070](./0070-enemy-defense-levels.md) | Enemy Defense Levels: store the base DEF; Tune Concord ignores all DEF | accepted | | calculator, enemies, formulas, components |
| [0071](./0071-phantom-echo-skins.md) | Phantom echoes are a skin: keep their saved keys, compare by the regular echo | accepted | | echoes, optimizer, inventory, scanner, wavescan |
| [0072](./0072-transducer-simulator.md) | Transducer simulator: reroll a copy, save only on request | accepted | | echoes, components, composables |
| [0061](./0061-team-optimizer-rotation-as-written.md) | Team optimizer: the rotation as written, and saving only touches the team | accepted (parked on `labs/team-optimizer`, #748; decision 1 still applies) | | calculator, components, labs, team-rotations |

## When to write a new ADR

Write one when the choice is **hard to reverse**, **cross-cutting**, or **frequently rediscovered** (e.g. “why don’t we put X in the store?”). Skip ADRs for local refactors, one-off bugfixes, and style nits already covered by [architecture.md](../architecture.md).

**Redesign chapters specifically:** a new ADR is still the right call for each shipped chapter of an in-flight redesign (the engineering rationale is genuinely worth keeping) — the fix isn't fewer of these, it's keeping the **Superseded by** column and the old ADR's inline annotations current so a later reader doesn't have to re-derive which chapter is live. Two things to actually do, not skip:

1. Before writing the new ADR, check whether it fully or partly replaces an earlier redesign ADR's Decision. If it does, annotate the old one (see "How to use" above) in the same PR.
2. Update the area doc (`docs/src-*.md`) that describes the surface you're changing, so it reflects current behavior directly — it should never require a reader to open more than one ADR to find out what's true today. The ADR is for *why*; the area doc is for *what*.
