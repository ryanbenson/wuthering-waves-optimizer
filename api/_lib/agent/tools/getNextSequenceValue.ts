import { z } from "zod";
import { defineAgentTool, round } from "./shared.js";

/** What the open character's next sequence node adds to rotation damage, precomputed by the calculator (#781). */
export const getNextSequenceValue = defineAgentTool({
  name: "get_next_sequence_value",
  description:
    "For the open character: their current sequence and how much the next sequence node would add to rotation damage (gainPct is a percent: 12.4 means +12.4%), measured by switching it on in a copy of the build. Counts only damage from the node's buffs to the current rotation: not new attacks the node unlocks, utility or survival. Use it for 'is S2 worth it' questions about the next node.",
  parameters: z.object({}),
  step: "Measuring the next sequence",
  execute: (_input, { snapshot }) => {
    const build = snapshot.build;
    if (!build) return { error: "no_build" };
    const next = snapshot.nextSequence;
    if (!next) {
      return {
        currentSequence: build.sequence,
        error: build.rotation ? "max_sequence" : "nothing_to_measure",
        suggestions: [
          build.rotation
            ? "Every sequence node is already switched on."
            : "No rotation damage to measure against (the Live Result Bar shows a stat, healing or shield).",
        ],
      };
    }
    return {
      currentSequence: build.sequence,
      nextSequence: next.sequence,
      gainPct: round(next.gainPct),
      measuredOn: build.rotation?.label ?? null,
      covers:
        "Damage from the node's buffs to the current rotation only. New attacks the node unlocks, utility and survival aren't counted; 0 can mean the node does something else.",
    };
  },
});
