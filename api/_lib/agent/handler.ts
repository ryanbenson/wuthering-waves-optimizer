/**
 * POST /api/agent/chat (ADR 0065): checks access and input, runs the
 * orchestrator with the Agents SDK, and streams our own small event protocol
 * (src/agent/protocol.ts) back as server-sent events.
 *
 * Every refusal happens before any model call, in this order: method, the
 * signed session with the `private` grant (ADR 0064), same-origin, JSON
 * content type, configured + AGENT_ENABLED, body size, schema.
 */
import {
  MaxTurnsExceededError,
  OpenAIProvider,
  Runner,
  assistant,
  getGlobalTraceProvider,
  setTracingDisabled,
  setTracingExportApiKey,
  user,
  type AgentInputItem,
  type RunStreamEvent,
} from "@openai/agents";
import {
  AGENT_MAX_BODY_BYTES,
  encodeAgentEvent,
  type AgentErrorCode,
  type AgentEvent,
  type AgentUsage,
} from "../../../src/agent/protocol.js";
import type { AgentGameData } from "../../../src/agent/gameData.js";
import type { AuthConfig } from "../config.js";
import { isSameOrigin, requireGrant } from "../handlers.js";
import { GRANT_PRIVATE } from "../session.js";
import { createAgents, ORCHESTRATOR_MAX_TURNS, type AgentModels } from "./agents/index.js";
import type { AgentConfig } from "./config.js";
import { createRunContext } from "./context.js";
import { chatRequestSchema, type ChatRequest } from "./schema.js";
import { stepLabelFor } from "./tools/index.js";

export type AgentChatDeps = {
  authConfig: AuthConfig | null;
  agentConfig: AgentConfig | null;
  loadGameData: () => Promise<AgentGameData>;
  /** The SDK runner; tests pass one with a scripted model. */
  createRunner: (config: AgentConfig) => Runner;
  /** Model names or overrides (tests). Defaults to the config's. */
  models?: AgentModels;
  log?: (line: Record<string, unknown>) => void;
};

const NO_STORE = { "Cache-Control": "no-store" };

function refuse(status: number, error: AgentErrorCode | "method_not_allowed" | "payload_too_large" | "unsupported_media_type", message?: string): Response {
  return new Response(JSON.stringify({ error, ...(message ? { message } : {}) }), {
    status,
    headers: { "Content-Type": "application/json", ...NO_STORE },
  });
}

/** The production runner: OpenAI models, traces to the OpenAI dashboard unless disabled. */
export function createOpenAIRunner(config: AgentConfig): Runner {
  setTracingDisabled(config.tracingDisabled);
  if (!config.tracingDisabled) setTracingExportApiKey(config.apiKey);
  return new Runner({
    modelProvider: new OpenAIProvider({ apiKey: config.apiKey }),
    tracingDisabled: config.tracingDisabled,
    traceIncludeSensitiveData: config.traceSensitiveData,
    workflowName: "Build assistant",
  });
}

export function toAgentInput(messages: ChatRequest["messages"]): AgentInputItem[] {
  return messages.map((m) => (m.role === "user" ? user(m.content) : assistant(m.content)));
}

/** Maps a run failure to a code the panel understands, without passing on OpenAI's own message. */
export function mapRunError(error: unknown): { code: AgentErrorCode; message: string } {
  if (error instanceof MaxTurnsExceededError) {
    return { code: "too_many_steps", message: "That question needed too many steps. Try asking something narrower." };
  }
  const status = (error as { status?: number } | null)?.status;
  if (status === 429) {
    return { code: "rate_limited", message: "The assistant is busy or out of budget right now. Try again later." };
  }
  return { code: "upstream_error", message: "Couldn't get an answer. Please try again." };
}

function usageFrom(runUsage: { requests?: number; inputTokens?: number; outputTokens?: number } | undefined, config: AgentConfig): AgentUsage {
  const inputTokens = runUsage?.inputTokens ?? 0;
  const outputTokens = runUsage?.outputTokens ?? 0;
  const prices = config.pricePerMillion;
  return {
    requests: runUsage?.requests ?? 0,
    inputTokens,
    outputTokens,
    costUsd: prices ? (inputTokens * prices.input + outputTokens * prices.output) / 1_000_000 : null,
  };
}

/**
 * Turns SDK stream events into status steps. A tool call opens a step (when
 * it has a label) and its output closes it; the advisor's own tool calls are
 * nested under its "Asking the build advisor" step.
 */
export function createStepTracker(emit: (event: AgentEvent) => void) {
  const open = new Set<string>();
  function handle(event: RunStreamEvent, parentId?: string) {
    if (event.type !== "run_item_stream_event") return;
    const raw = (event.item as { rawItem?: { type?: string; name?: string; callId?: string } }).rawItem;
    if (!raw?.callId) return;
    if (event.name === "tool_called" && raw.type === "function_call" && raw.name) {
      const label = stepLabelFor(raw.name);
      if (!label || open.has(raw.callId)) return;
      open.add(raw.callId);
      emit({ type: "STEP_STARTED", id: raw.callId, label, ...(parentId ? { parentId } : {}) });
    } else if (event.name === "tool_output" && open.has(raw.callId)) {
      open.delete(raw.callId);
      emit({ type: "STEP_FINISHED", id: raw.callId });
    }
  }
  function closeAll() {
    for (const id of open) emit({ type: "STEP_FINISHED", id });
    open.clear();
  }
  return { handle, closeAll };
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
      const steps = createStepTracker(emit);
      const context = createRunContext(parsed.snapshot, gameData, emit);
      const { orchestrator } = createAgents(
        config,
        deps.models ?? { orchestrator: config.model, advisor: config.advisorModel },
        ({ event, toolCall }) => steps.handle(event, toolCall?.callId),
      );

      emit({ type: "RUN_STARTED" });
      let usage: AgentUsage = usageFrom(undefined, config);
      try {
        const runner = deps.createRunner(config);
        const result = await runner.run(orchestrator, toAgentInput(parsed.messages), {
          stream: true,
          context,
          maxTurns: ORCHESTRATOR_MAX_TURNS,
          signal: abort.signal,
        });
        for await (const event of result) {
          if (event.type === "raw_model_stream_event") {
            const data = event.data as { type?: string; delta?: string };
            if (data.type === "output_text_delta" && data.delta) emit({ type: "TEXT_MESSAGE_CONTENT", delta: data.delta });
          } else {
            steps.handle(event);
          }
        }
        await result.completed;
        if (result.error) throw result.error;
        usage = usageFrom(result.state.usage, config);
        steps.closeAll();
        emit({ type: "RUN_FINISHED", usage });
      } catch (error) {
        steps.closeAll();
        if (!abort.signal.aborted) {
          const mapped = mapRunError(error);
          deps.log?.({ event: "agent_run_error", code: mapped.code, error: error instanceof Error ? `${error.name}: ${error.message}` : String(error) });
          emit({ type: "RUN_ERROR", ...mapped });
        }
      } finally {
        deps.log?.({
          event: "agent_run",
          ms: Date.now() - startedAt,
          requests: usage.requests,
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          aborted: abort.signal.aborted,
        });
        if (!config.tracingDisabled) {
          await getGlobalTraceProvider()
            .forceFlush()
            .catch(() => undefined);
        }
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

