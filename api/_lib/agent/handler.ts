/**
 * POST /api/agent/chat (ADR 0065): checks access and input, runs the
 * orchestrator with the Agents SDK, and streams our own small event protocol
 * (src/agent/protocol.ts) back as server-sent events.
 *
 * Every refusal happens before any model call, in this order: method, the
 * signed session with the `private` grant (ADR 0064), same-origin, JSON
 * content type, configured + AGENT_ENABLED, body size, schema, then the
 * user's message limit (#776), so a malformed request doesn't use it up.
 *
 * A suggested "How does {name} work?" (intent kitSummary, #782) is answered
 * from the shared summary cache when it can be, without counting against
 * the limit; only a miss counts and writes a new one.
 */
import { getGlobalTraceProvider, type Runner } from "@openai/agents";
import { AGENT_MAX_BODY_BYTES, encodeAgentEvent, type AgentErrorCode, type AgentEvent, type AgentRemaining } from "../../../src/agent/protocol.js";
import type { AgentGameData } from "../../../src/agent/gameData.js";
import type { AuthConfig } from "../config.js";
import { isSameOrigin, requireGrant } from "../handlers.js";
import { GRANT_PRIVATE } from "../session.js";
import type { AgentModels } from "./agents/index.js";
import type { AgentConfig } from "./config.js";
import { decodeKitSummary, encodeKitSummary, isCacheable, kitSummaryInput, kitSummaryKey, replayKitSummary, runKitSummary } from "./kitSummary.js";
import { runAgentTurn } from "./run.js";
import { chatRequestSchema, type ChatRequest } from "./schema.js";
import type { SummaryCache } from "./summaryCache.js";
import { checkUserLimit, peekUserLimit, userLimitMessage, type LimitStore } from "./userLimit.js";

export { createOpenAIRunner, mapRunError } from "./run.js";

export type AgentChatDeps = {
  authConfig: AuthConfig | null;
  agentConfig: AgentConfig | null;
  loadGameData: () => Promise<AgentGameData>;
  /** The SDK runner; tests pass one with a scripted model. */
  createRunner: (config: AgentConfig) => Runner;
  /** Model names or overrides (tests). Defaults to the config's. */
  models?: AgentModels;
  /** Where per-user message counts live (#776); without one, no per-user limit is applied. */
  limitStore?: LimitStore;
  /** The shared kit summaries (#782); without one, every summary is written fresh. */
  summaryCache?: SummaryCache;
  log?: (line: Record<string, unknown>) => void;
};

const NO_STORE = { "Cache-Control": "no-store" };

function refuse(
  status: number,
  error: AgentErrorCode | "method_not_allowed" | "payload_too_large" | "unsupported_media_type",
  message?: string,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify({ error, ...(message ? { message } : {}) }), {
    status,
    headers: { "Content-Type": "application/json", ...NO_STORE, ...headers },
  });
}

