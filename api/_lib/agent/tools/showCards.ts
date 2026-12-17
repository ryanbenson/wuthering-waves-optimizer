import { z } from "zod";
import { emitCard } from "../context.js";
import { defineAgentTool, findSnapshotEcho, isToolError, recommendedWeapons, resolveCharacter, round } from "./shared.js";

const cardLabel = z.string().max(40).nullable().describe("A short tag on the card, e.g. 'Signature' or 'Replace this'; null for none");

/**
 * Cards are drawn by the browser from its own data; these tools only check
 * the key and send it (ADR 0065). Damage deltas come from the snapshot, never
 * from the model.
 */
export const showCharacterCard = defineAgentTool({
  name: "show_character_card",
  description: "Show a character card (portrait, element, weapon, the user's level and sequence) in the chat.",
  parameters: z.object({ character: z.string().max(60).describe("Character key or name"), label: cardLabel }),
  step: null,
  execute: ({ character, label }, context) => {
    const found = resolveCharacter(context.gameData, character);
    if (isToolError(found)) return found;
    emitCard(context, { kind: "character", key: found.key, ...(label ? { label } : {}) });
    return { shown: true };
  },
});

export const showWeaponCard = defineAgentTool({
  name: "show_weapon_card",
  description: "Show a weapon card (icon, rarity, main stat, passive, and the precomputed rotation damage change when known).",
  parameters: z.object({ weapon: z.string().max(60).describe("Weapon key from find_game_data or compare_weapons"), label: cardLabel }),
  step: null,
  execute: ({ weapon, label }, context) => {
    const found = context.gameData.weapons[weapon];
    if (!found) return { error: "unknown_key", suggestions: ["Use find_game_data to get the weapon key."] };
    // Same figure compare_weapons leads with: passive on for recommended weapons, off for others (#770).
    const option = context.snapshot.weapons.find((w) => w.key === weapon);
    const { signature, suggested } = recommendedWeapons(context);
    const delta = option && (option.key === signature || suggested.has(option.key)) ? option.fullyBuffedPct : option?.statOnlyPct;
    emitCard(context, {
      kind: "weapon",
      key: found.key,
      ...(label ? { label } : {}),
      ...(delta != null ? { deltaPct: round(delta) ?? undefined } : {}),
    });
    return { shown: true };
  },
});

export const showEchoCard = defineAgentTool({
  name: "show_echo_card",
  description:
    "Show one of the user's echoes (from get_current_build or rank_echo_upgrades, by echoId) as a card, with the precomputed swap gain when it's a replacement.",
  parameters: z.object({ echoId: z.string().max(80), label: cardLabel }),
  step: null,
  execute: ({ echoId, label }, context) => {
    const found = findSnapshotEcho(context, echoId);
    if (!found) return { error: "unknown_key", suggestions: ["Only echoIds from get_current_build or rank_echo_upgrades can be shown."] };
    emitCard(context, {
      kind: "echo",
      key: echoId,
      ...(label ? { label } : {}),
      ...(found.deltaPct != null ? { deltaPct: round(found.deltaPct) ?? undefined } : {}),
    });
    return { shown: true };
  },
});

export const showTeamCard = defineAgentTool({
  name: "show_team_card",
  description: "Show a team card: the main character and two teammates, marking members the user doesn't own.",
  parameters: z.object({
    character: z.string().max(60).nullable().describe("Main character key or name; null for the open character"),
    teammates: z.array(z.string().max(60)).length(2).describe("The two teammates' keys or names"),
  }),
  step: null,
  execute: ({ character, teammates }, context) => {
    const main = resolveCharacter(context.gameData, character ?? context.snapshot.characterKey ?? "");
    if (isToolError(main)) return main;
    const members = teammates.map((t) => resolveCharacter(context.gameData, t));
    const bad = members.find(isToolError);
    if (bad) return bad;
    const keys = [main.key, ...members.map((m) => (isToolError(m) ? "" : m.key))];
    if (new Set(keys).size !== 3) return { error: "duplicate_member" };
    const tags = main.teams.find((t) => t.members.every((m) => keys.includes(m)))?.tags ?? [];
    emitCard(context, { kind: "team", key: keys.join("+"), ...(tags.length ? { label: tags.join(" · ") } : {}) });
    return { shown: true };
  },
});
