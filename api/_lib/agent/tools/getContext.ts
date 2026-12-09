import { z } from "zod";
import { defineAgentTool } from "./shared.js";

/** Who the conversation is about, before anything else is read. */
export const getContext = defineAgentTool({
  name: "get_context",
  description:
    "The character the user has open in the calculator (key and name), whether their build has been read, and how many characters they own. Call first when unsure who 'this character' or 'my build' means.",
  parameters: z.object({}),
  step: null,
  execute: (_input, { snapshot, gameData }) => {
    const key = snapshot.characterKey;
    return {
      character: key ? { key, name: gameData.characters[key]?.name ?? snapshot.build?.name ?? key } : null,
      hasBuild: snapshot.build !== null,
      hasRotationNumbers: snapshot.build?.rotation != null,
      ownedCharacters: snapshot.roster.length,
    };
  },
});
