/**
 * One assistant turn (ADR 0065): make the agents, run them with the snapshot
 * and game data, stream our events, then check the answer's numbers (#770).
 * The chat handler and the evals (evals/agent/) both call this, so the evals
 * test the code that ships.
 */
import {
  MaxTurnsExceededError,
  ModelBehaviorError,
  OpenAIProvider,
  Runner,
  assistant,
  setTracingDisabled,
  setTracingExportApiKey,
  user,
  type AgentInputItem,
  type RunStreamEvent,
} from "@openai/agents";
import type { AgentCard, AgentErrorCode, AgentEvent, AgentRemaining, AgentSnapshot, AgentUsage } from "../../../src/agent/protocol.js";
import type { AgentGameData } from "../../../src/agent/gameData.js";
import { createTurnBudget, finishedResponse } from "./budget.js";
import { createAgents, ORCHESTRATOR_MAX_TURNS, type AgentModels } from "./agents/index.js";
import type { AgentConfig } from "./config.js";
import { createRunContext } from "./context.js";
import { checkGrounding } from "./grounding.js";
import type { ChatRequest } from "./schema.js";
import { stepLabelFor } from "./tools/index.js";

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

export const BUDGET_EXCEEDED_ERROR = {
  code: "budget_exceeded",
  message: "That question needed more work than one message allows. Try asking about one thing at a time.",
} as const satisfies { code: AgentErrorCode; message: string };

/** A model response that ended early, e.g. at the output token cap (#776). */
export function isIncompleteResponse(error: unknown): boolean {
  return error instanceof ModelBehaviorError && /response\.incomplete/.test(error.message);
}

export function usageFrom(
  runUsage: { requests?: number; inputTokens?: number; outputTokens?: number } | undefined,
  config: Pick<AgentConfig, "pricePerMillion">,
): AgentUsage {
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

type ToolCallItem = { rawItem?: { type?: string; name?: string; callId?: string } };

/** The function call inside a "tool called" stream event, if it is one. */
function calledTool(event: RunStreamEvent): { name: string; callId: string } | null {
  if (event.type !== "run_item_stream_event" || event.name !== "tool_called") return null;
  const raw = (event.item as ToolCallItem).rawItem;
  return raw?.type === "function_call" && raw.name && raw.callId ? { name: raw.name, callId: raw.callId } : null;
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
    const called = calledTool(event);
    if (called) {
      const label = stepLabelFor(called.name);
      if (!label || open.has(called.callId)) return;
      open.add(called.callId);
      emit({ type: "STEP_STARTED", id: called.callId, label, ...(parentId ? { parentId } : {}) });
      return;
    }
    const callId = (event.item as ToolCallItem).rawItem?.callId;
    if (event.name === "tool_output" && callId && open.has(callId)) {
      open.delete(callId);
      emit({ type: "STEP_FINISHED", id: callId });
    }
  }
  function closeAll() {
    for (const id of open) emit({ type: "STEP_FINISHED", id });
    open.clear();
  }
  return { handle, closeAll };
}

export type AgentTurnInput = {
  /** Called inside the turn, so a runner that fails to start ends as RUN_ERROR. */
  createRunner: () => Runner;
  config: Pick<
    AgentConfig,
    "maxOutputTokens" | "reasoningEffort" | "pricePerMillion" | "maxRequestsPerMessage" | "maxTokensPerMessage"
  >;
  models: AgentModels;
  snapshot: AgentSnapshot;
  gameData: AgentGameData;
  messages: ChatRequest["messages"];
  emit: (event: AgentEvent) => void;
  signal?: AbortSignal;
  /** Messages the user has left, sent on RUN_STARTED (#778). */
  remaining?: AgentRemaining;
};

export type AgentTurnResult = {
  /** The answer as the user saw it. */
  text: string;
  usage: AgentUsage;
  /** How many numbers the answer quoted, and those no tool or message gave. */
  checked: number;
  unverified: string[];
  /** Every tool called, orchestrator and advisor, in order. */
  toolCalls: string[];
  /** Every CARD event sent, in order (a repeat shows up twice here). */
  cards: AgentCard[];
  /** The mapped failure, or null. Null too when the run was stopped. */
  error: { code: AgentErrorCode; message: string } | null;
  aborted: boolean;
  /** The reply hit the length limit and stops early (#776). */
  truncated: boolean;
  /** Which per-message cap stopped the run, if one did (#776). */
  budgetHit: "requests" | "tokens" | null;
  /** The underlying failure, for logs only: never sent to the browser. */
  cause?: unknown;
};

