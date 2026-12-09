import { z } from "zod";
import { contextCharacter, defineAgentTool, isToolError, round } from "./shared.js";

const LIMIT = 8;

/** Weapon options ranked by rotation damage, precomputed by the calculator. */
export const compareWeapons = defineAgentTool({
  name: "compare_weapons",
  description:
    "Weapons the open character can use, ranked by rotation damage change vs. their current weapon at R1 (stat only, and with passives fully active), flagged signature / suggested label / rarity. Numbers are precomputed by the app's calculator; quote them, never estimate your own.",
  parameters: z.object({
    rarity: z.number().int().min(1).max(5).nullable().describe("Only this rarity (e.g. 4 for budget options); null for all"),
  }),
  step: "Comparing weapons",
  execute: ({ rarity }, context) => {
    const { snapshot } = context;
    if (!snapshot.build) return { error: "no_build" };
    if (!snapshot.weapons.length) {
      return { error: "no_rotation", suggestions: ["Weapon comparisons need a rotation set up for this character."] };
    }
    const character = contextCharacter(context, snapshot.build.characterKey);
    const signature = isToolError(character) ? null : character.signatureWeapon;
    const suggested = new Map((isToolError(character) ? [] : character.suggestedWeapons).map((w) => [w.key, w.label]));
    const options = snapshot.weapons
      .filter((w) => w.key !== snapshot.build?.weapon?.key)
      .filter((w) => rarity === null || w.rarity === rarity)
      .sort((a, b) => (b.fullyBuffedPct ?? -Infinity) - (a.fullyBuffedPct ?? -Infinity))
      .slice(0, LIMIT)
      .map((w) => ({
        key: w.key,
        name: w.name,
        rarity: w.rarity,
        signature: w.key === signature,
        suggestedAs: suggested.get(w.key) ?? null,
        statOnlyPct: round(w.statOnlyPct),
        fullyBuffedPct: round(w.fullyBuffedPct),
      }));
    return { current: snapshot.build.weapon, options };
  },
});
