# Game text in other languages (`src/i18n/`)

Players can see game names in Chinese (Simplified or Traditional), Japanese, Korean, German, French or Spanish (#783, ADR [0068](./adr/0068-game-text-languages.md)). It's behind the **Languages** lab while it's incomplete. The app's own text (buttons, headings, messages) is being translated area by area (#784, ADR [0069](./adr/0069-app-text-languages.md)); see [App text](#app-text-784) below. The guides come after, and the changelog stays English.

## What's translated

| Area | Shown in the chosen language | Still English |
|------|------------------------------|---------------|
| Character names | Pickers, header, weapon panel, team buffs, rotations, charts, build previews, recommended teams | The build assistant |
| Skills | Headings and descriptions in the v3 Forte details and the classic damage tabs | |
| Sequences | Node names and details in the v3 sequence panel and the classic list, after the app's English "Sequence Node N:" prefix. A node split by hand into several toggles: each part's details when they're whole paragraphs of the node | Reworded split parts; split parts' names |
| Inherent skills and other buffs | Inherent skills on the buff cards (both UIs). Hand-written buffs whose text is whole paragraphs of one skill or sequence description: those paragraphs, and the name when it's a title line there | Reworded buffs |
| Team buffs | Each team buff's text when its values match (PR 3e), on the team buff cards (classic and v3) and the v3 active-buff tray. Teammate buffs are matched against that character's skills and sequence nodes, and named after the skill or node ("Outro: " + the outro's name, "Sequence Node N: " + the node's); echo, set and weapon buffs against the echo's skill text, the set's effects or the weapon's passive, and named after the echo, set or weapon. Others show the note | Reworded buffs, buffs without values, recommended team presets |
| Attack names | Character attacks wherever their names show: classic damage tabs, the live result bar and its breakdown, rotations (steps, the attack picker, quick-add, the timeline), team rotations, optimizer targets and results, Echo Insights. Pickers and quick-add search find either language | Names renamed by hand; echo, set, weapon and negative status attacks; build cards, exports and the build assistant |
| Weapon names | Both weapon pickers (search finds either language), the v3 weapon panel, its recommended list and preview, build meta, build previews, team rotation summaries | Build cards, exports, the build assistant |
| Weapon text | Flavor text and passive name (v3 panel and preview, classic description) while the app's English is the game's; each passive toggle's text when its values match (see below), in the v3 panel and preview and the classic weapons tab. Others show the "Not translated yet" note | Reworded toggles, toggles without values |
| Echo set effects | Each set effect toggle (set bonus panels in both UIs, the optimizer's set list) when its values match. Others show the note | Reworded toggles (about a third) |
| Main echo text | The echo's skill text on its main echo buff cards (v3 panel, classic Echoes tab, optimizer main echo cards) and the damage tab's echo card. Buffs with hand-written text when their values match. Others show the note. Since #801 the app's English is the game's own (`refresh echo-text`), so nearly every echo translates | A few where the game's own translation drops a value or leaves a placeholder (e.g. German Clang Bang, Excarat) |
| Echo set names | Echo tiles (calculator and inventory), set bonus panels and their pickers (both UIs; search finds either language), presets, build previews, the duplicate review list, Wavescan loadouts. A saved set bonus label like "Celestial Light 5 Set" stays English in storage: only its set name is translated on screen, and "5 Set" is the app's text (#784) | Set effect descriptions; build cards, exports, scanners (they read English) |
| Enemy names | Both enemy browsers (search finds either language) and the chosen enemy in the calculator, enemy settings and team rotations | |
| Echo names | Echo pickers (search finds either language), echo tiles and cards (calculator, inventory, optimizer results), the edit header, the main echo panel and its damage tab heading, rotation echo steps, optimizer main echo choices, presets, the duplicate review and delete lists, Wavescan loadouts | Echo attack names; build cards (`useEchoCardStats` keeps `echoName` English and adds `echoShownName`), exports, scanners |

## Rules

- **Display only.** Keys never change. Saved builds, exports, imports, rotations, URLs and analytics use keys, and switching language leaves them byte-identical (`tests/i18n/contentSafety.test.ts`).
- **English is the source and the fallback.** It stays in the content files (`src/characters/`, `src/weapons/`, ...). A name the chosen language lacks shows in English, never as a key or a blank (`contentName`).
- **Not in the calculator or workers.** `src/i18n/` is Vue-reactive, so `src/calculator/` and `src/workers/` never import it; a test checks. Damage and stats are the same in every language.
- **Search matches both.** A picker search finds the chosen language's name or the English one (`characterMatches`), since guides and other players use English names.
- **One language at a time.** Each language's `names.json` is its own lazy chunk (`import.meta.glob`), about 10 KB gzipped, loaded only when chosen.
- **Never name the source** in the chooser or anywhere in the UI.

## Pieces

- `src/i18n/contentLanguage.ts`: the language list (`CONTENT_LANGUAGES`, each in its own script), `setContentLanguage` (loads a language; a later call wins), `contentName(area, key, english)`, `matchesContentName`.
- `src/i18n/displayNames.ts`: `characterDisplayName(key, english?)` and `characterMatches(character, query)`; `weaponDisplayName`, `setDisplayName`, `enemyDisplayName` and `echoDisplayName(key, english)` with `weaponMatches`, `setMatches`, `enemyMatches` and `echoMatches` (`echoMatchesNameSearch` in `src/utils/echoNameSearch.ts` uses it, so every echo browser searches both); `setBonusDisplayName(label)` for saved set bonus labels. `buildEchoSetSelectOptions` (`src/utils/richSelectOptions.ts`) takes set keys or bonus labels and gives translated labels with an English `searchText`. Build previews (`src/calculator/buildPreview.ts`) carry `weaponKey` so the row can translate the name. Components use these; `getCharacterRosterDisplayName` in `src/characters/characters.ts` stays English for the calculator, the workers and the assistant.
- `src/i18n/kitText.ts`: loads `content/<lang>/characters/<Key>.json` the first time a character's kit is shown in a language (one chunk per character and language; reading `kitText(key)` starts the load and shows English until it lands). `kitSkill(key, export, english)`, `kitChain(key, chain)` (keeps the English "Sequence Node N:" prefix: the file has only the node's own name, and the prefix is UI text, #784) and `kitBuff(key, buff)`, each falling back to English. `kitChain` and `kitBuff` also return `untranslated` (the file loaded but has nothing for that entry; never for stat bonuses, which are UI text), and the buff and sequence cards in both UIs then show `KitUntranslatedNote`: a short line asking players for the in-game text on Discord or GitHub. `kitAttack(key, attackKey, english)` gives an attack's name. Components call these with the character key (in team rotations, the slot's character); `WorkspaceForteRail` translates the attack info it passes to the details modal.
- Attack names are translated only where they're shown. Damage results from the calculator keep the English `label`, so the workers, saved data and exports never see a translation. `CalculatorDamage` and `CalculatorOptimizerResultRotationDamageItem` take an `englishLabel` and build the row's class from it, since specs select rows by that slug. `AppRichSelect` options take a `searchText` and `MatchableAction` an `altLabel`, so searching the English name still finds a translated attack.
- `src/i18n/passiveText.ts` (PR 3c, 3d): loads `content/<lang>/weapons.json`, `sets.json` and `echoes.json` the first time something from them is shown. `echoSkillText(echoKey, english)` and `mainEchoBuffText(echoKey, buffKey, english, echoEnglish)` (a buff showing the echo's skill text gets its translation; one with its own text, its own entry). `CalculatorMainEchoBuff` translates its text, by `textEchoKey` (text only, never saved settings) or the optimizer's `echoKey`. `weaponPassiveText(weaponKey, passiveKey, english)`, `setPassiveText(passiveKey, english)` (both return `untranslated` for the note) and `weaponInfoText(weaponKey, { description, passiveName })`. `CalculatorWeaponsPassive` (new `weaponKey` prop), `CalculatorEchoSetPassive` and `CalculatorOptimizerEchoSetPassive` translate their own text, so every caller gets it.
- `src/i18n/browserLanguage.ts`: `guessContentLanguage(navigator.languages)`. Chinese splits by region: Taiwan, Hong Kong and Macau get Traditional.
- `src/composables/useContentLanguage.ts`: the setting is `settings.config.language` (no migration: `config` is free-form). It's used only while the lab is on. `useContentLanguageSync()`, called once in `AppLayout.vue`, loads the active language and, the first time the lab is on with no language saved, saves the browser's guess.
- The chooser is a select in Settings → Preferences (`data-test-content-language`), plus a Language item in the v3 rail (labelled like the other rail items, above the theme button) and a language button beside the classic top bar's theme button (both `LanguageChooser.vue`) and a Language row under Appearance in the phone menu (`NavUtilityMenu.vue`). Both lists are `LanguageOptions.vue` and stay open after a choice, like the theme list. All of them show only while the lab is on.
- Lab key: `CONTENT_LANGUAGE_LAB` (`contentLanguage`) in `src/utils/labs.ts`.

## Generated files (`src/i18n/content/<lang>/`)

Written by the CLI; don't edit by hand, rerun it.

- `names.json`: `{ characters, weapons, echoes, sets, enemies }`, each key → name.
- `weapons.json`: `weapons` (flavor `description`, `passiveName` by weapon key) and `passives` (toggle text by weapon key, then passive key: a weapon series like the Rhetoric weapons shares passive keys).
- `echoes.json` (PR 3d): by echo key, `details` (skill text) and `buffs` (hand-written buff text by buff key).
- `sets.json`: `passives` (set effect toggle text by passive key; set passive keys are unique, a test checks).
- `characters/<Key>.json`: one character's kit text: `name`, `skills` (by attack file export: heading and description), `attacks` (label by attack key), `chains` (sequence node name without the "Sequence Node N:" prefix, and details), `buffs` (inherent skills).

```bash
npm run cli -- backfill text                        # every language, all names and kits
npm run cli -- backfill text --character Carlotta   # one character's kit and name
```

`generate character` writes that character's text; `generate weapon`, `import echoes` and `generate enemies` refresh their names, and `generate weapon` and `import echoes` also that weapon's or the sets' text (echo skill text needs `backfill text`, which `import echoes` reminds you of) (a new weapon's toggles are written by hand afterwards, so its review list says to run `backfill text` then). If that step fails (say the API is down), the generator still finishes and its review list says to run `backfill text`.

**How text is matched** (`cli/lib/contentText.ts`): by the API's ids, never by text, because the app's keys come from the English.

- Names: list entries joined by id; the English entry gives the key, compared without case (older keys like `BloodpactsPledge` capitalised differently). Enemies by English name, so `hecate` and `hecate2` share one. Rover gets ♀/♂ after the translated name, since "(Female)" is the app's own text.
- Skills by `SkillId`; inherent skills by key, without case. Sequence nodes by number, and only while the app's key is still the API's node key (any case).
- Hand-written buffs and split sequence parts (`matchParagraphs`): only when every paragraph of the English text is a whole paragraph of exactly one game description (skill or sequence node) whose other-language version has the same number of paragraphs. The same paragraphs are taken from that version, so a translation never says more than its toggle does. Reworded text stays English.
- Descriptions are rendered with `v-html`, like the English. Text with script-like tags, `on…=` handlers or `javascript:` is dropped (`isSafeHtml`), so the English shows, and a test checks every generated file.
- Attacks by key, or by level 1 multiplier when exactly one attribute in that skill has it. An attack is translated only while its English label is still the API's own name (or that plus " DMG"). A label renamed by hand, like "Skill DMG" → "Art of Violence DMG", says more than the translation would, so it stays English. About two thirds of attack labels are translated; the run lists the rest per character. Names are looked up by key alone, so a key with two different English names in one character (in two groups) stays English and is listed as "two English names": give one of them its own key (with a migration, like Jinhsi's in migration 11).
- Weapon and set toggles (`matchToggleText`, PR 3c): by their values, never by wording. A toggle's numbers, normalized ("22.50%" and "22,5 %" read the same; a rank list of one repeated value reads as that value), must pick out exactly one run of whole sentences in the game's English and exactly one in the other language; that run is taken. Weapon descriptions come from the weapon detail (`Desc`, values rewritten as `<span class="param">`), flavor text and passive name only while the app's English equals the game's. Set effects come from the echo list as templates (`{0}`), joined by set id and piece count; values are read from the app's English (by placeholder when the English template matches it, or when there's one placeholder and one value) and shown as `<span class="Param">`.
- Echo skill text (`buildEchoText`, PR 3d): the game's text from the echo detail, rebuilt with every rank's values from `LevelDescStrArray` ("225.00%/…/405.00%", one value when all ranks agree; `echoSkillText`). Used when the rebuilt English has the same paragraphs as the app's English and each paragraph states the same values, and the same holds for the other language. The app's wording may be older than the game's; its numbers may not differ. Hand-written buff text by `matchToggleText`.
- Team buffs (PR 3e, `src/buffs/index.ts`): by `matchToggleText`, too. A teammate's buff is tried against every one of that character's skill and sequence descriptions and needs one answer; it's stored in the character's kit file under `teamBuffs`. An echo's goes in `echoes.json` (`teamBuff`), a set's in `sets.json` (`teamBuffs`, tried against each of that set's effects; echo team buffs not keyed by an echo are set buffs), a weapon's in `weapons.json` (`teamBuffs`, by weapon key from the buff's picture, then buff key). The app looks them up in `src/i18n/teamBuffText.ts`.
- Not matched (fallback English): reworded buff text, outro attacks built from the skill name, stat bonus nodes, echo presets and rotation presets.

## App text (#784)

The app's own text uses `vue-i18n` (Composition API), in `src/i18n/ui/`:

- `en/<area>.json`: the English messages, one file per area (`common`, `nav`, `settings`, `banner` so far), keyed by area (`nav.calculator`). They're in the main bundle and are the fallback for every language, key by key, so a key never shows.
- `<lang>/<area>.json`: the same messages in each language. They load lazily, all of one language's files when it's chosen.
- `index.ts`: the `i18n` instance (installed in `main.ts`), `useUiText()` for components (`const { t } = useUiText()`) and `uiText(key, values?)` for plain TypeScript. Lists built at module load (`navSections.ts`, `chartPreferences.ts`, the banner's features, the labs list) use getters (`get label() { return uiText("nav.calculator"); }`) so they read the language when shown. It follows `contentLanguage()`, so the app text is English while the lab is off, switches once a language's messages are in, and sets `<html lang>`.
- `glossary.json`: the game's words for elements, weapon types, skill types and stats in every language, written by `npm run cli -- backfill glossary` from released characters and 5-star weapons (`cli/lib/glossary.ts`: the same field in two languages makes a pair, and the most-seen translation wins). Translations use it; the app doesn't import it.
- `src/i18n/formatNumber.ts`: `formatNumber(value, options?, lang?)` formats a number for the language showing ("1.234,5" in German). For the screen only; areas switch their `toLocaleString("en-US")` calls over as they're converted.

Translations are machine-written (by Claude) in each area's PR, using the glossary for game terms. Settings → Preferences says so under the language select, with Discord and GitHub links for corrections. Messages are plain text: placeholders are `{name}` and plural forms are separated by ` | ` (`t(key, { count }, count)`); markup stays in the template and a message is never shown with `v-html`.

Converted so far: navigation (rail, bottom bar, phone header, utility menu, classic icon bars, section lists), the update banner and its "What's new" modal, the theme and language menus, and Settings (Preferences, Backup & Restore, Danger Zone, Labs, and the classic Export, Import and Advanced tabs). Wavescan import comes with the scanners. Kept English: the build assistant, the changelog, page titles and meta descriptions, and product names.

To convert an area: give each string a key in `en/<area>.json`, add all seven translations, replace the text with `t("…")`, and add the components to `CONVERTED` in `tests/i18n/uiTextCoverage.test.ts`.

## Tests

- `tests/cli/contentText.test.ts`: matching by id, case, level 1 value, hand-renamed labels, Rover, sets, enemies, stable JSON.
- `tests/cli/teamBuffText.test.ts`: team buff matching for characters (with skill and node names), weapons and sets.
- `tests/i18n/teamBuffText.test.ts`: the app's team buff lookup per source, fallbacks and the note.
- `tests/i18n/kitText.test.ts`: English while loading, then the language; the sequence prefix; inherent versus hand-written buffs; fallbacks; switching back.
- `tests/i18n/contentLanguage.test.ts`: fallback, loading, a later choice winning, search, the browser guess.
- `tests/composables/useContentLanguage.test.ts`: lab on/off, first-visit guess saved once, choice kept.
- `tests/i18n/contentSafety.test.ts`: every generated name, weapon and toggle belongs to something the app has; set passive keys are unique; no imports from the calculator or workers; saved data and exports (including set bonus labels) unchanged in every language; identical damage in every language.
- `tests/cli/echoText.test.ts`: the rank rebuild, older wording accepted, changed values or paragraphs refused, buff text.
- `tests/cli/passiveText.test.ts`: number reading, sentence splitting, toggle matching and its refusals, weapon text, set templates.
- `tests/i18n/passiveText.test.ts`: English while loading, then the language; the note for a missing toggle.
- `tests/i18n/displayNames.test.ts`: weapon, set, enemy and echo names, set bonus labels, search in either language, fallbacks.
- `tests/i18n/uiTextCoverage.test.ts`: converted components have no hard-coded text in their templates (text and `title`, `placeholder`, `aria-label`, `alt`, `label`), use only keys that exist in English, and never render a message as HTML; every language has exactly the English keys, with the same placeholders and plural forms.
- `tests/i18n/uiText.test.ts`: English by default, then the chosen language once loaded (nav labels and `<html lang>` too), back to English, English for a missing message, placeholders and plurals, `formatNumber` per language.
- `tests/cli/glossary.test.ts`: pairing, lists that don't line up, the most-seen translation.
- `cypress/e2e/contentLanguage.cy.ts`: the lab gates the chooser, the choice survives a reload, names and search in the picker, Carlotta's Forte details, sequences and inherent skills, and weapon, set, enemy and echo names found by English search, in Japanese (English with the lab off); the menus and Settings in Japanese with the machine translation note, and English with the lab off or English chosen.
