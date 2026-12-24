---
status: accepted
date: 2026-12-24
tags: [echoes, optimizer, inventory, scanner, wavescan]
---

# 71. Phantom echoes are a skin: keep their saved keys, compare by the regular echo

## Context

In the game, a Phantom echo is a regular echo wearing a skin that can be turned on and off. The app had them as separate echoes, so choosing Phantom: Crownless as an optimizer main echo didn't find a regular Crownless, one loadout could hold both, and scanning an echo again after changing its skin added a copy (issue #837).

All 42 Phantoms have a regular version with the same class, sets, skill and buffs. Their keys are saved in inventories, builds, rotations, presets and backups, and installed copies of Wavescan read and export them.

## Decision

1. **Keep the saved keys, no migration.** `PhantomCrownless` means "Crownless with the skin on". The registry keeps its Phantom entries.
2. **Compare by the regular echo.** `src/echoes/phantomSkins.ts` maps a key to its regular version (`baseEchoKey`, `isSameEcho`, `pickBySkin`). The optimizer, duplicate checks, main echo buffs and frame data go through it. Names and pictures use the saved key.
3. **Buff settings move when the skin switches.** An echo with one unnamed buff saves its setting under its own key, so 21 Phantoms use a different buff key from their regular version. `switchMainEchoSkin` copies the setting across. The calculator only reads the equipped version's own key: falling back to the other version's could turn on a leftover setting and change an existing build's numbers.
4. **Pickers list each echo once** (`pickableEchoes`). A Phantom toggle in the echo editors sets the skin, and is disabled while the echo is locked. Searching "Phantom" finds echoes that have the skin.
5. **Imports that read the name update an owned echo's skin**, locked or not, instead of adding a copy: the built-in scanner and Wavescan. Discord build cards don't, because they guess it from the picture.

## Consequences

- Pros: no saved data is rewritten, old backups and shared rotations still work, and reverting the code is safe. The public scanner files don't change.
- Cons: any new code that compares echo keys directly will treat the two versions as different echoes.
- Setups saved with both versions of an echo as main echoes show it once.

## Guidance for agents

- **Do** compare echoes with `isSameEcho` or `baseEchoKey`, never `===` on keys, unless the skin itself matters.
- **Do** switch a skin through `useEchoSkin`, so every build wearing the echo follows.
- **Don't** remove Phantom entries from `mainEchoesData`: saved data, the scanner and Wavescan need them.
- **Do** add a new Phantom under `Phantom<RegularKey>`; if its regular key differs, add it to the override map. `tests/echoes/phantomSkins.test.ts` fails until each Phantom has a matching regular echo.
- Phantom **enemies** are separate and unaffected.

## Related

- [ADR 0040](./0040-optimizer-buffs-from-calculator.md): optimizer buff settings
- [ADR 0041](./0041-signed-scanner-data-and-assets.md): the scanner files
- [src-echoes.md](../src-echoes.md), [scanner.md](../scanner.md), [wavescan-import.md](../wavescan-import.md)
