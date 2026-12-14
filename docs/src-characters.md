# `src/characters` — Character definitions

All playable characters and their data (stats, attacks, buffs, resonance chains, rotations) are defined here. This is the source of truth for character-specific behavior in the calculator and UI.

## Layout

- **`characters.ts`** (root):
  - **`getCharactersAvailable()`**: Returns the list of characters by rarity (e.g. `five`, `four`) for selectors.
  - **`allCharactersList`**: Flat list with `key`, `name`, `element`, `rarity`, `weapon`.
  - **`getCharByName(name)`**: Loads and returns the full character module for a given key (dynamic import of that character’s `index`).
  - **`getAttackData`**, **`getOriginalForteFromAttackKey`**: Helpers used by calculator/attacks.
- **Per-character folder** (e.g. `Verina/`, `Calcharo/`):
  - **`index.ts`**: Exports `getData()` that aggregates all modules below.
  - **`character.ts`**: Base stats by level (`CharacterData` / `LevelData`: hp, attack, defense per level string like `"90"`, `"80+"`). Exposes `getCharacterStatsByLevel(level)`.
  - **`basic.ts`**: Basic info (name, element, weapon, etc.) via `getCharacterBasicInfo()`.
  - **`basicAttacks.ts`**, **`skillAttacks.ts`**, **`liberationAttacks.ts`**, **`forteCircuitAttacks.ts`**, **`introAttacks.ts`**, **`outroAttacks.ts`**, **`tuneBreakAttacks.ts`**: Attack definitions for each category; structure is consistent (e.g. `attacks` array with keys, multipliers, damage type).
  - **`buffs.ts`**: Character’s own buffs (self-buffs, e.g. from skills or passives). Every character also has 8 "Stat Bonus" entries (`key` starting with `StatBonus`, e.g. `StatBonusATK3`) — permanently-unlocked ascension/inherent-skill stat tiers rather than a combat condition; `CalculatorCharacterBuffs.vue` renders these separately as a toggle grid, and `isStatBonusBuff` (`../statBonusBuffs.ts`) is the shared predicate used to identify them (e.g. `buildCharacterContext.ts`'s always-enabled-only view keeps these but drops every other self-buff). If two buffs (or a buff and a resonance chain node) can never both be active in-game, give each one a `mutuallyExclusiveWith` entry pointing at the other — see `src/characters/mutuallyExclusiveBuffs.ts` and ADR [0031](./adr/0031-mutually-exclusive-buffs.md).
  - **`resonanceChains.ts`**: Resonance chain effects and their modifiers. Same `mutuallyExclusiveWith` mechanism applies here, including across into `buffs.ts` (see ADR [0031](./adr/0031-mutually-exclusive-buffs.md)).
  - **`presets.ts`**: Rotation presets (`rotations`) for the character. `data` is a rotation export; an action can carry an `end` (`ActionEnd`, see `rotationTiming.ts` in `src-calculator.md`) when playing it out would misstate the rotation's length, e.g. Lily's liberation, whose wuwalab total includes her lasting Dream Cradle field, ends at its cancel (`{"type":"cancel"}`).
  - **`frames.ts`** (generated, characters wuwalab covers): per-attack frame data keyed by our attack key, written by `npm run cli -- import frames` and returned as `frames` from `getData()`. Never edit it by hand: re-run the import, or add a `cli/lib/frameOverrides.ts` entry ([ADR 0047](adr/0047-frame-data-rotation-timing.md), skill `import-frames`).

## Type definitions (highlights)

- **`CharacterData`** / **`LevelData`** (in `character.ts`):  
  `LevelData`: `{ hp, attack, defense }`. `CharacterData`: map of level string → `LevelData`. Used for base stats at a given level.
- **`CharacterList`** / **`CharacterListItem`** (in `characters.ts`):  
  List of characters by rating; each item has `key` and `name`.
- Attack and buff structures are consistent across characters; exact types are defined in the respective files (e.g. attack objects with `key`, damage type, multipliers). The codebase is gradually adding explicit interfaces for these.

## Names and keys

A character's **key** (its folder name, e.g. `Carlotta`, `RoverAeroFemale`) is its identity everywhere: the character store, exports, rotations, workers. Its **name** is display text. `getCharacterRosterDisplayName(key)` gives the English name and stays English (the calculator, workers and assistant use it). Components show `characterDisplayName(key)` from `src/i18n/displayNames.ts` instead, which gives the name in the player's chosen language with English as the fallback ([src-i18n.md](./src-i18n.md)). Never store or compare a display name.

## Adding a new character

1. Create a folder under `src/characters/<Name>/` (key format matches `getCharactersAvailable`).
2. Add `character.ts` (base stats by level), `basic.ts`, and all required `*Attacks.ts` and `buffs.ts`, `resonanceChains.ts`, `presets.ts` as needed.
3. Export everything via `index.ts` using `getData()`.
4. Register the character in `characters.ts`: add to `getCharactersAvailable()` and `allCharactersList` with correct `element` and `weapon`.
5. Write the other languages' text: `npm run cli -- generate character` does it; otherwise `npm run cli -- backfill text --character <Key>`.

## Usage

- **Calculator**: Loads a character with `getCharByName(characterKey)` to get base stats, attacks, buffs, resonance chains, and rotations, then feeds them into stats and damage calculation.
- **Components**: Character selectors use `getCharactersAvailable()`; the rest of the UI gets data from the store and the loaded character object.
