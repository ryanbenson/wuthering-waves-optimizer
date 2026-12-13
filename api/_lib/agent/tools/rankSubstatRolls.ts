import { z } from "zod";
import { defineAgentTool, round } from "./shared.js";

/** What one average roll of each priority substat adds to rotation damage, precomputed by the calculator (#781). */
export const rankSubstatRolls = defineAgentTool({
  name: "rank_substat_rolls",
  description:
    "For the open character: what one average roll of each of their priority substats would add to rotation damage right now, biggest first. gainPct is a percent (2.1 means +2.1%); rollValue is the roll's size (a percent for percent stats, points for flat ones). Use it for 'which substat should I roll for' or 'is Crit Rate or ATK% better for me'. Quote the numbers, never estimate your own.",
  parameters: z.object({}),
  step: "Measuring substat rolls",
  execute: (_input, { snapshot }) => {
    if (!snapshot.build) return { error: "no_build" };
    if (!snapshot.substatRolls.length) {
      return {
        error: "nothing_to_measure",
        suggestions: [
          snapshot.build.rotation
            ? "The character has no priority substats set, so there's nothing to rank."
            : "No rotation damage to measure against (the Live Result Bar shows a stat, healing or shield).",
        ],
      };
    }
    return {
      measuredOn: snapshot.build.rotation?.label ?? null,
      rolls: snapshot.substatRolls.map((roll) => ({
        stat: roll.stat,
        rollValue: round(roll.rollValue),
        gainPct: round(roll.gainPct, 2),
      })),
      note: "One average roll each, added to the current build. Gains shrink as a stat gets high (Crit Rate caps at 100%).",
    };
  },
});
