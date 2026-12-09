import { z } from "zod";
import { compactEcho, defineAgentTool, round } from "./shared.js";

/** The open character's build, as the calculator shows it. */
export const getCurrentBuild = defineAgentTool({
  name: "get_current_build",
  description:
    "The user's build for the character open in the calculator: level, sequence, talents, weapon and refinement, the 5 echoes (main stat, substats, Substat Score 0-100), final stats and rotation damage. Numbers come from the app's calculator.",
  parameters: z.object({}),
  step: "Reading your build",
  execute: (_input, { snapshot }) => {
    const build = snapshot.build;
    if (!build) return { error: "no_build", suggestions: ["The user has no saved build for this character yet."] };
    return {
      character: { key: build.characterKey, name: build.name, element: build.element, weaponType: build.weaponType },
      level: build.level,
      sequence: build.sequence,
      talents: build.talents,
      weapon: build.weapon,
      echoes: build.echoes.map((echo, slot) => ({ slot: slot + 1, ...compactEcho(echo) })),
      stats: Object.fromEntries(build.stats.map((s) => [s.label, s.value])),
      rotationDamage: build.rotation ? { damage: round(build.rotation.damage, 0), type: build.rotation.damageType } : null,
    };
  },
});
