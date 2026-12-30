# CLAUDE.md — Wuthering Waves Optimizer

Client-side Vue 3 app that calculates resonator stats/damage and optimizes echo loadouts for *Wuthering Waves*. Live at the GitHub Pages / Vercel deploy; all game math runs in the browser.

## Priorities (non-negotiable order)

1. **Calculation accuracy** — wrong numbers are worse than a slow UI
2. **Performance** — every user change can trigger many recalcs; keep hot paths tight; use workers for heavy work
3. **Correctness of persisted user data** — never break or silently corrupt localStorage builds
4. **Incremental change** — small PRs, gradual typing/refactors; no big rewrites without need

See [docs/context.md](docs/context.md) for the full mental model and [docs/adr/](docs/adr/) for decisions.

## Commands

```bash
npm i                 # install
npm run dev           # Vite at http://localhost:5173
npm run build         # vue-tsc + vite build
npm run test          # Vitest (unit)
npm run cypress:open  # E2E UI
npm run cypress:run   # E2E headless
npm run cli -- generate character   # or: make generate-character
npm run cli -- generate weapon
npm run cli -- generate echo-preset
npm run cli -- edit team-data       # fill in Recommended teams + teammates' typical buffs (#732)
npm run cli -- generate enemies         # --mode fill|overwrite to skip the prompt
npm run cli -- import echoes
npm run cli -- check echo-values     # echo attack values per rank vs the game's; --fix writes ranks 1-4 (#801)
npm run cli -- refresh echo-text     # echo skill text (details) from the game, every rank's values (#801)
npm run cli -- import frames          # per-attack frame data from wuwalab (ADR 0047); --character <Name>
npm run fixtures:wuwalab             # fetch the gitignored reference rotations the timing tests check against
npm run agent:eval                   # build assistant evals against the real model (spends tokens; needs OPENAI_API_KEY)
npm run cli -- backfill icons        # or: backfill icons --character <Key> for one character
npm run cli -- backfill text         # game text in other languages into src/i18n/content (#783); --character <Key> for one
npm run cli -- backfill overrides    # put hand-written translations (src/i18n/overrides) on top of the game text, no download (#858)
npm run cli -- backfill glossary     # the game's words for elements, stats and skills per language, for translating the app's text (#784)
npm run guides:screenshots           # recapture the guide images into guide-images/ (needs `npm run dev`); upload to the assets repo's wt-info/
```

## Layout (where to look)

| Path | Role |
|------|------|
| `src/calculator/` | Pure TS engine: stats, damage, attacks, optimizer context — **no Vue** |
| `src/workers/` | Optimizer + echo OCR; serializable messages only |
| `api/` | Vercel functions: private Discord sign-in and signed sessions (ADR 0064). `npm run dev` serves them via `scripts/devApiPlugin.ts`; secrets in `.env.local`. Private features must check `requireGrant` server-side |
| `src/i18n/` | Game text (ADR 0068) and the app's own text (`ui/`, vue-i18n, ADR 0069) in other languages: display only, English fallback, never imported by the calculator or workers. See `docs/src-i18n.md` |
| `src/agent/`, `api/_lib/agent/` | Private AI build assistant (ADR 0065): browser snapshot, event protocol and cards in `src/agent/`; agents, tools and the `/api/agent/chat` handler in `api/_lib/agent/`. Numbers come from the calculator, never the model. See `docs/src-agent.md` |
| `src/scanner/scannerData.ts` | Builds the public `/scanner-data.json` (game data for Wavescan, ADR 0035); emitted by a Vite plugin at build, signed with `SCANNER_DATA_SIGNING_KEY` (ADR 0041) |
| `src/scanner/scannerAssets.ts` | Builds `/scanner-assets.json` (set-icon references + echo pictures for Wavescan, ADR 0041) from `scanner-icons.json`. After adding an echo or set, CI runs `npm run scanner:icons` on the PR and commits the result (ADR 0042) |
| `packages/formulas/` | Damage/heal/shield/Tune Break/negative-status formulas (`@wutheringtools/formulas`, ADR 0036); `src/calculator/calculator.ts` is a re-export shim. Bump its version to publish |
| `packages/build-card-scanner/` | Discord-bot build card parser: layout, OCR text parsing, match order (`@wutheringtools/build-card-scanner`, ADR 0037); `CalculatorEchoParser.vue` supplies OCR + image matching. Bump its version to publish |
| `packages/scanner-core/` | Echo scanner logic shared with Wavescan and standalone weapon reference validation (`@wutheringtools/scanner-core`, ADR 0034); `src/scanner/*` are re-export shims. Bump its version to publish |
| `src/characters/<Name>/` | Per-character game data (attacks, buffs, RCs, presets) |
| `src/weapons/`, `src/echoes/`, `src/buffs/` | Game data registries |
| `src/components/Calculator.vue` | Main UI orchestrator (stats → damage pipeline) |
| `src/stores/` | **User state only** (Pinia + persistedstate) |
| `src/migrations/` | localStorage / export schema migrations |
| `docs/` | Human + agent reference; start at `docs/README.md` |
| `cli/` | Scaffold generators (character, weapon, echo preset) |
| `tests/` | Vitest unit tests; `cypress/` for E2E |

