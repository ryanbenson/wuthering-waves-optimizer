import { computed, ref, type Ref } from "vue";
import {
  AGENT_CHAT_PATH,
  AGENT_MAX_MESSAGE_CHARS,
  AGENT_MAX_MESSAGES,
  decodeAgentEvents,
  type AgentCard,
  type AgentChatMessage,
  type AgentErrorCode,
  type AgentEvent,
  type AgentIntent,
  type AgentRemaining,
  type AgentSnapshot,
  type AgentUsage,
} from "../agent/protocol";

/**
 * The private build assistant's conversation (ADR 0065). In memory only: never
 * Pinia, never localStorage, so a reload or New chat clears it. Each message
 * sends the recent history plus a fresh snapshot of the user's build; the
 * answer streams back as server-sent events.
 */

export type ChatStep = { id: string; label: string; parentId?: string; done: boolean };

export type ChatTurn = {
  id: number;
  role: "user" | "assistant";
  text: string;
  cards: AgentCard[];
  steps: ChatStep[];
  status: "pending" | "streaming" | "done" | "stopped" | "error";
  error?: { code: AgentErrorCode; message: string };
  usage?: AgentUsage;
  /** Numbers in the answer the server couldn't trace to a tool or the conversation (#770). */
  unverified?: string[];
  /** The reply hit the length limit and stops early (#776). */
  truncated?: boolean;
  /** On a user turn from a suggested question the server recognises (#782). */
  intent?: AgentIntent;
};

export type AgentChatDeps = {
  fetchFn: typeof fetch;
  /** Builds (or returns a cached) snapshot for the open character. */
  buildSnapshot: () => Promise<AgentSnapshot>;
};

const SNAPSHOT_STEP: ChatStep = { id: "snapshot", label: "Reading your build", done: false };

const ERROR_MESSAGES: Record<AgentErrorCode, string> = {
  unauthorized: "Your sign-in has expired.",
  forbidden: "Your account doesn't have access to the assistant.",
  disabled: "The assistant is switched off right now.",
  not_configured: "The assistant isn't set up on this server.",
  bad_request: "That message couldn't be sent. Try a shorter question or start a new chat.",
  rate_limited: "The assistant is busy or out of budget right now. Try again later.",
  user_rate_limited: "You've hit the assistant's limit for now. Try again later.",
  too_many_steps: "That question needed too many steps. Try asking something narrower.",
  budget_exceeded: "That question needed more work than one message allows. Try asking about one thing at a time.",
  upstream_error: "Couldn't get an answer. Please try again.",
};

function errorFromStatus(status: number, body: { error?: string; message?: string } | null): { code: AgentErrorCode; message: string } {
  const code: AgentErrorCode =
    status === 401
      ? "unauthorized"
      : status === 403
        ? "forbidden"
        : body?.error === "disabled"
          ? "disabled"
          : body?.error === "not_configured" || status === 404
            ? "not_configured"
            : status === 429 && body?.error === "user_rate_limited"
              ? "user_rate_limited"
              : status === 429
              ? "rate_limited"
              : status >= 500
                ? "upstream_error"
                : "bad_request";
  // The per-user limit's message says when it resets ("Try again in 12 minutes").
  const message = code === "user_rate_limited" && typeof body?.message === "string" ? body.message.slice(0, 200) : ERROR_MESSAGES[code];
  return { code, message };
}

/** `remaining` from RUN_STARTED when it's well formed, otherwise null. */
function readRemaining(value: unknown): AgentRemaining | null {
  const v = value as Partial<AgentRemaining> | null | undefined;
  const ok = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0;
  return v && ok(v.hour) && ok(v.day) ? { hour: Math.floor(v.hour as number), day: Math.floor(v.day as number) } : null;
}

/**
 * The warning under the input when the user is near the limit (#778): the
 * window with fewer messages left, once it's at `threshold` or below.
 */
