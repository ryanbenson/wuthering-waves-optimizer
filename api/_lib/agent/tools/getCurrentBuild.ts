import { z } from "zod";
import { compactEcho, defineAgentTool, round } from "./shared.js";

/** The open character's build, as the calculator shows it. */
export const getCurrentBuild = defineAgentTool({
  name: "get_current_build",
  description:
    "The user's build for the character open in the calculator: level, sequence, talents, weapon and refinement, the 5 echoes (main stat, substats, Substat Score 0-100), final stats, rotation damage with its biggest attacks (sharePct: percent of the rotation's damage) and the enemy the numbers assume. Numbers come from the app's calculator.",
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
      rotationDamage: build.rotation
        ? {
            damage: round(build.rotation.damage, 0),
            type: build.rotation.damageType,
            ...(build.rotation.label ? { measuredOn: build.rotation.label } : {}),
            ...(build.rotation.topAttacks?.length
              ? {
                  topAttacks: build.rotation.topAttacks.map((attack) => ({
                    attack: attack.label,
                    type: attack.type,
                    damage: round(attack.damage, 0),
                    timesUsed: attack.times,
                    sharePct: round(attack.sharePct),
                  })),
                }
              : {}),
          }
        : null,
      enemy: { level: build.enemy.level, baseDef: build.enemy.baseDef, type: build.enemy.type, resistancePct: round(build.enemy.resistancePct) },
    };
  },
});
