import { z } from "zod";
import { compactEcho, defineAgentTool, round } from "./shared.js";

/** Echo swaps and tuning picks, precomputed by the calculator. */
export const rankEchoUpgrades = defineAgentTool({
  name: "rank_echo_upgrades",
  description:
    "For the open character: each equipped echo slot with the best replacements from the user's inventory and the rotation damage change of each swap (precomputed by the calculator), weakest slots first; plus unfinished echoes most worth tuning (chance to reach double crit). Quote the numbers, never estimate your own.",
  parameters: z.object({}),
  step: "Ranking your echoes",
  execute: (_input, { snapshot }) => {
    if (!snapshot.build) return { error: "no_build" };
    const slots = snapshot.echoUpgrades
      .map((upgrade) => ({
        slot: upgrade.slot + 1,
        current: compactEcho(upgrade.current),
        bestGainPct: round(upgrade.candidates[0]?.deltaPct ?? null),
        replacements: upgrade.candidates.slice(0, 3).map((c) => ({ ...compactEcho(c), deltaPct: round(c.deltaPct) })),
      }))
      .sort((a, b) => (b.bestGainPct ?? -Infinity) - (a.bestGainPct ?? -Infinity));
    return {
      slots,
      worthTuning: snapshot.tuning.slice(0, 5).map((pick) => ({
        ...compactEcho(pick.echo),
        tunedSubstats: pick.tunedCount,
        doubleCritChancePct: round(pick.chancePct),
        verdict: pick.tag,
      })),
      note: snapshot.echoUpgrades.length ? undefined : "No better echoes found in the inventory, or no rotation to compare with.",
    };
  },
});
