import { z } from "zod";
import { defineAgentTool } from "./shared.js";

const LIMIT = 80;

/** The user's roster, for team and "who should I build" questions. */
export const listMyCharacters = defineAgentTool({
  name: "list_my_characters",
  description: "Characters the user has saved builds for: key, name, level and sequence (0-6).",
  parameters: z.object({}),
  step: "Checking your characters",
  execute: (_input, { snapshot }) => ({
    count: snapshot.roster.length,
    characters: snapshot.roster.slice(0, LIMIT).map((c) => ({ key: c.key, name: c.name, level: c.level, sequence: c.sequence })),
  }),
});