export async function handleAgentChat(request: Request, deps: AgentChatDeps): Promise<Response> {
  if (request.method !== "POST") return refuse(405, "method_not_allowed");

  const access = await requireGrant(request, deps.authConfig, GRANT_PRIVATE);
  if (access.response) return access.response;
  if (!isSameOrigin(request, deps.authConfig)) return refuse(403, "forbidden");
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return refuse(415, "unsupported_media_type");
  }

  const config = deps.agentConfig;
  if (!config) return refuse(503, "not_configured", "The assistant isn't set up on this server.");
  if (!config.enabled) return refuse(503, "disabled", "The assistant is switched off right now.");

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > AGENT_MAX_BODY_BYTES) return refuse(413, "payload_too_large");
  const body = await request.arrayBuffer();
  if (body.byteLength > AGENT_MAX_BODY_BYTES) return refuse(413, "payload_too_large");

  let parsed: ChatRequest;
  try {
    const result = chatRequestSchema.safeParse(JSON.parse(new TextDecoder().decode(body)));
    if (!result.success) return refuse(400, "bad_request", result.error.issues[0]?.message ?? "Invalid request.");
    parsed = result.data;
  } catch {
    return refuse(400, "bad_request", "Invalid JSON.");
  }

  // Game data comes first: a summary request for a character it doesn't have is refused before it counts.
  let gameData: AgentGameData;
  try {
    gameData = await deps.loadGameData();
  } catch (error) {
    deps.log?.({ event: "agent_game_data_missing", error: String(error) });
    return refuse(503, "not_configured", "The assistant's game data is missing.");
  }

  let kitSummary: { facts: NonNullable<ReturnType<typeof kitSummaryInput>>; key: string } | null = null;
  if (parsed.intent?.kind === "kitSummary") {
    // The released roster only, so unreleased characters are never written or stored.
    const facts = kitSummaryInput(gameData, parsed.intent.characterKey);
    if (!facts) return refuse(400, "bad_request", "Unknown character.");
    const model = (deps.models ?? { orchestrator: config.model }).orchestrator;
    kitSummary = { facts, key: await kitSummaryKey(facts, model) };
    const cached = await readSummary(deps, kitSummary.key);
    if (cached) {
      // Free: it doesn't count, so only read what's left.
      const left =
        deps.limitStore && deps.authConfig
          ? await peekUserLimit({ userId: access.session.sub, secret: deps.authConfig.sessionSecret, limits: config.userLimits, store: deps.limitStore })
          : null;
      deps.log?.({ event: "agent_kit_summary", cache: "hit" });
      return streamEvents(request, async (emit) => replayKitSummary(cached, emit, left ?? undefined));
    }
  }

  let remaining: AgentRemaining | undefined;
  if (deps.limitStore && deps.authConfig) {
    const limit = await checkUserLimit({
      userId: access.session.sub,
      secret: deps.authConfig.sessionSecret,
      limits: config.userLimits,
      store: deps.limitStore,
    });
    if (!limit.allowed) {
      deps.log?.({ event: "agent_user_limited", window: limit.window });
      return refuse(429, "user_rate_limited", userLimitMessage(limit.retryAfterSeconds), {
        "Retry-After": String(limit.retryAfterSeconds),
      });
    }
    if ("storeError" in limit) deps.log?.({ event: "agent_limit_store_error", error: limit.storeError });
    else remaining = limit.remaining;
  }

  const startedAt = Date.now();

  if (kitSummary) {
    const { facts, key } = kitSummary;
    return streamEvents(request, async (emit, signal) => {
      const result = await runKitSummary({
        createRunner: () => deps.createRunner(config),
        config,
        model: (deps.models ?? { orchestrator: config.model }).orchestrator,
        facts,
        emit,
        signal,
        remaining,
      });
      if (result.error) {
        const cause = result.cause;
        deps.log?.({ event: "agent_run_error", code: result.error.code, error: cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause) });
      }
      // Shared with everyone, so only a complete answer whose numbers all check out.
      const stored = isCacheable(result) && (await writeSummary(deps, key, encodeKitSummary({ text: result.text, cards: result.cards })));
      deps.log?.({
        event: "agent_kit_summary",
        cache: "miss",
        stored,
        ms: Date.now() - startedAt,
        requests: result.usage.requests,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
        aborted: result.aborted,
        truncated: result.truncated,
        unverifiedCount: result.unverified.length,
      });
      await flushTraces(config);
    });
  }

  return streamEvents(request, async (emit, signal) => {
    const turn = await runAgentTurn({
      createRunner: () => deps.createRunner(config),
      config,
      models: deps.models ?? { orchestrator: config.model, advisor: config.advisorModel },
      snapshot: parsed.snapshot,
      gameData,
      messages: parsed.messages,
      emit,
      signal,
      remaining,
    });
    if (turn.error) {
      const cause = turn.cause;
      deps.log?.({ event: "agent_run_error", code: turn.error.code, error: cause instanceof Error ? `${cause.name}: ${cause.message}` : String(cause) });
    }
    // Counts and timings only, never message text or the numbers themselves.
    deps.log?.({
      event: "agent_run",
      ms: Date.now() - startedAt,
      requests: turn.usage.requests,
      inputTokens: turn.usage.inputTokens,
      outputTokens: turn.usage.outputTokens,
      aborted: turn.aborted,
      truncated: turn.truncated,
      budgetHit: turn.budgetHit,
      checked: turn.checked,
      unverifiedCount: turn.unverified.length,
    });
    await flushTraces(config);
  });
}

async function flushTraces(config: AgentConfig) {
  if (config.tracingDisabled) return;
  await getGlobalTraceProvider()
    .forceFlush()
    .catch(() => undefined);
}

/** A stored summary, or null on a miss or when the cache can't be read (then it's written fresh). */
async function readSummary(deps: AgentChatDeps, key: string) {
  if (!deps.summaryCache) return null;
  try {
    return decodeKitSummary(await deps.summaryCache.get(key));
  } catch (error) {
    deps.log?.({ event: "agent_summary_cache_error", op: "get", error: error instanceof Error ? error.message.slice(0, 120) : "failed" });
    return null;
  }
}

async function writeSummary(deps: AgentChatDeps, key: string, value: string): Promise<boolean> {
  if (!deps.summaryCache) return false;
  try {
    await deps.summaryCache.set(key, value);
    return true;
  } catch (error) {
    deps.log?.({ event: "agent_summary_cache_error", op: "set", error: error instanceof Error ? error.message.slice(0, 120) : "failed" });
    return false;
  }
}

/**
 * Streams the events `work` emits as server-sent events. The request's own
 * abort (the user pressing Stop, or closing the tab) reaches `work` as its signal.
 */
function streamEvents(
  request: Request,
  work: (emit: (event: AgentEvent) => void, signal: AbortSignal) => Promise<void>,
): Response {
  const abort = new AbortController();
  request.signal?.addEventListener("abort", () => abort.abort(), { once: true });
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const emit = (event: AgentEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(encodeAgentEvent(event)));
        } catch {
          closed = true;
        }
      };
      try {
        await work(emit, abort.signal);
      } finally {
        if (!closed) {
          closed = true;
          controller.close();
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
