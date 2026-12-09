import { readAuthConfig } from "../_lib/config.js";
import { readAgentConfig } from "../_lib/agent/config.js";
import { loadGameData } from "../_lib/agent/context.js";
import { createOpenAIRunner, handleAgentChat } from "../_lib/agent/handler.js";

const deps = () => ({
  authConfig: readAuthConfig(),
  agentConfig: readAgentConfig(),
  loadGameData,
  createRunner: createOpenAIRunner,
  // Counts and timings only, never message text or build data.
  log: (line: Record<string, unknown>) => console.info(JSON.stringify(line)),
});

/** POST /api/agent/chat: the private build assistant (ADR 0065). Other methods get a 405. */
export function POST(request: Request): Promise<Response> {
  return handleAgentChat(request, deps());
}

export function GET(request: Request): Promise<Response> {
  return handleAgentChat(request, deps());
}
