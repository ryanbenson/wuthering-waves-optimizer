---
status: accepted
date: 2026-12-17
tags: [calculator, enemies, formulas, components]
---

# 70. Enemy Defense Levels: store the base DEF; Tune Concord ignores all DEF

## Context

The calculator assumed every enemy has the same DEF, `8 × level + 792`. The game's growth table gives the real formula, `floor(baseDef × (10000 + 100 × (level − 1)) / 10000)`, and ours is that formula with a base DEF of 800. Every released enemy with stats has 800 (277 checked on 2026-12-17). Version 4.0 adds enemies with a higher base DEF and shows a "Defense Level" (1 to 3) by the HP bar. Theorycrafters report 1600 for level 3, which makes hits about 33% weaker at level 90. Version 4.0 also adds Tune Concord DMG, which ignores 100% of the enemy's DEF (issue #791).

## Decision

1. **Base DEF is an input to the formulas.** `getEnemyDefense`, `getDefenseModifier` and every damage formula that uses DEF take `enemyBaseDef` as an optional last argument, 800 by default, so existing callers get the same numbers.
2. **Save the base DEF, not the Defense Level** (`enemyBaseDef`, on the character and on the team's `enemyConfig`). What each level means is our reading of early data; the number is what the math uses. `src/enemies/defenseLevel.ts` maps between the two.
3. **No migration.** The field is optional and a missing value reads as 800 (`resolveEnemyBaseDef`), like the other enemy fields. 0 is a real value, so never use `|| 800`.
4. **One value for the whole fight.** The doubled DEF is part of an enemy's base stats, not a buff, so there is no per-rotation-step override.
5. **Players can always change it.** Picking an enemy fills it in, but the same enemy may have a different level in other content. Level 1 has no button because its value isn't known; Custom covers it.

   **Updated 2026-12-20:** the official 4.0 data confirms Level 1 is base DEF 0 (some new enemies whose description says their DEF is reduced) and Level 3 is 1600, so Level 1 now has a button. `getDefenseLevel` reads 0 as Level 1, anything up to 800 as 2 and higher as 3 (#827).
6. **Tune Concord hits are marked `subType: "TuneConcord"`** and keep `type: "TuneBreak"`, so Tune Break buffs still apply. `attacks.ts` sets their DEF Ignore to exactly 1 instead of adding to it, because a total above 1 would push the DEF multiplier above 1.

## Consequences

- Pros: old builds calculate exactly as before. New responders only need the `subType`. `generate enemies` fills in `baseDef` when it isn't 800.
- Cons: level 3 being 1600 is from theorycrafters, not the released game data. Check it at 4.0's release and re-run `generate enemies`.

  **Checked 2026-12-20** against the official 4.0 data: Level 3 is 1600 at every enemy class, and Level 1 is 0 (#827).

## Later: enemy damage-taken bonuses (#827)

Some 4.0 enemies "take X% more total Tune Concord DMG" (or Tune Rupture DMG), written in their description rather than as a stat. `generate enemies` reads that line (`parseEnemyVulnerability`) and writes `vulnerability: { kind, value }` on new enemies other than 1-cost ones; conditional or stacking lines are only listed for review. The bonus applies automatically whenever that enemy is picked, as Vulnerability (`enemyVulnerabilityFor` in `src/enemies/vulnerability.ts`), and only to the matching hits: Tune Concord is `subType: "TuneConcord"`, Tune Rupture is a Tune Break hit with no `subType`. It isn't saved in builds: it's looked up from the saved `enemyBrowserKey` (`resolveEnemyVulnerability`), so data fixes reach old builds without a migration. Older enemies with similar lines (Hyvatia, Adam Smasher and others) aren't covered yet.

**Updated 2027-01-02 (#828):** these lines raise the hit's **DMG Multiplier**, not its Vulnerability: in-game testing with Hyvatia and a theorycrafter confirmed that "takes 100% more total Tune Rupture DMG" adds up with other DMG Multiplier buffs. Lines worded the same way are treated the same, including the 4.0 enemies above; only Hyvatia's was tested. Denia's "takes 25% more DMG" has no "total" and stays Vulnerability (`zone: "vulnerability"`). The older enemies' always-on lines are applied too, so an enemy now has a list, `damageTaken`, and the names above became `parseEnemyDamageTaken`, `enemyDamageTakenFor` in `src/enemies/damageTaken.ts` and `resolveEnemyDamageTaken`. The new kinds are Hack, Echo Skill and Negative Status DMG, the last with an optional `except` for the status a Coleoid is immune to. "Negative Status" means the status damage itself (`type: "ElementalEffect"`, Glacio Bite included), not other hits that only carry a status `subType`. 1-cost enemies are still skipped, and conditional lines still aren't applied.

## Guidance for agents

- **Do** pass `enemyBaseDef` wherever `enemyLevel` goes into a damage formula.
- **Do** mark a new Tune Concord response with `subType: "TuneConcord"`; never list its attack key in the calculator.
- **Don't** list `baseDef` on an enemy whose value is 800.

## Related

- [ADR 0036](./0036-formulas-package.md): the formulas package
- [ADR 0020](./0020-enemy-workspace-redesign.md): the enemy panel
- [src-calculator.md](../src-calculator.md), [src-components.md](../src-components.md)
