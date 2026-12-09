import { z } from "zod";
import { contextCharacter, defineAgentTool, isToolError, ownsCharacter } from "./shared.js";

/** The app's recommended teams, matched against the user's roster. */
export const getRecommendedTeams = defineAgentTool({
  name: "get_recommended_teams",
  description:
    "Recommended teams for a released character: the two teammates, team tags (e.g. Hypercarry), and whether the user owns each member. Only teams from the app's curated list.",
  parameters: z.object({
    character: z.string().max(60).nullable().describe("Character key or name; null for the character open in the calculator"),
  }),
  step: "Checking recommended teams",
  execute: ({ character }, context) => {
    const found = contextCharacter(context, character);
    if (isToolError(found)) return found;
    const member = (key: string) => ({ key, name: context.gameData.characters[key]?.name ?? key, owned: ownsCharacter(context, key) });
    const teams = found.teams.map((team) => {
      const members = team.members.map(member);
      return { members, tags: team.tags, ownsAll: members.every((m) => m.owned) };
    });
    return {
      character: member(found.key),
      teams,
      note: teams.length ? undefined : "No curated teams for this character yet.",
    };
  },
});