/**
 * Runs one turn and streams it through `emit`: RUN_STARTED, steps, text,
 * cards, then RUN_FINISHED (with any unverified numbers) or RUN_ERROR.
 * Never throws.
 */
export async function runAgentTurn(input: AgentTurnInput): Promise<AgentTurnResult> {
  const { config, emit, signal } = input;
  const cards: AgentCard[] = [];
  const toolCalls: string[] = [];
  let text = "";
  const send = (event: AgentEvent) => {
    if (event.type === "CARD") cards.push(event.card);
    emit(event);
  };
  const steps = createStepTracker(send);
  // The per-message budget (#776): every finished model response counts,
  // orchestrator and advisor. Once it's used up, a response that asks for
  // more work stops the run; a reply already written is let through.
  const budget = createTurnBudget({ maxRequests: config.maxRequestsPerMessage, maxTokens: config.maxTokensPerMessage });
  const stop = new AbortController();
  if (signal?.aborted) stop.abort();
  signal?.addEventListener("abort", () => stop.abort(), { once: true });
  let budgetHit: AgentTurnResult["budgetHit"] = null;
  const countResponse = (event: unknown) => {
    const finished = finishedResponse(event);
    if (!finished) return;
    if (budget.count(finished.usage) && finished.wantsMore && !stop.signal.aborted) {
      budgetHit = budget.exceeded();
      stop.abort();
    }
  };
  const onEvent = (event: RunStreamEvent, parentId?: string) => {
    countResponse(event);
    const called = calledTool(event);
    if (called) toolCalls.push(called.name);
    steps.handle(event, parentId);
  };
  const context = createRunContext(input.snapshot, input.gameData, send);
  const { orchestrator } = createAgents(config, input.models, ({ event, toolCall }) => onEvent(event, toolCall?.callId));

  const result: AgentTurnResult = {
    text: "",
    usage: usageFrom(undefined, config),
    checked: 0,
    unverified: [],
    toolCalls,
    cards,
    error: null,
    aborted: false,
    truncated: false,
    budgetHit: null,
  };

  send(input.remaining ? { type: "RUN_STARTED", remaining: input.remaining } : { type: "RUN_STARTED" });
  try {
    const run = await input.createRunner().run(orchestrator, toAgentInput(input.messages), {
      stream: true,
      context,
      maxTurns: ORCHESTRATOR_MAX_TURNS,
      signal: stop.signal,
    });
    for await (const event of run) {
      if (event.type === "raw_model_stream_event") {
        countResponse(event);
        const data = event.data as { type?: string; delta?: string };
        if (data.type === "output_text_delta" && data.delta) {
          text += data.delta;
          send({ type: "TEXT_MESSAGE_CONTENT", delta: data.delta });
        }
      } else {
        onEvent(event);
      }
    }
    await run.completed;
    if (run.error) throw run.error;
    // A stopped stream can end without throwing; the catch sorts out why it stopped.
    if (stop.signal.aborted) throw new Error("run stopped");
    finish(false);
  } catch (error) {
    steps.closeAll();
    result.usage = usageFrom(budget.used(), config);
    if (signal?.aborted) {
      result.aborted = true;
    } else if (budgetHit) {
      result.budgetHit = budgetHit;
      result.error = { ...BUDGET_EXCEEDED_ERROR };
      send({ type: "RUN_ERROR", ...result.error });
    } else if (isIncompleteResponse(error) && text.trim()) {
      // The reply was cut off at the output cap: keep what was written and say so (#776).
      finish(true);
    } else {
      result.error = mapRunError(error);
      result.cause = error;
      send({ type: "RUN_ERROR", ...result.error });
    }
  }
  result.text = text;
  return result;

  function finish(truncated: boolean) {
    steps.closeAll();
    // Counted from every model response, so the advisor's requests are included.
    result.usage = usageFrom(budget.used(), config);
    result.truncated = truncated;
    // Sources: what the tools returned, plus the conversation, so numbers the
    // user gave or an earlier answer already quoted count too.
    const grounding = checkGrounding(text, [...context.toolOutputs, ...input.messages.map((m) => m.content)]);
    result.checked = grounding.checked;
    result.unverified = grounding.unverified;
    send({
      type: "RUN_FINISHED",
      usage: result.usage,
      ...(grounding.unverified.length ? { unverified: grounding.unverified } : {}),
      ...(truncated ? { truncated: true } : {}),
    });
  }
}
