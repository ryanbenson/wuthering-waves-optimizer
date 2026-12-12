/**
 * A hard budget for one message (#776): model requests and tokens, counted
 * across the orchestrator and the Build Advisor as each model response
 * finishes. The run stops once either cap is reached, so one message can't
 * turn into dozens of model calls.
 */
export type TurnBudget = {
  /** Adds one finished model response. Returns true once the budget is used up. */
  count: (usage: { inputTokens?: number; outputTokens?: number } | undefined) => boolean;
  exceeded: () => "requests" | "tokens" | null;
  /** Everything counted so far, orchestrator and advisor together. */
  used: () => { requests: number; inputTokens: number; outputTokens: number };
};

export function createTurnBudget(limits: { maxRequests: number; maxTokens: number }): TurnBudget {
  let requests = 0;
  let inputTokens = 0;
  let outputTokens = 0;
  const exceeded = () =>
    requests >= limits.maxRequests ? "requests" : inputTokens + outputTokens >= limits.maxTokens ? "tokens" : null;
  return {
    count(usage) {
      requests += 1;
      inputTokens += usage?.inputTokens ?? 0;
      outputTokens += usage?.outputTokens ?? 0;
      return exceeded() !== null;
    },
    exceeded,
    used: () => ({ requests, inputTokens, outputTokens }),
  };
}

type FinishedResponse = { usage: { inputTokens: number; outputTokens: number }; wantsMore: boolean };

/**
 * A finished model response ("response_done"), when this stream event is
 * one: its usage, and whether it asks for more work (tool calls). A response
 * that's only text is a final reply, which the budget lets finish.
 */
export function finishedResponse(event: unknown): FinishedResponse | null {
  const e = event as {
    type?: string;
    data?: { type?: string; response?: { usage?: Record<string, unknown>; output?: Array<{ type?: string }> } };
  } | null;
  if (e?.type !== "raw_model_stream_event" || e.data?.type !== "response_done") return null;
  const usage = e.data.response?.usage ?? {};
  const pick = (...keys: string[]) => {
    for (const key of keys) if (typeof usage[key] === "number") return usage[key] as number;
    return 0;
  };
  return {
    usage: { inputTokens: pick("inputTokens", "input_tokens"), outputTokens: pick("outputTokens", "output_tokens") },
    wantsMore: (e.data.response?.output ?? []).some((item) => item?.type === "function_call"),
  };
}
