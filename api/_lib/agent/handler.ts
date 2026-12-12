/**
 * POST /api/agent/chat (ADR 0065): checks access and input, runs the
 * orchestrator with the Agents SDK, and streams our own small event protocol
 * (src/agent/protocol.ts) back as server-sent events.
 *
 * Every refusal happens before any model call, in this order: method, the
 * signed session with the `private` grant (ADR 0064), same-origin, JSON
 * content type, configured + AGENT_ENABLED, body size, schema, then the
 * user's message limit (#776), so a malformed request doesn't use it up.
 */
import { getGlobalTraceProvider, type Runner } from "@openai/agents";
import { AGENT_MAX_BODY_BYTES, encodeAgentEvent, type AgentErrorCode, type AgentEvent, type AgentRemaining } from "../../../src/agent/protocol.js";
import type { AgentGameData } from "../../../src/agent/gameData.js";
import type { AuthConfig } from "../config.js";
import { isSameOrigin, requireGrant } from "../handlers.js";
import { GRANT_PRIVATE } from "../session.js";
import type { AgentModels } from "./agents/index.js";
import type { AgentConfig } from "./config.js";
import { runAgentTurn } from "./run.js";
import { chatRequestSchema, type ChatRequest } from "./schema.js";
import { checkUserLimit, userLimitMessage, type LimitStore } from "./userLimit.js";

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

  let gameData: AgentGameData;
  try {
    gameData = await deps.loadGameData();
  } catch (error) {
    deps.log?.({ event: "agent_game_data_missing", error: String(error) });
    return refuse(503, "not_configured", "The assistant's game data is missing.");
  }

  const abort = new AbortController();
  request.signal?.addEventListener("abort", () => abort.abort(), { once: true });
  const encoder = new TextEncoder();
  const startedAt = Date.now();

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
      const turn = await runAgentTurn({
        createRunner: () => deps.createRunner(config),
        config,
        models: deps.models ?? { orchestrator: config.model, advisor: config.advisorModel },
        snapshot: parsed.snapshot,
        gameData,
        messages: parsed.messages,
        emit,
        signal: abort.signal,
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
      try {
        if (!config.tracingDisabled) {
          await getGlobalTraceProvider()
            .forceFlush()
            .catch(() => undefined);
        }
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

