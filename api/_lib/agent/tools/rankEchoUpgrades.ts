import { z } from "zod";
import { compactEcho, defineAgentTool, round } from "./shared.js";

/** Every equipped echo, weakest first, with replacements and tuning picks, precomputed by the calculator. */
export const rankEchoUpgrades = defineAgentTool({
  name: "rank_echo_upgrades",
  description:
    "For the open character: every equipped echo slot, weakest first, with the app's grade (E, D, C, B, A, S, SS, SSS; '*' = not fully tuned), the character's priority substats it's missing, the best replacements from the user's inventory with the rotation damage change of each swap (percent: 6.2 means +6.2%) and who else wears each one now (equippedBy), and what to farm when the inventory has nothing better. Plus unfinished echoes most worth tuning (chance to reach double crit), only ones that fit an equipped slot's cost, main stat and set. Quote the numbers, never estimate your own.",
  parameters: z.object({}),
  step: "Ranking your echoes",
  execute: (_input, { snapshot }) => {
    if (!snapshot.build) return { error: "no_build" };
    const slots = [...snapshot.echoUpgrades]
      .sort((a, b) => (a.current.score ?? -1) - (b.current.score ?? -1) || a.slot - b.slot)
      .map((upgrade) => {
        const replacements = upgrade.candidates.slice(0, 3).map((c) => ({
          ...compactEcho(c),
          deltaPct: round(c.deltaPct),
          // Other resonators wearing it now; swapping takes it off them (#773).
          ...(c.equippedBy?.length ? { equippedBy: c.equippedBy } : {}),
        }));
        const current = upgrade.current;
        return {
          slot: upgrade.slot + 1,
          grade: compactEcho(current).grade,
          score: round(current.score, 0),
          current: compactEcho(current),
          // Saved on the character but not in the inventory: graded, but no card can be shown for it.
          ...(current.key && !current.inInventory ? { inInventory: false } : {}),
          missingPrioritySubstats: upgrade.missingPrioritySubstats,
          bestGainPct: replacements[0]?.deltaPct ?? null,
          replacements,
          ...(replacements.length
            ? {}
            : {
                note: snapshot.build?.rotation
                  ? "No better echo in the inventory for this slot. If it's weak, farm or tune a replacement."
                  : "No rotation to measure swaps with. If it's weak, farm or tune a replacement.",
                whatToFarm: {
                  cost: current.cost,
                  mainStat: current.mainStat,
                  set: current.set,
                  prioritySubstats: snapshot.build?.prioritySubstats ?? [],
                },
              }),
        };
      });
    return {
      slots,
      emptySlots: snapshot.build.echoes.filter((e) => e.echoId === null && e.key === null).length,
      worthTuning: snapshot.tuning.slice(0, 5).map((pick) => ({
        ...compactEcho(pick.echo),
        tunedSubstats: pick.tunedCount,
        doubleCritChancePct: round(pick.chancePct),
        verdict: pick.tag,
      })),
      gradeGuide: "Grades from weakest: E, D, C, B, A, S, SS, SSS. C or lower is worth replacing even with nothing better in the inventory.",
    };
  },
});
