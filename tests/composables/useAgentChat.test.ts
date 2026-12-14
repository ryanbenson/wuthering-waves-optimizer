import { describe, expect, it, vi } from "vitest";
import { createAgentChat, historyFor, remainingNotice, type ChatTurn } from "../../src/composables/useAgentChat";
import { emptyAgentSnapshot, encodeAgentEvent, type AgentEvent } from "../../src/agent/protocol";

function sseResponse(events: AgentEvent[], split = 7): Response {
  const text = events.map(encodeAgentEvent).join("");
  const bytes = new TextEncoder().encode(text);
  // Deliver in small chunks so events are cut mid-line, like a real network.
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (let i = 0; i < bytes.length; i += split) controller.enqueue(bytes.slice(i, i + split));
      controller.close();
    },
  });
  return new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } });
}

const USAGE = { requests: 3, inputTokens: 1200, outputTokens: 300, costUsd: 0.0003 };

function chat(fetchFn: typeof fetch) {
  return createAgentChat({ fetchFn, buildSnapshot: async () => emptyAgentSnapshot("Carlotta") });
}

describe("useAgentChat", () => {
  it("streams steps, text and cards into the assistant turn and adds up usage", async () => {
    const fetchFn = vi.fn(async () =>
      sseResponse([
        { type: "RUN_STARTED" },
        { type: "STEP_STARTED", id: "c1", label: "Asking the build advisor" },
        { type: "STEP_STARTED", id: "a1", label: "Ranking your echoes", parentId: "c1" },
        { type: "STEP_FINISHED", id: "a1" },
        { type: "CARD", card: { kind: "echo", key: "e2", deltaPct: 6.2 } },
        { type: "STEP_FINISHED", id: "c1" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Swap your " },
        { type: "TEXT_MESSAGE_CONTENT", delta: "**Dreadmane** — ünïcode ok." },
        { type: "RUN_FINISHED", usage: USAGE },
      ]),
    );
    const c = chat(fetchFn as unknown as typeof fetch);
    await c.send("  What should I upgrade next?  ");

    const [question, answer] = c.turns.value;
    expect(question).toMatchObject({ role: "user", text: "What should I upgrade next?" });
    expect(answer).toMatchObject({ role: "assistant", status: "done", text: "Swap your **Dreadmane** — ünïcode ok." });
    expect(answer.steps.map((s) => [s.id, s.parentId ?? null, s.done])).toEqual([
      ["snapshot", null, true],
      ["c1", null, true],
      ["a1", "c1", true],
    ]);
    expect(answer.cards).toEqual([{ kind: "echo", key: "e2", deltaPct: 6.2 }]);
    expect(c.totalUsage.value).toEqual(USAGE);
    expect(c.running.value).toBe(false);

    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/agent/chat");
    expect(init.credentials).toBe("same-origin");
    expect(JSON.parse(init.body as string)).toMatchObject({
      messages: [{ role: "user", content: "What should I upgrade next?" }],
      snapshot: { characterKey: "Carlotta" },
    });
  });

  it("keeps one card per kind and key; a repeat replaces it", async () => {
    const c = chat(
      vi.fn(async () =>
        sseResponse([
          { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Best pick", deltaPct: 34.2 } },
          { type: "CARD", card: { kind: "echo", key: "e2" } },
          { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Signature", deltaPct: 34.2 } },
          { type: "RUN_FINISHED", usage: USAGE },
        ]),
      ) as unknown as typeof fetch,
    );
    await c.send("weapons?");
    expect(c.turns.value[1].cards).toEqual([
      { kind: "weapon", key: "TheLastDance", label: "Signature", deltaPct: 34.2 },
      { kind: "echo", key: "e2" },
    ]);
  });

  it("keeps the numbers the server couldn't verify (#770)", async () => {
    const c = chat(
      vi.fn(async () =>
        sseResponse([
          { type: "TEXT_MESSAGE_CONTENT", delta: "About 35%." },
          { type: "RUN_FINISHED", usage: USAGE, unverified: ["35%"] },
        ]),
      ) as unknown as typeof fetch,
    );
    await c.send("weapons?");
    expect(c.turns.value[1]).toMatchObject({ status: "done", unverified: ["35%"] });
  });

  it("marks a reply cut off at the length limit (#776)", async () => {
    const c = chat(
      vi.fn(async () =>
        sseResponse([
          { type: "TEXT_MESSAGE_CONTENT", delta: "Her kit has three parts. First," },
          { type: "RUN_FINISHED", usage: USAGE, truncated: true },
        ]),
      ) as unknown as typeof fetch,
    );
    await c.send("explain everything");
    expect(c.turns.value[1]).toMatchObject({ status: "done", truncated: true });
  });

  it("shows the per-user limit with the server's wait time, and other 429s as busy (#776)", async () => {
    const limited = chat(
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "user_rate_limited", message: "You've hit the assistant's limit for now. Try again in 12 minutes." }), {
            status: 429,
          }),
      ) as unknown as typeof fetch,
    );
    await limited.send("hi");
    expect(limited.turns.value[1]).toMatchObject({
      status: "error",
      error: { code: "user_rate_limited", message: "You've hit the assistant's limit for now. Try again in 12 minutes." },
    });

    const busy = chat(vi.fn(async () => new Response(JSON.stringify({ error: "rate_limited" }), { status: 429 })) as unknown as typeof fetch);
    await busy.send("hi");
    expect(busy.turns.value[1]).toMatchObject({ error: { code: "rate_limited" } });
  });

  it("keeps the messages left from RUN_STARTED, and drops them on a refusal (#778)", async () => {
    let next: Response = sseResponse([{ type: "RUN_STARTED", remaining: { hour: 3, day: 40 } }, { type: "RUN_FINISHED", usage: USAGE }]);
    const c = chat(vi.fn(async () => next) as unknown as typeof fetch);
    expect(c.remaining.value).toBeNull();
    await c.send("hi");
    expect(c.remaining.value).toEqual({ hour: 3, day: 40 });

    next = sseResponse([{ type: "RUN_STARTED", remaining: { hour: "x" } } as unknown as AgentEvent, { type: "RUN_FINISHED", usage: USAGE }]);
    await c.send("again");
    expect(c.remaining.value).toBeNull();

    next = sseResponse([{ type: "RUN_STARTED", remaining: { hour: 1, day: 9 } }, { type: "RUN_FINISHED", usage: USAGE }]);
    await c.send("once more");
    next = new Response(JSON.stringify({ error: "user_rate_limited", message: "Try again in 5 minutes." }), { status: 429 });
    await c.send("too many");
    expect(c.remaining.value).toBeNull();
  });

  it("sends the earlier conversation with a follow-up", async () => {
    const fetchFn = vi.fn(async () => sseResponse([{ type: "TEXT_MESSAGE_CONTENT", delta: "Hi" }, { type: "RUN_FINISHED", usage: USAGE }]));
    const c = chat(fetchFn as unknown as typeof fetch);
    await c.send("first");
    await c.send("second");
    const body = JSON.parse((fetchFn.mock.calls[1] as unknown as [string, RequestInit])[1].body as string);
    expect(body.messages).toEqual([
      { role: "user", content: "first" },
      { role: "assistant", content: "Hi" },
      { role: "user", content: "second" },
    ]);
  });

  it("sends a suggested question's intent with that message only, and again on retry (#782)", async () => {
    const intent = { kind: "kitSummary", characterKey: "Carlotta" } as const;
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "upstream_error" }), { status: 502 }))
      .mockImplementation(async () => sseResponse([{ type: "TEXT_MESSAGE_CONTENT", delta: "Hi" }, { type: "RUN_FINISHED", usage: USAGE }]));
    const c = chat(fetchFn as unknown as typeof fetch);
    const bodyOf = (call: number) => JSON.parse((fetchFn.mock.calls[call] as unknown as [string, RequestInit])[1].body as string);

    await c.send("How does Carlotta work?", intent);
    expect(bodyOf(0).intent).toEqual(intent);
    await c.retry();
    expect(bodyOf(1).intent).toEqual(intent);

    // A typed follow-up in the same chat goes to the live assistant.
    await c.send("And her best weapon?");
    expect(bodyOf(2)).not.toHaveProperty("intent");
    expect(bodyOf(2).messages[0]).toEqual({ role: "user", content: "How does Carlotta work?" });
  });

  it("maps HTTP refusals to plain messages and can retry", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 }))
      .mockResolvedValueOnce(sseResponse([{ type: "TEXT_MESSAGE_CONTENT", delta: "ok" }, { type: "RUN_FINISHED", usage: USAGE }]));
    const c = chat(fetchFn as unknown as typeof fetch);
    await c.send("hello");
    expect(c.turns.value[1]).toMatchObject({ status: "error", error: { code: "unauthorized" } });

    await c.retry();
    expect(c.turns.value).toHaveLength(2);
    expect(c.turns.value[1]).toMatchObject({ status: "done", text: "ok" });
  });

  it("shows the server's error event and a dropped stream as errors", async () => {
    const c = chat(vi.fn(async () => sseResponse([{ type: "RUN_ERROR", code: "too_many_steps", message: "Too many steps." }])) as unknown as typeof fetch);
    await c.send("x");
    expect(c.turns.value[1]).toMatchObject({ status: "error", error: { code: "too_many_steps", message: "Too many steps." } });

    const dropped = chat(vi.fn(async () => sseResponse([{ type: "RUN_STARTED" }])) as unknown as typeof fetch);
    await dropped.send("x");
    expect(dropped.turns.value[1]).toMatchObject({ status: "error", error: { code: "upstream_error" } });
  });

  it("Stop keeps what was written and ignores sends while running", async () => {
    let release!: () => void;
    const fetchFn = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
          release = () => resolve(sseResponse([]));
        }),
    );
    const c = chat(fetchFn as unknown as typeof fetch);
    const pending = c.send("long question");
    await vi.waitFor(() => expect(fetchFn).toHaveBeenCalled());
    expect(c.running.value).toBe(true);
    await c.send("another");
    expect(c.turns.value).toHaveLength(2);

    c.stop();
    await pending;
    expect(c.turns.value[1].status).toBe("stopped");
    expect(c.running.value).toBe(false);
    release();
  });

  it("ignores empty and over-long messages; reset clears everything", async () => {
    const fetchFn = vi.fn();
    const c = chat(fetchFn as unknown as typeof fetch);
    await c.send("   ");
    await c.send("x".repeat(1001));
    expect(fetchFn).not.toHaveBeenCalled();
    expect(c.turns.value).toEqual([]);
    c.reset();
    expect(c.totalUsage.value.requests).toBe(0);
  });
});

