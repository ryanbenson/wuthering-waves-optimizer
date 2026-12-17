// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import {
  KIT_SUMMARY_INSTRUCTIONS,
  decodeKitSummary,
  encodeKitSummary,
  isCacheable,
  kitSummaryInput,
  kitSummaryKey,
  replayKitSummary,
  type KitSummaryResult,
} from "../../api/_lib/agent/kitSummary";
import { SUMMARY_TTL_SECONDS, createMemorySummaryCache, createUpstashSummaryCache } from "../../api/_lib/agent/summaryCache";
import { createMemoryStore, createUpstashStore, peekUserLimit } from "../../api/_lib/agent/userLimit";
import type { AgentEvent } from "../../src/agent/protocol";
import { gameData } from "./agentFixtures";

describe("kit summary input (#782)", () => {
  it("is the kit as the app has it, with nothing about the user", () => {
    const facts = kitSummaryInput(gameData(), "Carlotta")!;
    expect(facts.key).toBe("Carlotta");
    expect(facts.attacks[0].name).toBe("Art of Violence");
    expect(facts).not.toHaveProperty("owned");
    expect(facts).not.toHaveProperty("sequence");
    expect(facts.resonanceChain.every((node) => !("owned" in node))).toBe(true);
  });

  it("is null for a character the released roster doesn't have", () => {
    expect(kitSummaryInput(gameData(), "SomeLeakedCharacter")).toBeNull();
  });
});

describe("kitSummaryKey", () => {
  const facts = () => kitSummaryInput(gameData(), "Carlotta")!;

  it("is the same for the same kit, prompt and model", async () => {
    const key = await kitSummaryKey(facts(), "model-a");
    expect(key).toMatch(/^kit-summary:Carlotta:[0-9a-f]{16}$/);
    expect(await kitSummaryKey(facts(), "model-a")).toBe(key);
  });

  it("changes with the kit data, the prompt or the model", async () => {
    const key = await kitSummaryKey(facts(), "model-a");
    const fixed = { ...facts(), resonanceChain: [{ ...facts().resonanceChain[0], text: "Crit Rate +15%." }] };
    expect(await kitSummaryKey(fixed, "model-a")).not.toBe(key);
    expect(await kitSummaryKey(facts(), "model-b")).not.toBe(key);
    expect(await kitSummaryKey(facts(), "model-a", `${KIT_SUMMARY_INSTRUCTIONS} Be brief.`)).not.toBe(key);
  });
});

describe("stored summaries", () => {
  it("round-trips, and treats a malformed entry as a miss", () => {
    const entry = { text: "Hello", cards: [{ kind: "character" as const, key: "Carlotta" }] };
    expect(decodeKitSummary(encodeKitSummary(entry))).toEqual(entry);
    expect(decodeKitSummary(null)).toBeNull();
    expect(decodeKitSummary("{not json")).toBeNull();
    expect(decodeKitSummary(JSON.stringify({ text: "  ", cards: [] }))).toBeNull();
    expect(decodeKitSummary(JSON.stringify({ text: "Hi", cards: [{ kind: "character" }, null] }))).toEqual({ text: "Hi", cards: [] });
  });

  it("replays as a live answer would arrive, at no cost", () => {
    const events: AgentEvent[] = [];
    replayKitSummary({ text: "Hi", cards: [{ kind: "character", key: "Carlotta" }] }, (e) => events.push(e), { hour: 3, day: 9 });
    expect(events).toEqual([
      { type: "RUN_STARTED", remaining: { hour: 3, day: 9 } },
      { type: "TEXT_MESSAGE_CONTENT", delta: "Hi" },
      { type: "CARD", card: { kind: "character", key: "Carlotta" } },
      { type: "RUN_FINISHED", usage: { requests: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 } },
    ]);
  });

  it("only shares a complete answer whose numbers all check out", () => {
    const ok: KitSummaryResult = {
      text: "Fine.",
      cards: [],
      usage: { requests: 1, inputTokens: 1, outputTokens: 1, costUsd: null },
      checked: 0,
      unverified: [],
      truncated: false,
      aborted: false,
      error: null,
    };
    expect(isCacheable(ok)).toBe(true);
    expect(isCacheable({ ...ok, unverified: ["999%"] })).toBe(false);
    expect(isCacheable({ ...ok, truncated: true })).toBe(false);
    expect(isCacheable({ ...ok, aborted: true })).toBe(false);
    expect(isCacheable({ ...ok, error: { code: "upstream_error", message: "x" } })).toBe(false);
    expect(isCacheable({ ...ok, text: " " })).toBe(false);
  });
});

describe("summary cache stores", () => {
  it("memory: keeps a value until it expires", async () => {
    let now = 1_000_000;
    const cache = createMemorySummaryCache(() => now);
    await cache.set("k", "v");
    expect(await cache.get("k")).toBe("v");
    now += SUMMARY_TTL_SECONDS * 1000;
    expect(await cache.get("k")).toBeNull();
  });

  it("Upstash: GET and SET with a 30-day expiry, over REST", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: null })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: "OK" })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ result: "stored" })));
    const cache = createUpstashSummaryCache({ url: "https://kv.example/", token: "t" }, fetchFn as unknown as typeof fetch);
    expect(await cache.get("k")).toBeNull();
    await cache.set("k", "stored");
    expect(await cache.get("k")).toBe("stored");
    const [url, init] = fetchFn.mock.calls[1] as [string, RequestInit];
    expect(url).toBe("https://kv.example");
    expect(JSON.parse(init.body as string)).toEqual(["SET", "k", "stored", "EX", String(30 * 86_400)]);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer t");
  });

  it("Upstash: a failed call throws, so the handler can treat it as a miss", async () => {
    const fetchFn = vi.fn(async () => new Response("down", { status: 503 }));
    const cache = createUpstashSummaryCache({ url: "https://kv.example", token: "t" }, fetchFn as unknown as typeof fetch);
    await expect(cache.get("k")).rejects.toThrow("503");
  });
});

describe("peekUserLimit (#782)", () => {
  const limits = { perHour: 30, perDay: 150 };

  it("reads what's left without using a message", async () => {
    const store = createMemoryStore();
    const input = { userId: "42", secret: "s", limits, store };
    expect(await peekUserLimit(input)).toEqual({ hour: 30, day: 150 });
    await store.increment([{ key: "unrelated", ttlSeconds: 60 }]);
    expect(await peekUserLimit(input)).toEqual({ hour: 30, day: 150 });
  });

  it("Upstash: reads both counts with MGET, a missing key counting as 0", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ result: ["4", null] })));
    const store = createUpstashStore({ url: "https://kv.example", token: "t" }, fetchFn as unknown as typeof fetch);
    expect(await peekUserLimit({ userId: "42", secret: "s", limits, store })).toEqual({ hour: 26, day: 150 });
    const body = JSON.parse((fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body[0]).toBe("MGET");
    expect(body).toHaveLength(3);
  });

  it("is null when the store fails", async () => {
    const store = { increment: async () => [0], peek: async () => Promise.reject(new Error("down")) };
    expect(await peekUserLimit({ userId: "42", secret: "s", limits, store })).toBeNull();
  });
});
