// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { createTurnBudget, finishedResponse } from "../../api/_lib/agent/budget";
import {
  checkUserLimit,
  createMemoryStore,
  createUpstashStore,
  hashUserId,
  userLimitMessage,
} from "../../api/_lib/agent/userLimit";

const done = (usage: Record<string, number>, output: Array<{ type: string }> = []) => ({
  type: "raw_model_stream_event",
  data: { type: "response_done", response: { usage, output } },
});

describe("createTurnBudget (#776)", () => {
  it("counts requests and tokens and says which cap is used up", () => {
    const budget = createTurnBudget({ maxRequests: 3, maxTokens: 1000 });
    expect(budget.count({ inputTokens: 300, outputTokens: 100 })).toBe(false);
    expect(budget.count({ inputTokens: 300, outputTokens: 100 })).toBe(false);
    expect(budget.exceeded()).toBeNull();
    expect(budget.count({ inputTokens: 100 })).toBe(true);
    expect(budget.exceeded()).toBe("requests");
    expect(budget.used()).toEqual({ requests: 3, inputTokens: 700, outputTokens: 200 });
  });

  it("stops on tokens before requests", () => {
    const budget = createTurnBudget({ maxRequests: 10, maxTokens: 500 });
    expect(budget.count({ inputTokens: 450, outputTokens: 60 })).toBe(true);
    expect(budget.exceeded()).toBe("tokens");
  });
});

describe("finishedResponse (#776)", () => {
  it("reads usage from a finished response, in either spelling", () => {
    expect(finishedResponse(done({ inputTokens: 10, outputTokens: 5 }))).toEqual({ usage: { inputTokens: 10, outputTokens: 5 }, wantsMore: false });
    expect(finishedResponse(done({ input_tokens: 7, output_tokens: 3 }))?.usage).toEqual({ inputTokens: 7, outputTokens: 3 });
  });

  it("says a response with tool calls wants more work", () => {
    expect(finishedResponse(done({}, [{ type: "function_call" }]))?.wantsMore).toBe(true);
    expect(finishedResponse(done({}, [{ type: "message" }]))?.wantsMore).toBe(false);
  });

  it("ignores every other event", () => {
    expect(finishedResponse({ type: "raw_model_stream_event", data: { type: "output_text_delta", delta: "x" } })).toBeNull();
    expect(finishedResponse({ type: "run_item_stream_event" })).toBeNull();
    expect(finishedResponse(null)).toBeNull();
  });
});

describe("checkUserLimit (#776)", () => {
  const limits = { perHour: 2, perDay: 3 };
  const at = (iso: string) => Date.parse(iso);

  it("allows up to the hourly limit, then refuses until the hour ends", async () => {
    const store = createMemoryStore();
    const now = at("2026-12-11T10:15:00Z");
    const check = () => checkUserLimit({ userId: "42", secret: "s", limits, store, now });
    expect(await check()).toEqual({ allowed: true, remaining: { hour: 1, day: 2 } });
    expect(await check()).toEqual({ allowed: true, remaining: { hour: 0, day: 1 } });
    expect(await check()).toEqual({ allowed: false, window: "hour", retryAfterSeconds: 45 * 60 });
  });

  it("counts each user separately, and starts a fresh hour", async () => {
    const store = createMemoryStore();
    const check = (userId: string, iso: string) => checkUserLimit({ userId, secret: "s", limits, store, now: at(iso) });
    await check("42", "2026-12-11T10:00:00Z");
    await check("42", "2026-12-11T10:01:00Z");
    expect((await check("7", "2026-12-11T10:02:00Z")).allowed).toBe(true);
    expect((await check("42", "2026-12-11T11:00:00Z")).allowed).toBe(true);
  });

  it("refuses on the daily limit until the day ends (UTC)", async () => {
    const store = createMemoryStore();
    const check = (iso: string) => checkUserLimit({ userId: "42", secret: "s", limits, store, now: at(iso) });
    await check("2026-12-11T08:00:00Z");
    await check("2026-12-11T09:00:00Z");
    await check("2026-12-11T10:00:00Z");
    expect(await check("2026-12-11T22:00:00Z")).toEqual({ allowed: false, window: "day", retryAfterSeconds: 2 * 3600 });
  });

  it("allows the message when the store fails", async () => {
    const result = await checkUserLimit({ userId: "42", secret: "s", limits, store: { increment: () => Promise.reject(new Error("down")), peek: () => Promise.reject(new Error("down")) } });
    expect(result).toEqual({ allowed: true, storeError: "down" });
  });

  it("never stores the raw user id", async () => {
    const increment = vi.fn(async () => [1, 1]);
    await checkUserLimit({ userId: "123456789012345678", secret: "s", limits, store: { increment } });
    const keys = JSON.stringify(increment.mock.calls);
    expect(keys).not.toContain("123456789012345678");
    expect(keys).toContain(await hashUserId("123456789012345678", "s"));
    expect(await hashUserId("1", "s")).not.toBe(await hashUserId("1", "other secret"));
  });
});

describe("createUpstashStore (#776)", () => {
  it("sends one pipeline with INCR and EXPIRE NX for each counter and returns the counts", async () => {
    const fetchFn = vi.fn(async () =>
      new Response(JSON.stringify([{ result: 4 }, { result: 0 }, { result: 9 }, { result: 1 }]), { status: 200 }),
    );
    const store = createUpstashStore({ url: "https://example.upstash.io/", token: "tok" }, fetchFn as unknown as typeof fetch);
    const counts = await store.increment([
      { key: "h", ttlSeconds: 3600 },
      { key: "d", ttlSeconds: 86400 },
    ]);
    expect(counts).toEqual([4, 9]);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://example.upstash.io/pipeline");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect(JSON.parse(String(init.body))).toEqual([
      ["INCR", "h"],
      ["EXPIRE", "h", "3600", "NX"],
      ["INCR", "d"],
      ["EXPIRE", "d", "86400", "NX"],
    ]);
  });

  it("throws on an error status or a missing count, so the caller can allow the message", async () => {
    const failing = createUpstashStore({ url: "https://u", token: "t" }, (async () => new Response("no", { status: 401 })) as unknown as typeof fetch);
    await expect(failing.increment([{ key: "h", ttlSeconds: 1 }])).rejects.toThrow("401");
    const empty = createUpstashStore({ url: "https://u", token: "t" }, (async () => new Response(JSON.stringify([{ error: "ERR" }]))) as unknown as typeof fetch);
    await expect(empty.increment([{ key: "h", ttlSeconds: 1 }])).rejects.toThrow("no count");
  });
});

describe("userLimitMessage (#776)", () => {
  it("says how long to wait in minutes or hours", () => {
    expect(userLimitMessage(30)).toBe("You've hit the assistant's limit for now. Try again in 1 minute.");
    expect(userLimitMessage(45 * 60)).toBe("You've hit the assistant's limit for now. Try again in 45 minutes.");
    expect(userLimitMessage(5 * 3600 + 10)).toBe("You've hit the assistant's limit for now. Try again in 6 hours.");
  });
});
