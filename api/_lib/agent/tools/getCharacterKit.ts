import { z } from "zod";
import type { GameCharacter } from "../../../../src/agent/gameData.js";
import { contextCharacter, defineAgentTool, isToolError, ownedSequence } from "./shared.js";

/**
 * A character's kit as the app's data has it, with nothing about the user.
 * The tool adds what the user owns; the cached kit summaries (#782) use it
 * as it is, so one user's data never reaches another user's answer.
 */
export function kitFacts(character: GameCharacter) {
  return {
    key: character.key,
    name: character.name,
    rarity: character.rarity,
    element: character.element,
    weaponType: character.weaponType,
    attacks: character.kit.groups,
    effects: character.kit.effects,
    statBonuses: character.kit.statBonuses,
    resonanceChain: character.kit.chains,
    rotations: character.kit.rotations,
    substatPriorities: character.substatPriorities.map((p) => p.label),
    signatureWeapon: character.signatureWeapon,
    suggestedWeapons: character.suggestedWeapons,
  };
}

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
    const facts = kitFacts(found);
    return {
      ...facts,
      owned: sequence !== null,
      sequence,
      resonanceChain: facts.resonanceChain.map((node) => ({
        ...node,
        owned: sequence !== null ? node.node <= sequence : null,
      })),
    };
  },
});