describe("remainingNotice (#778)", () => {
  it("says nothing until a window has 5 or fewer left", () => {
    expect(remainingNotice(null)).toBeNull();
    expect(remainingNotice({ hour: 6, day: 100 })).toBeNull();
  });

  it("names the window with fewer messages left", () => {
    expect(remainingNotice({ hour: 3, day: 100 })).toBe("3 messages left this hour");
    expect(remainingNotice({ hour: 20, day: 4 })).toBe("4 messages left today");
    expect(remainingNotice({ hour: 1, day: 1 })).toBe("1 message left today");
    expect(remainingNotice({ hour: 0, day: 50 })).toBe("No messages left this hour");
  });
});

describe("historyFor", () => {
  const turn = (role: "user" | "assistant", text: string, status: ChatTurn["status"] = "done"): ChatTurn => ({
    id: 0,
    role,
    text,
    cards: [],
    steps: [],
    status,
  });

  it("drops failed answers and their dangling question", () => {
    expect(
      historyFor([turn("user", "a"), turn("assistant", "", "error"), turn("user", "b"), turn("assistant", "B"), turn("user", "c")]),
    ).toEqual([
      { role: "user", content: "b" },
      { role: "assistant", content: "B" },
      { role: "user", content: "c" },
    ]);
  });

  it("keeps the last 20 messages", () => {
    const turns = Array.from({ length: 30 }, (_, i) => turn(i % 2 ? "assistant" : "user", `m${i}`));
    const history = historyFor(turns);
    expect(history).toHaveLength(20);
    expect(history.at(-1)?.content).toBe("m29");
  });
});
