import { z } from "zod";
import type { AgentWeaponOption } from "../../../../src/agent/protocol.js";
import { contextCharacter, defineAgentTool, isToolError, recommendedWeapons, round } from "./shared.js";
import { kitText, passiveNeeds } from "./weaponNeeds.js";

const LIMIT = 8;
const OTHERS_LIMIT = 5;

/**
 * Weapon options, precomputed by the calculator. The signature and suggested
 * weapons are ranked on the app's figure (passive fully active). Others are
 * ranked with their passive off: the app can't tell whether this kit can
 * trigger their passive, and a passive it can't trigger made an unsuitable
 * weapon look best (#770).
 */
export const compareWeapons = defineAgentTool({
  name: "compare_weapons",
  description:
    "Weapons the open character can use vs. their current weapon. `recommended` (signature and suggested weapons) is ranked by damageChangePct, the app's own figure with the passive active. `others` are ranked by statOnlyPct (passive off), because their passive may not trigger with this kit; ifPassiveTriggersPct is only an upper bound, and passiveNeeds says what the passive depends on and whether this kit mentions it. Percent: 34.2 means +34.2%. Numbers are precomputed by the app's calculator; quote them, never estimate your own.",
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
    const { signature, suggested } = recommendedWeapons(context);
    const character = contextCharacter(context, snapshot.build.characterKey);
    const kit = isToolError(character) ? "" : kitText(character.kit);
    const isRecommended = (w: AgentWeaponOption) => w.key === signature || suggested.has(w.key);
    const toRecommended = (w: AgentWeaponOption) => ({
      key: w.key,
      name: w.name,
      rarity: w.rarity,
      signature: w.key === signature,
      suggestedAs: suggested.get(w.key) ?? null,
      damageChangePct: round(w.fullyBuffedPct),
      statOnlyPct: round(w.statOnlyPct),
    });
    const toOther = (w: AgentWeaponOption) => ({
      key: w.key,
      name: w.name,
      rarity: w.rarity,
      statOnlyPct: round(w.statOnlyPct),
      ifPassiveTriggersPct: round(w.fullyBuffedPct),
      // What the passive hangs on, and whether this character's kit mentions it (#773).
      passiveNeeds: passiveNeeds(context.gameData.weapons[w.key]?.passive ?? "", kit),
    });
    const byFull = (a: AgentWeaponOption, b: AgentWeaponOption) => (b.fullyBuffedPct ?? -Infinity) - (a.fullyBuffedPct ?? -Infinity);
    const byStatOnly = (a: AgentWeaponOption, b: AgentWeaponOption) => (b.statOnlyPct ?? -Infinity) - (a.statOnlyPct ?? -Infinity);

    const candidates = snapshot.weapons.filter((w) => w.key !== snapshot.build?.weapon?.key);
    const recommended = candidates.filter(isRecommended).sort(byFull);
    const others = candidates.filter((w) => !isRecommended(w)).sort(byStatOnly);
    const ofRarity = (w: AgentWeaponOption) => rarity === null || w.rarity === rarity;
    const signatureWeapon = recommended.find((w) => w.key === signature);
    const bestOther = recommended.find((w) => w.key !== signature);
    return {
      current: snapshot.build.weapon,
      currentIsSignature: snapshot.build.weapon?.key === signature,
      signature: signatureWeapon ? toRecommended(signatureWeapon) : null,
      bestAlternative: bestOther ? toRecommended(bestOther) : null,
      recommended: recommended.filter(ofRarity).slice(0, LIMIT).map(toRecommended),
      others: others.filter(ofRarity).slice(0, OTHERS_LIMIT).map(toOther),
      note:
        "recommended: the signature and the app's suggested weapons for this character; damageChangePct is the rotation damage change with the passive active (what the app's weapon browser shows), statOnlyPct is the lower bound with it off. others: not suggested for this character, ranked with the passive off; ifPassiveTriggersPct assumes a passive this kit may not be able to trigger, so never recommend one of them over a recommended weapon on that figure. passiveNeeds lists mechanics the passive depends on; kitMentions false means this character's kit doesn't mention it, so the passive likely won't trigger for them. Each option is at R1, compared with the current weapon at its current refinement.",
    };
  },
});
