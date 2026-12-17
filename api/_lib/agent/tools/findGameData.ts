import { z } from "zod";
import { defineAgentTool, fuzzyMatches } from "./shared.js";

type Kind = "character" | "weapon" | "echo" | "set";

/** Name → key lookup, so other tools and cards get exact keys. */
export const findGameData = defineAgentTool({
  name: "find_game_data",
  description:
    "Look up released characters, weapons, echoes or echo sets by (partial) name and get their exact keys. Use before any tool or card that needs a key you aren't sure of.",
  parameters: z.object({
    query: z.string().min(1).max(60).describe("A name or part of one, e.g. 'last dance' or 'carlotta'"),
    kind: z.enum(["character", "weapon", "echo", "set", "any"]).nullable().describe("Limit the search; null searches everything"),
  }),
  step: "Looking up game data",
  execute: ({ query, kind }, { gameData }) => {
    const pools: Array<[Kind, Array<{ key: string; name: string }>]> = [
      ["character", Object.values(gameData.characters)],
      ["weapon", Object.values(gameData.weapons)],
      ["echo", Object.values(gameData.echoes)],
      ["set", Object.values(gameData.echoSets)],
    ];
    const results = pools
      .filter(([poolKind]) => !kind || kind === "any" || kind === poolKind)
      .flatMap(([poolKind, entries]) => fuzzyMatches(query, entries, 5).map((e) => ({ kind: poolKind, key: e.key, name: e.name })));
    return results.length ? { results: results.slice(0, 8) } : { error: "no_match", suggestions: [] };
  },
});
