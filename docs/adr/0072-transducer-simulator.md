---
status: accepted
date: 2026-12-28
tags: [echoes, components, composables]
---

# 72. Transducer simulator: reroll a copy, save only on request

## Context

Since version 3.1 the game lets players spend Transducers to reroll a finished echo's substats. Players want to try it without spending any (#494): for fun, and to see whether it's worth it for a build. The echo they'd try it on is usually one they saved here, and often one a character wears.

## Decision

- **The rules live in one pure module, `src/echoes/transducer.ts`.** Only fully tuned 5★ echoes qualify. Every unlocked slot gets a new substat and a new value, never repeating a substat elsewhere on the echo, and what was there before can come back. A reroll costs 1 Transducer with up to 2 substats locked, 2 with 3 and 3 with 4.
- **It assumes the published tuning rates.** The game hasn't published rates for Transducers, so each substat is equally likely and values use `substatRollRates.ts`. The dialog says so.
- **A session works on a copy.** `useTransducer` reads the echo's substats when the dialog opens and writes nothing to the stores until the player saves. The session isn't persisted, so there's no store field or migration.
- **Now and New roll sit side by side**, because the choice is always "old or new?". Rerolling starts again from Now, so a roll that isn't kept is dropped, as in the game. Changing locks never drops a roll.
- **Saving is its own step, and a copy is the default.** Replacing the original is a second choice that names the characters wearing it. An echo locked in the inventory can be rerolled and copied, never replaced.
- **Goal odds are solved exactly, in `src/echoes/transducerOdds.ts`.** An echo is reduced to which goal substats it meets, at most 32 states. The solver finds the cheapest substats to lock from each state, assuming a roll is kept only when it leaves the player closer. That gives the average and the fewest Transducers for a 50% and a 90% chance. The hardest goals take a few milliseconds, so there is no worker. The goal is the session goal the Odds dialog uses (ADR 0044).
- **The same panels make a standalone page, `/transducer`, in the side rail.** On phones it sits under More, because the bottom bar only has room for four sections. It takes a finished echo from the inventory or a made-up one. The inventory echo is picked in the calculator's echo browser (`WorkspaceEchoesBrowser`), opened without a character: it equips nothing and only lists echoes a Transducer works on. The made-up echo is a `draft` target of `useEchoEditFields`: a reactive object the page holds, so the echo picker and fields work on it without touching the stores. Saving it adds a new inventory echo. Each source keeps its own session.
- **v3 UI only**, on the inventory tiles (both densities) and the calculator's echo tiles, like the Odds button (ADR 0044).

## Consequences

- Pros: trying rolls can't change a build by accident, and the panel holds no state, so other screens can host it.
- Cons: if the developer publishes different rates for Transducers, the simulator needs its own table.
- Cons: "Transducer" stays in English in every language until the game's own translations are added to the glossary.

## Guidance

- **Don't** estimate odds by repeating `rerollSubstats`. ADR 0044's rule still applies: odds are calculated exactly, in `transducerOdds.ts`. Tests may simulate, to check the maths against the simulator's own rerolls.
- **Do** keep `src/echoes/transducer.ts` and `tests/echoes/transducer.test.ts` in step if the costs or rules change.

## Related

- `src/echoes/transducer.ts`, `src/echoes/transducerOdds.ts`, `src/echoes/echoCopy.ts`, `src/composables/useTransducer.ts`
- `src/components/TransducerDialog.vue`, `TransducerRerollPanel.vue`, `TransducerGoalPanel.vue`, `TransducerSaveStep.vue`, `TransducerSubstat.vue`
- `src/pages/TransducerView.vue`, `src/components/TransducerEchoMaker.vue`, `TransducerInventoryEcho.vue`
- `tests/echoes/transducer.test.ts`, `tests/echoes/transducerOdds.test.ts`, `tests/composables/useTransducer.test.ts`, `cypress/e2e/inventory/transducer.cy.ts`, `cypress/e2e/transducerPage.cy.ts`
- ADR 0012 (substat ratings), ADR 0044 (tuning odds), ADR 0062 (dialog shell)
