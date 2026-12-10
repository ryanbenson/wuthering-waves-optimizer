/** Writes the assistant's game data before the evals when it's missing (it's gitignored). */
import { existsSync } from "node:fs";
import { AGENT_GAME_DATA_PATH, writeAgentGameData } from "../../scripts/agentGameData";

export default async function setup() {
  if (existsSync(AGENT_GAME_DATA_PATH)) return;
  const written = await writeAgentGameData();
  console.log(`Wrote the assistant's game data (${written.characters} characters).`);
}
