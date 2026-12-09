import { z } from "zod";
import { contextCharacter, defineAgentTool, isToolError, ownedSequence } from "./shared.js";

/** How a character plays, from the app's own kit data. */
export const getCharacterKit = defineAgentTool({
  name: "get_character_kit",
  description:
    "A released character's kit: attacks grouped by type with their descriptions, buffs and inherent skills, stat bonuses, resonance chain nodes (marked owned when the user has that sequence), common rotations, substat priorities and suggested weapons.",
  parameters: z.object({
    character: z.string().max(60).nullable().describe("Character key or name; null for the character open in the calculator"),
  }),
  step: "Reading the kit",
  execute: ({ character }, context) => {
    const found = contextCharacter(context, character);
    if (isToolError(found)) return found;
    const sequence = ownedSequence(context, found.key);
    return {
      key: found.key,
      name: found.name,
      rarity: found.rarity,
      element: found.element,
      weaponType: found.weaponType,
      owned: sequence !== null,
      sequence,
      attacks: found.kit.groups,
      effects: found.kit.effects,
      statBonuses: found.kit.statBonuses,
      resonanceChain: found.kit.chains.map((node) => ({
        ...node,
        owned: sequence !== null ? node.node <= sequence : null,
      })),
      rotations: found.kit.rotations,
      substatPriorities: found.substatPriorities.map((p) => p.label),
      signatureWeapon: found.signatureWeapon,
      suggestedWeapons: found.suggestedWeapons,
    };
  },
});
