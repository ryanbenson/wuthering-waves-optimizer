---
status: accepted
date: 2026-12-15
tags: [i18n, components, ui, cli]
supersedes: [0068]
---

# 69. The app's own text in other languages: vue-i18n, machine-translated with the game's glossary

## Context

ADR [0068](./0068-game-text-languages.md) shows game text (names, kits, passives, echo skills, team buffs) in the player's language, generated from the game's own data. The app's own text (buttons, labels, headings, messages, tooltips) is still English, hard-coded in about 290 components and their scripts: roughly 2,800 strings, about 15,000 words. Issue #784 covers it. The guides (about 5,000 words) come after it, and the changelog stays English.

The text needs translating into seven languages, and someone has to keep it up to date as the app changes. Nobody has volunteered to translate, and players use the game's own words for elements, stats and skills, so a word that differs from the game's reads as wrong.

## Decision

1. **`vue-i18n` (Composition API).** English messages live in `src/i18n/ui/en/<area>.json`, one file per area (`nav`, `settings`…), and always load. Other languages live in `src/i18n/ui/<lang>/` and load lazily, only when chosen. A message missing in a language shows English, never its key.
2. **One language setting.** The app text follows the game text's language (`contentLanguage()`, ADR 0068), so it's English while the Languages lab is off. The page's `lang` attribute follows it too.
3. **Machine translation, using the game's glossary.** Claude writes the other languages in each area's PR. Game terms (elements, weapon types, skill types, stats) come from `src/i18n/ui/glossary.json`, which `npm run cli -- backfill glossary` builds from the game's own data in every language. Settings → Preferences says the app's text is machine-translated, with links to report mistakes.
4. **Converted area by area**, one PR each: navigation, app shell and Settings first, then calculator, echoes and sets, team buffs, rotations, optimizer, inventory and scanners, and the rest. A guard test lists the converted components and fails on hard-coded text in their templates, on a key missing from English, and on a language whose messages don't match English (same keys, placeholders and plural forms).
5. **Plain text messages only.** A message never holds HTML and is never shown with `v-html`; markup stays in the template around the message.
6. **Display only.** Saved data, exports, analytics, the calculator and the workers never see a translated string. Numbers on screen follow the language through `formatNumber` (`src/i18n/formatNumber.ts`); stored and exported numbers don't change.
7. **Kept English:** the build assistant (its replies come from the model in English), the changelog, page titles and meta descriptions, and product names (Discord, GitHub, Wavescan).
8. **The Languages lab is removed once every area is converted** (templates and scripts). The guides are translated after that.

   **Done 2026-12-18:** removed (#784). Point 2's "English while the Languages lab is off" no longer applies: the chosen language is always used. The guides followed the same day, in per-language files under `src/i18n/guides/` that mirror the English guides by position, with the English screenshots kept (see `docs/src-i18n.md`, Guides).

## Consequences

- Pros: the standard library, with plurals, placeholders and fallback built in. Each language costs a set of small lazy chunks (a few kB each). Game terms match the game. Converting area by area keeps PRs small, and the guard test stops an area from slipping back.
- Cons: about 68 kB (raw) more in the main bundle for `vue-i18n` and the English messages. Machine-translated wording can be stiff or wrong in places, which players report through the note. Every new UI string needs a key and seven translations in the same PR.

## Guidance

- In a component: `const { t } = useUiText()` (from `src/i18n/ui`), then `{{ t("area.key") }}` or `:title="t('area.key')"`. In plain TypeScript, use `uiText("area.key")` inside a getter or function so it reads the language when shown, never at module load.
- Add the English message and all seven translations in the same PR, and add newly converted components to `CONVERTED` in `tests/i18n/uiTextCoverage.test.ts`.
- Use the glossary's words for game terms. Run `npm run cli -- backfill glossary` after a version adds terms.
- Keep `{name}` placeholders and ` | ` plural forms as they are in English. Don't put HTML in a message.
- Don't translate keys, saved values, `data-test-*` attributes, analytics events or exports.

## Related

- [docs/src-i18n.md](../src-i18n.md): current behavior, files, CLI and tests.
- ADR [0068](./0068-game-text-languages.md) (game text; its lab condition is revised here).
- Issue #784; #783 for game text.
- `src/i18n/ui/`, `src/i18n/formatNumber.ts`, `cli/commands/backfillGlossary.ts`, `tests/i18n/uiTextCoverage.test.ts`.