## Hard rules

- **Accuracy first.** Prefer correct formulas over clever shortcuts. When changing calculator math, add/update unit tests under `tests/calculator/`.
- **Rotations are calculated as written.** Don't add rotation validation; optimizers only avoid contradicting the rotation through their own choices, and never change user data silently (see Accuracy notes in `docs/context.md`).
- **Calculator stays pure.** No Vue, DOM, or Pinia inside `src/calculator/` or workers. Workers receive plain objects only.
- **Stores = user input.** Character lists, echo tables, formula constants live in code modules — never in Pinia.
- **No classes** for domain logic. Plain objects, factories, modules.
- **DaisyUI + Tailwind** for UI. Semantic theme tokens (`bg-base-100`, `text-base-content`). Support light and dark.
- **Composition API / `<script setup>`** for new Vue code.
- **Workers** for anything that can freeze the UI (optimizer batches, OCR).
- **No unreleased content in production.** Prep from leaks offline is fine; it must not be reachable in the shipped app. Do not link or cite third-party datamine sites (e.g. encore.moe) in user-facing UI/copy.
- **PRs:** small, focused, tests green. Prefer several small PRs over one large one. See [docs/conventions.md](docs/conventions.md) for branch/commit naming.
- **Docs:** if behavior or architecture changes, update the matching file under `docs/` (and an ADR if it is a lasting decision). For **current** behavior, read the area doc (`docs/src-*.md`), not the ADR history — ADRs capture *why*, and a later ADR routinely revises part of an earlier one without saying so unless it's been annotated. If your change makes part of an older ADR stale, annotate it in the same PR — see [docs/adr/README.md](docs/adr/README.md).

## Calculation pipeline (mental model)

```
user input (stores)
  → Calculator.vue orchestrates
  → calculateAllStats / computeAllBuffsWithBreakdown (stats.ts)
  → calcDamages / processAttacks (attacks.ts + calculator.ts)
  → UI (stats, damages, breakdown)

Optimizer: main thread builds OptimizerContext
  → generator/processor workers evaluate loadouts
  → ranked results back to Calculator
```

## When changing X, also check Y

| Change | Also check |
|--------|------------|
| Damage/stat formula | Unit tests; both main-thread and worker paths if shared |
| Buff/modifier keys | Character buffs, team buffs, resonance chains, weapon passives |
| Echo sets/stats | Optimizer constraints + inventory equip |
| Store shape | `src/migrations/` — bump version + add migration |
| New character | `characters.ts` registry + CLI checklist; see the `new-character` skill and `docs/creating-new-character.md` |

## Skills

- `new-character`, `new-weapon`, `import-echoes`, `import-frames` (`.claude/skills/`) — CLI scaffold + manual-review workflow for adding game content.
- `new-version` — a whole version's new characters and signature weapons in one held branch; sequences the two skills above.
- `pr-review` — review the local branch or a PR (`/pr-review [<PR#>|<branch>] [--post]`) against these rules; reports only Blockers, Should fix and Nitpicks as one body comment.
- `work-issue` — work a GitHub issue (`/work-issue <#|URL>`) through gated steps: proposal (+ design-artifact call) → plan → build/verify → local test → changelog + sitemap dates, commit, push, PR description.

## Deeper reading

- [docs/context.md](docs/context.md) — priorities, product constraints, how to reason about changes
- [docs/architecture.md](docs/architecture.md) — conventions
- [docs/conventions.md](docs/conventions.md) — branch/commit/PR naming
- [docs/accuracy-verification.md](docs/accuracy-verification.md) — how to verify a formula/buff is actually correct
- [docs/adr/](docs/adr/) — architecture decision records
- Area docs: `docs/src-calculator.md`, `src-components.md`, `src-stores.md`, `src-migrations.md`, `src-workers.md`, etc.
