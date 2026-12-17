# App documentation

This folder contains references for developers and coding agents. Start with **context** (priorities and mental model), then **architecture** (conventions), then area docs. Lasting “why” decisions live in **ADRs**.

**For current behavior, read the area doc, not the ADR chain.** Area docs (`src-*.md`) describe what's true today and link the ADR(s) for rationale. ADRs — especially the UI redesign chapters under `adr/` — record *why* a decision was made at a point in time; a later chapter routinely revises part of an earlier one. Read an ADR itself when you need that rationale, are touching the surface it covers, or are about to reverse it — see [adr/README.md](./adr/README.md) for how the chapters relate.

Root agent briefing: [CLAUDE.md](../CLAUDE.md).

## Quick links

| Area | Description | Doc |
|------|-------------|-----|
| **Context** | Priorities (accuracy → performance → …), mental model, glossary | [context.md](./context.md) |
| **Conventions** | Branch naming, commit/PR title format | [conventions.md](./conventions.md) |
| **ADRs** | Architecture decision records | [adr/](./adr/) |
| **Architecture** | Vue 3, types, performance, testing, UI, workers | [architecture.md](./architecture.md) |
| **API** | Vercel functions: private Discord sign-in and sessions | [src-api.md](./src-api.md) |
| **Build assistant** | Private AI chat panel: agents, tools, snapshot, event stream | [src-agent.md](./src-agent.md) |
| **Buffs** | Team buffs and modifiers | [src-buffs.md](./src-buffs.md) |
| **Calculator** | Formulas, stats, attacks, deep math | [src-calculator.md](./src-calculator.md) |
| **Characters** | Character definitions and type definitions | [src-characters.md](./src-characters.md) |
| **Components** | Vue components, data flow, Calculator as orchestrator | [src-components.md](./src-components.md) |
| **Echoes** | Echo definitions, stats, sets | [src-echoes.md](./src-echoes.md) |
| **Game text languages** | Names and kits in other languages, the chooser, the CLI that writes them | [src-i18n.md](./src-i18n.md) |
| **Migrations** | localStorage / export schema versioning | [src-migrations.md](./src-migrations.md) |
| **Stores** | Pinia stores, user data only, auto-sync | [src-stores.md](./src-stores.md) |
| **Utils** | Generic helpers | [src-utils.md](./src-utils.md) |
| **Weapons** | Weapon definitions | [src-weapons.md](./src-weapons.md) |
| **Workers** | Web workers (optimizer, echo parser/OCR) | [src-workers.md](./src-workers.md) |
| **Echo scanner** | Screen-share/video echo scanner (OCR pipeline, ROI measurement) | [scanner.md](./scanner.md) |
| **Wavescan import** | Importing the desktop scanner's export file | [wavescan-import.md](./wavescan-import.md) |
| **New character** | Authoring guide | [creating-new-character.md](./creating-new-character.md) |
| **Accuracy verification** | How to verify formulas/buffs against real numbers | [accuracy-verification.md](./accuracy-verification.md) |

## High-level `src/` map

```
src/
├── buffs/          # Team buffs (outro, party, modifiers)
├── calculator/     # Stats, attacks, damage formulas, optimizer
├── characters/     # All characters + per-character data (attacks, buffs, etc.)
├── components/     # Vue components; Calculator.vue is the main orchestrator
├── echoes/         # Echo definitions, stats tables, set bonuses
├── migrations/     # localStorage / export schema versioning
├── stores/         # Pinia stores (user input only, auto-synced to storage)
├── utils/          # Generic helpers (numbers, strings)
├── weapons/        # All weapons by type
├── workers/        # Web workers (optimizer, echo parser/OCR)
├── pages/          # Route views
├── layouts/        # App layout
└── main.ts         # App entry
```

## For new contributors

1. Read [context.md](./context.md) for priorities (accuracy first) and the system mental model.
2. Read [architecture.md](./architecture.md) for conventions (Composition API, types, performance, no classes, tests, workers, DaisyUI).
3. Skim [adr/](./adr/) for decisions that affect your area.
4. Read [src-components.md](./src-components.md) to understand UI data flow (`Calculator.vue` as orchestrator).
5. Use the area-specific docs when touching buffs, calculator, characters, echoes, stores, weapons, or workers.
