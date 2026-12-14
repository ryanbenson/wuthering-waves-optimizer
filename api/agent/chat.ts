import { readAuthConfig } from "../_lib/config.js";
import { readAgentConfig } from "../_lib/agent/config.js";
import { loadGameData } from "../_lib/agent/context.js";
import { createOpenAIRunner, handleAgentChat } from "../_lib/agent/handler.js";
import { createMemorySummaryCache, createUpstashSummaryCache, type SummaryCache } from "../_lib/agent/summaryCache.js";
import {
  createMemoryStore,
  createUpstashStore,
  type LimitStore,
} from "../_lib/agent/userLimit.js";

// Kept for the life of the instance: the memory fallback has to outlive one request (#776).
let memoryStore: LimitStore | null = null;

function limitStoreFor(
  config: ReturnType<typeof readAgentConfig>,
): LimitStore | undefined {
  if (!config) return undefined;
  if (config.limitStore) return createUpstashStore(config.limitStore);
  memoryStore ??= createMemoryStore();
  return memoryStore;
}

// The same: kit summaries without Upstash are kept per instance (#782).
let memorySummaries: SummaryCache | null = null;

function summaryCacheFor(config: ReturnType<typeof readAgentConfig>): SummaryCache | undefined {
  if (!config) return undefined;
  if (config.limitStore) return createUpstashSummaryCache(config.limitStore);
  memorySummaries ??= createMemorySummaryCache();
  return memorySummaries;
}

const deps = () => {
  const agentConfig = readAgentConfig();
  return {
    authConfig: readAuthConfig(),
    agentConfig,
    limitStore: limitStoreFor(agentConfig),
    summaryCache: summaryCacheFor(agentConfig),
    loadGameData,
    createRunner: createOpenAIRunner,
    // Counts and timings only, never message text or build data.
    log: (line: Record<string, unknown>) => console.info(JSON.stringify(line)),
  };
};

/** POST /api/agent/chat: the private build assistant (ADR 0065). Other methods get a 405. */
export function POST(request: Request): Promise<Response> {
  return handleAgentChat(request, deps());
}

export function GET(request: Request): Promise<Response> {
  return handleAgentChat(request, deps());
}