export function remainingNotice(remaining: AgentRemaining | null, threshold = 5): string | null {
  if (!remaining) return null;
  const [count, window] = remaining.day <= remaining.hour ? [remaining.day, "today"] : [remaining.hour, "this hour"];
  if (count > threshold) return null;
  if (count === 0) return `No messages left ${window}`;
  return `${count} message${count === 1 ? "" : "s"} left ${window}`;
}

/** The history sent with a message: finished turns only, newest last, capped. */
export function historyFor(turns: ChatTurn[]): AgentChatMessage[] {
  const usable = turns.filter((t) => t.role === "user" || ((t.status === "done" || t.status === "stopped") && t.text.trim()));
  // Drop an assistant reply that lost its question, and a question whose answer failed.
  const messages: AgentChatMessage[] = [];
  for (const turn of usable) {
    const last = messages[messages.length - 1];
    if (turn.role === "user" && last?.role === "user") messages.pop();
    if (turn.role === "assistant" && last?.role !== "user") continue;
    messages.push({ role: turn.role, content: turn.text });
  }
  return messages.slice(-AGENT_MAX_MESSAGES);
}

export function createAgentChat(deps: AgentChatDeps) {
  const turns: Ref<ChatTurn[]> = ref([]);
  const totalUsage = ref<AgentUsage>({ requests: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 });
  /** Messages left this hour and day, from the latest reply (#778); null when unknown. */
  const remaining = ref<AgentRemaining | null>(null);
  let controller: AbortController | null = null;
  let nextId = 1;

  const running = computed(() => turns.value.some((t) => t.status === "pending" || t.status === "streaming"));

  /** The reactive copy of a turn (mutating the pushed object wouldn't trigger updates). */
  function latest(id: number): ChatTurn | undefined {
    return turns.value.find((t) => t.id === id);
  }

  function apply(turn: ChatTurn, event: AgentEvent) {
    switch (event.type) {
      case "RUN_STARTED":
        remaining.value = readRemaining(event.remaining);
        break;
      case "STEP_STARTED":
        if (!turn.steps.some((s) => s.id === event.id)) {
          turn.steps.push({ id: event.id, label: event.label, ...(event.parentId ? { parentId: event.parentId } : {}), done: false });
        }
        break;
      case "STEP_FINISHED": {
        const step = turn.steps.find((s) => s.id === event.id);
        if (step) step.done = true;
        break;
      }
      case "TEXT_MESSAGE_CONTENT":
        turn.status = "streaming";
        turn.text += event.delta;
        break;
      case "CARD": {
        // One card per kind and key: a repeat (e.g. with a new label) replaces it.
        const index = turn.cards.findIndex((c) => c.kind === event.card.kind && c.key === event.card.key);
        if (index === -1) turn.cards.push(event.card);
        else turn.cards.splice(index, 1, event.card);
        break;
      }
      case "RUN_FINISHED":
        turn.status = "done";
        turn.usage = event.usage;
        if (Array.isArray(event.unverified) && event.unverified.length) {
          turn.unverified = event.unverified.filter((n): n is string => typeof n === "string").slice(0, 10);
        }
        if (event.truncated === true) turn.truncated = true;
        totalUsage.value = {
          requests: totalUsage.value.requests + event.usage.requests,
          inputTokens: totalUsage.value.inputTokens + event.usage.inputTokens,
          outputTokens: totalUsage.value.outputTokens + event.usage.outputTokens,
          costUsd: event.usage.costUsd === null || totalUsage.value.costUsd === null ? null : totalUsage.value.costUsd + event.usage.costUsd,
        };
        break;
      case "RUN_ERROR":
        turn.status = "error";
        turn.error = { code: event.code, message: event.message || ERROR_MESSAGES[event.code] };
        break;
    }
  }

  async function runTurn(assistantId: number) {
    // After New chat the turn is gone; keep writing to a throwaway copy so the old run ends quietly.
    const orphan: ChatTurn = { id: assistantId, role: "assistant", text: "", cards: [], steps: [], status: "pending" };
    const turn = () => latest(assistantId) ?? orphan;
    const mine = new AbortController();
    controller = mine;
    const signal = mine.signal;
    try {
      turn().steps.push({ ...SNAPSHOT_STEP });
      const snapshot = await deps.buildSnapshot();
      turn().steps[0].done = true;
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");

      const earlier = turns.value.filter((t) => t.id < assistantId);
      const messages = historyFor(earlier);
      // Only the question this reply answers can carry an intent.
      const question = earlier[earlier.length - 1];
      const intent = question?.role === "user" ? question.intent : undefined;
      const response = await deps.fetchFn(AGENT_CHAT_PATH, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({ messages, snapshot, ...(intent ? { intent } : {}) }),
        signal,
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => null);
        // The refusal says when to try again; drop counts it may contradict.
        if (response.status === 429) remaining.value = null;
        turn().status = "error";
        turn().error = errorFromStatus(response.status, body);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (value) buffer += decoder.decode(value, { stream: true });
        const { events, rest } = decodeAgentEvents(done ? `${buffer}\n\n` : buffer);
        buffer = rest;
        for (const event of events) apply(turn(), event);
        if (done) break;
      }
      if (turn().status === "pending" || turn().status === "streaming") {
        // The stream ended without RUN_FINISHED (a dropped connection).
        turn().status = turn().text ? "stopped" : "error";
        if (!turn().text) turn().error = { code: "upstream_error", message: ERROR_MESSAGES.upstream_error };
      }
    } catch (error) {
      const current = turn();
      if ((error as { name?: string })?.name === "AbortError" || signal.aborted) {
        current.status = "stopped";
      } else {
        current.status = "error";
        current.error = { code: "upstream_error", message: ERROR_MESSAGES.upstream_error };
      }
    } finally {
      for (const step of turn().steps) step.done = true;
      if (controller === mine) controller = null;
    }
  }

  /**
   * Sends a message. Ignored while a reply is running or when empty/too long.
   * `intent` marks a suggested question the server can answer from its cache (#782).
   */
  async function send(text: string, intent?: AgentIntent): Promise<void> {
    const content = text.trim();
    if (!content || content.length > AGENT_MAX_MESSAGE_CHARS || running.value) return;
    turns.value.push({ id: nextId++, role: "user", text: content, cards: [], steps: [], status: "done", ...(intent ? { intent } : {}) });
    const assistantId = nextId++;
    turns.value.push({ id: assistantId, role: "assistant", text: "", cards: [], steps: [], status: "pending" });
    await runTurn(assistantId);
  }

  /** Stops the reply in progress; what's already written stays. */
  function stop() {
    controller?.abort();
  }

  /** Re-asks the last question after an error. */
  async function retry(): Promise<void> {
    const last = turns.value[turns.value.length - 1];
    if (running.value || last?.role !== "assistant" || last.status !== "error") return;
    turns.value.pop();
    const assistantId = nextId++;
    turns.value.push({ id: assistantId, role: "assistant", text: "", cards: [], steps: [], status: "pending" });
    await runTurn(assistantId);
  }

  function reset() {
    stop();
    turns.value = [];
    totalUsage.value = { requests: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
  }

  return { turns, running, totalUsage, remaining, send, stop, retry, reset };
}

export type AgentChat = ReturnType<typeof createAgentChat>;

let shared: AgentChat | null = null;

/**
 * The app's one conversation, shared by every mount of the panel. `deps` is
 * only used the first time (AgentPanel.vue supplies the store-backed snapshot).
 */
export function useAgentChat(deps?: AgentChatDeps): AgentChat {
  if (!shared) {
    if (!deps) throw new Error("useAgentChat needs its dependencies the first time");
    shared = createAgentChat(deps);
  }
  return shared;
}

/** Test helper. */
export function resetAgentChat() {
  shared?.reset();
  shared = null;
}
