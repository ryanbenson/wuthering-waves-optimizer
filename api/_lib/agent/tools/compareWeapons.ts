import { z } from "zod";
import { contextCharacter, defineAgentTool, isToolError, round } from "./shared.js";

const LIMIT = 8;

/** Weapon options ranked by rotation damage, precomputed by the calculator. */
export const compareWeapons = defineAgentTool({
  name: "compare_weapons",
  description:
    "Weapons the open character can use, ranked by the rotation damage change vs. their current weapon, flagged signature / suggested label / rarity. damageChangePct is the app's own figure (passive fully active), in percent: 34.2 means +34.2%. Numbers are precomputed by the app's calculator; quote them, never estimate your own.",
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
    const toOption = (w: (typeof snapshot.weapons)[number]) => ({
      key: w.key,
      name: w.name,
      rarity: w.rarity,
      signature: w.key === signature,
      suggestedAs: suggested.get(w.key) ?? null,
      damageChangePct: round(w.fullyBuffedPct),
      statOnlyPct: round(w.statOnlyPct),
    });
    const ranked = snapshot.weapons
      .filter((w) => w.key !== snapshot.build?.weapon?.key)
      .sort((a, b) => (b.fullyBuffedPct ?? -Infinity) - (a.fullyBuffedPct ?? -Infinity));
    const options = ranked.filter((w) => rarity === null || w.rarity === rarity).slice(0, LIMIT).map(toOption);
    const signatureWeapon = ranked.find((w) => w.key === signature);
    const bestOther = ranked.find((w) => w.key !== signature);
    return {
      current: snapshot.build.weapon,
      currentIsSignature: snapshot.build.weapon?.key === signature,
      signature: signatureWeapon ? toOption(signatureWeapon) : null,
      bestAlternative: bestOther ? toOption(bestOther) : null,
      options,
      note:
        "damageChangePct: rotation damage change in percent with the weapon's passive fully active (what the app's weapon browser shows). statOnlyPct: lower bound, passive not counted. Each option is at R1, compared with the current weapon at its current refinement.",
    };
  },
});
