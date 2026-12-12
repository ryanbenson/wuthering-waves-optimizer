// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { MaxTurnsExceededError, ModelBehaviorError, Runner, Usage, setTracingDisabled, type Model, type ModelProvider } from "@openai/agents";
import { ScriptedModel, assistantMessage, functionCall, modelError, modelResponse } from "@openai/agents/testing";
import type { AuthConfig } from "../../api/_lib/config";
import { readAgentConfig, type AgentConfig } from "../../api/_lib/agent/config";
import { handleAgentChat, mapRunError, type AgentChatDeps } from "../../api/_lib/agent/handler";
import { GRANT_PRIVATE, SESSION_COOKIE, nowSeconds, signSession } from "../../api/_lib/session";
import { decodeAgentEvents, type AgentEvent } from "../../src/agent/protocol";
import { gameData, snapshot } from "./agentFixtures";
import { createMemoryStore, type LimitStore } from "../../api/_lib/agent/userLimit";

setTracingDisabled(true);

const ORIGIN = "https://www.wutheringtools.com";
const AUTH: AuthConfig = {
  clientId: "c",
  clientSecret: "s",
  guildId: "g",
  roleId: "r",
  sessionSecret: "agent-test-secret",
  sessionVersion: 1,
  origin: null,
};
const AGENT: AgentConfig = {
  ...readAgentConfig({ OPENAI_API_KEY: "sk-test", AGENT_ENABLED: "true" })!,
  tracingDisabled: true,
};

async function sessionCookie(grants: string[] = [GRANT_PRIVATE]) {
  const now = nowSeconds();
  const token = await signSession({ v: 1, sub: "42", name: "Rover", grants, checkedAt: now, exp: now + 3600 }, AUTH.sessionSecret);
  return `${SESSION_COOKIE}=${token}`;
}

async function chatRequest(
  body: unknown = { messages: [{ role: "user", content: "What should I upgrade next?" }], snapshot: snapshot() },
  headers: Record<string, string> = {},
) {
  return new Request(`${ORIGIN}/api/agent/chat`, {
    method: "POST",
    headers: {
      cookie: await sessionCookie(),
      origin: ORIGIN,
      "content-type": "application/json",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

/** A provider handing each agent its own scripted model. */
function scripted(orchestrator: ScriptedModel, advisor: ScriptedModel = new ScriptedModel([])) {
  const provider: ModelProvider = {
    getModel: async (name?: string): Promise<Model> => (name === "advisor" ? advisor : orchestrator),
  };
  const createRunner = vi.fn(() => new Runner({ modelProvider: provider, tracingDisabled: true }));
  return { createRunner, orchestrator, advisor };
}

function deps(overrides: Partial<AgentChatDeps> = {}): AgentChatDeps {
  return {
    authConfig: AUTH,
    agentConfig: AGENT,
    loadGameData: async () => gameData(),
    createRunner: vi.fn(() => {
      throw new Error("the model must not be called");
    }),
    models: { orchestrator: "orchestrator", advisor: "advisor" },
    log: () => {},
    ...overrides,
  };
}

async function readEvents(response: Response): Promise<AgentEvent[]> {
  const text = await response.text();
  return decodeAgentEvents(`${text}\n\n`).events;
}

describe("handleAgentChat refusals (no model call)", () => {
  it("401 without a session and 403 without the private grant", async () => {
    const d = deps();
    const anonymous = new Request(`${ORIGIN}/api/agent/chat`, { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json" }, body: "{}" });
    expect((await handleAgentChat(anonymous, d)).status).toBe(401);

    const noGrant = await chatRequest(undefined, { cookie: await sessionCookie([]) });
    expect((await handleAgentChat(noGrant, d)).status).toBe(403);
    expect(d.createRunner).not.toHaveBeenCalled();
  });

  it("refuses GET, cross-site POSTs and non-JSON bodies", async () => {
    const d = deps();
    expect((await handleAgentChat(new Request(`${ORIGIN}/api/agent/chat`, { headers: { cookie: await sessionCookie() } }), d)).status).toBe(405);
    expect((await handleAgentChat(await chatRequest(undefined, { origin: "https://evil.example" }), d)).status).toBe(403);
    expect((await handleAgentChat(await chatRequest(undefined, { "content-type": "text/plain" }), d)).status).toBe(415);
    expect(d.createRunner).not.toHaveBeenCalled();
  });

  it("503 when not configured or switched off", async () => {
    const off = await handleAgentChat(await chatRequest(), deps({ agentConfig: { ...AGENT, enabled: false } }));
    expect(off.status).toBe(503);
    expect(await off.json()).toMatchObject({ error: "disabled" });
    const missing = await handleAgentChat(await chatRequest(), deps({ agentConfig: null }));
    expect(await missing.json()).toMatchObject({ error: "not_configured" });
  });

  it("413 for oversized bodies, 400 for bad JSON, a bad snapshot or too long a message", async () => {
    const d = deps();
    const huge = JSON.stringify({ messages: [{ role: "user", content: "x" }], snapshot: snapshot(), pad: "x".repeat(300 * 1024) });
    expect((await handleAgentChat(await chatRequest(huge), d)).status).toBe(413);
    expect((await handleAgentChat(await chatRequest("{not json"), d)).status).toBe(400);
    expect((await handleAgentChat(await chatRequest({ messages: [{ role: "user", content: "hi" }], snapshot: { version: 99 } }), d)).status).toBe(400);
    expect(
      (await handleAgentChat(await chatRequest({ messages: [{ role: "user", content: "x".repeat(1001) }], snapshot: snapshot() }), d)).status,
    ).toBe(400);
    expect(
      (await handleAgentChat(await chatRequest({ messages: [{ role: "assistant", content: "hi" }], snapshot: snapshot() }), d)).status,
    ).toBe(400);
    expect(d.createRunner).not.toHaveBeenCalled();
  });
});

describe("handleAgentChat streaming", () => {
  it("streams steps (advisor steps nested), cards from the orchestrator only and once each, text and usage", async () => {
    const { createRunner, orchestrator, advisor } = scripted(
      new ScriptedModel([
        [functionCall("ask_build_advisor", { input: "Best upgrade for the current build?" }, { callId: "c1" })],
        [
          functionCall("show_echo_card", { echoId: "e2", label: "Equip this instead" }, { callId: "c2" }),
          functionCall("show_weapon_card", { weapon: "TheLastDance", label: "Best pick" }, { callId: "c3" }),
          functionCall("show_weapon_card", { weapon: "TheLastDance", label: "Best pick" }, { callId: "c4" }),
        ],
        modelResponse({
          output: [assistantMessage("Swap your **Glacio Dreadmane** first.")],
          usage: new Usage({ requests: 1, inputTokens: 1000, outputTokens: 200, totalTokens: 1200 }),
        }),
      ]),
      new ScriptedModel([
        [functionCall("rank_echo_upgrades", {}, { callId: "a1" })],
        [assistantMessage("Slot 1: e2 is +6.2%. Show: echo e2: Equip this instead")],
      ]),
    );
    const response = await handleAgentChat(await chatRequest(), deps({ createRunner }));
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    const events = await readEvents(response);

    expect(events[0]).toEqual({ type: "RUN_STARTED" });
    expect(events).toContainEqual({ type: "STEP_STARTED", id: "c1", label: "Asking the build advisor" });
    expect(events).toContainEqual({ type: "STEP_STARTED", id: "a1", label: "Ranking your echoes", parentId: "c1" });
    expect(events).toContainEqual({ type: "STEP_FINISHED", id: "a1" });
    expect(events).toContainEqual({ type: "STEP_FINISHED", id: "c1" });
    expect(events.filter((e) => e.type === "CARD")).toEqual([
      { type: "CARD", card: { kind: "echo", key: "e2", label: "Equip this instead", deltaPct: 6.2 } },
      { type: "CARD", card: { kind: "weapon", key: "TheLastDance", label: "Best pick", deltaPct: 34.2 } },
    ]);
    // Only the orchestrator has the card tools (#768).
    const toolNames = (model: ScriptedModel) => model.firstCall!.request.tools.map((t) => t.name);
    expect(toolNames(orchestrator)).toContain("show_weapon_card");
    expect(toolNames(advisor).filter((name) => name.startsWith("show_"))).toEqual([]);
    expect(toolNames(advisor)).toContain("rank_echo_upgrades");
    const text = events.filter((e) => e.type === "TEXT_MESSAGE_CONTENT").map((e) => (e as { delta: string }).delta).join("");
    expect(text).toBe("Swap your **Glacio Dreadmane** first.");
    // The advisor's own reply is for the orchestrator only.
    expect(text).not.toContain("Slot 1");
    const finished = events.at(-1);
    expect(finished?.type).toBe("RUN_FINISHED");
    const usage = (finished as Extract<AgentEvent, { type: "RUN_FINISHED" }>).usage;
    expect(usage.inputTokens).toBeGreaterThanOrEqual(1000);
    expect(usage.costUsd).toBeGreaterThan(0);

    // The advisor's step opens inside the orchestrator's.
    const index = (pred: (e: AgentEvent) => boolean) => events.findIndex(pred);
    expect(index((e) => e.type === "STEP_STARTED" && e.id === "c1")).toBeLessThan(index((e) => e.type === "STEP_STARTED" && e.id === "a1"));
    orchestrator.assertComplete();
    advisor.assertComplete();
  });

  it("flags numbers no tool or message gave, including ones only the advisor wrote (#770)", async () => {
    const { createRunner } = scripted(
      new ScriptedModel([
        [functionCall("ask_build_advisor", { input: "Is the signature weapon worth it?" }, { callId: "c1" })],
        [assistantMessage("**The Last Dance** gains 34.2% (34% rounded). Undying Flame is 99.9%, and you'd gain 77%.")],
      ]),
      new ScriptedModel([
        [functionCall("compare_weapons", { rarity: null }, { callId: "a1" })],
        [assistantMessage("TheLastDance damageChangePct 34.2. UndyingFlame 99.9.")],
      ]),
    );
    const lines: Record<string, unknown>[] = [];
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner, log: (line) => lines.push(line) })));
    expect(events.at(-1)).toMatchObject({ type: "RUN_FINISHED", unverified: ["99.9%", "77%"] });
    const run = lines.find((line) => line.event === "agent_run");
    expect(run).toMatchObject({ checked: 4, unverifiedCount: 2 });
    // Counts only: the numbers and the text never reach the logs.
    expect(JSON.stringify(lines)).not.toContain("99.9");
  });

  it("sends no unverified list when every number checks out", async () => {
    const { createRunner } = scripted(new ScriptedModel([[assistantMessage("No numbers here.")]]));
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner })));
    expect(events.at(-1)).toMatchObject({ type: "RUN_FINISHED" });
    expect(events.at(-1)).not.toHaveProperty("unverified");
  });

  it("sends history as input and stores nothing on OpenAI's side", async () => {
    const { createRunner, orchestrator } = scripted(new ScriptedModel([[assistantMessage("Hi!")]]));
    await readEvents(
      await handleAgentChat(
        await chatRequest({
          messages: [
            { role: "user", content: "How does Carlotta work?" },
            { role: "assistant", content: "She's a Glacio DPS." },
            { role: "user", content: "And her teams?" },
          ],
          snapshot: snapshot(),
        }),
        deps({ createRunner }),
      ),
    );
    const request = orchestrator.firstCall!.request;
    expect(JSON.stringify(request.input)).toContain("And her teams?");
    expect(JSON.stringify(request.input)).toContain("She's a Glacio DPS.");
    expect(request.modelSettings.store).toBe(false);
    expect(request.modelSettings.maxTokens).toBe(AGENT.maxOutputTokens);
  });

  it("ends with a mapped error and never forwards OpenAI's message", async () => {
    const upstream = Object.assign(new Error("Incorrect API key provided: sk-secret"), { status: 401 });
    const { createRunner } = scripted(new ScriptedModel([modelError(upstream)]));
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner })));
    const error = events.at(-1) as Extract<AgentEvent, { type: "RUN_ERROR" }>;
    expect(error).toMatchObject({ type: "RUN_ERROR", code: "upstream_error" });
    expect(JSON.stringify(events)).not.toContain("sk-secret");
  });

  it("stops at the step cap with too_many_steps", async () => {
    const loop = Array.from({ length: 12 }, (_, i) => [functionCall("get_context", {}, { callId: `g${i}` })]);
    const { createRunner } = scripted(new ScriptedModel(loop));
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner })));
    expect(events.at(-1)).toMatchObject({ type: "RUN_ERROR", code: "too_many_steps" });
  });
});

describe("mapRunError", () => {
  it("maps the step cap, rate limits and anything else", () => {
    expect(mapRunError(new MaxTurnsExceededError("x", {} as never)).code).toBe("too_many_steps");
    expect(mapRunError(Object.assign(new Error("slow down"), { status: 429 })).code).toBe("rate_limited");
    expect(mapRunError(new Error("boom")).code).toBe("upstream_error");
  });
});

describe("readAgentConfig", () => {
  it("is null without a key and off unless AGENT_ENABLED=true", () => {
    expect(readAgentConfig({})).toBeNull();
    expect(readAgentConfig({ OPENAI_API_KEY: "k" })?.enabled).toBe(false);
    expect(readAgentConfig({ OPENAI_API_KEY: "k", AGENT_ENABLED: "TRUE" })?.enabled).toBe(true);
  });

  it("keeps sensitive trace data out of production and reads overrides", () => {
    const config = readAgentConfig({
      OPENAI_API_KEY: "k",
      VERCEL_ENV: "production",
      AGENT_MODEL: "m1",
      AGENT_REASONING_EFFORT: "",
      AGENT_MAX_OUTPUT_TOKENS: "500",
    })!;
    expect(config).toMatchObject({ model: "m1", advisorModel: "m1", maxOutputTokens: 500, reasoningEffort: null, traceSensitiveData: false, pricePerMillion: null });
    expect(readAgentConfig({ OPENAI_API_KEY: "k" })?.traceSensitiveData).toBe(true);
  });
});

describe("guardrails (#776)", () => {
  const INCOMPLETE = 'OpenAI Responses request ended with unsuccessful terminal state "response.incomplete".';

  /** A model that streams some text, then ends at the output cap like the real API. */
  function cutOffModel(textBefore: string): Model {
    return {
      getResponse: async () => {
        throw new Error("not used");
      },
      async *getStreamedResponse() {
        yield { type: "response_started" } as never;
        if (textBefore) yield { type: "output_text_delta", delta: textBefore } as never;
        throw new ModelBehaviorError(INCOMPLETE);
      },
    } as Model;
  }

  function runnerFor(model: Model) {
    const provider: ModelProvider = { getModel: async () => model };
    return vi.fn(() => new Runner({ modelProvider: provider, tracingDisabled: true }));
  }

  it("finishes a reply cut off at the length limit as truncated, keeping its text", async () => {
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner: runnerFor(cutOffModel("Her kit has three parts. First,")) })));
    expect(events.filter((e) => e.type === "RUN_ERROR")).toEqual([]);
    expect(events.at(-1)).toMatchObject({ type: "RUN_FINISHED", truncated: true });
  });

  it("still reports an error when the cut-off reply has no text", async () => {
    const events = await readEvents(await handleAgentChat(await chatRequest(), deps({ createRunner: runnerFor(cutOffModel("")) })));
    expect(events.at(-1)).toMatchObject({ type: "RUN_ERROR", code: "upstream_error" });
  });

  it("stops a run that keeps asking for more work once the request budget is used", async () => {
    const loop = Array.from({ length: 6 }, (_, i) => [functionCall("get_context", {}, { callId: `g${i}` })]);
    const { createRunner, orchestrator } = scripted(new ScriptedModel(loop));
    const lines: Record<string, unknown>[] = [];
    const response = await handleAgentChat(
      await chatRequest(),
      deps({ createRunner, agentConfig: { ...AGENT, maxRequestsPerMessage: 3 }, log: (line) => lines.push(line) }),
    );
    const events = await readEvents(response);
    expect(events.at(-1)).toMatchObject({ type: "RUN_ERROR", code: "budget_exceeded" });
    // Three model calls, then nothing more.
    expect(orchestrator.calls).toHaveLength(3);
    expect(lines.find((line) => line.event === "agent_run")).toMatchObject({ requests: 3, budgetHit: "requests" });
  });

  it("stops on the token budget too, counting the advisor's tokens", async () => {
    const usage = () => new Usage({ requests: 1, inputTokens: 600, outputTokens: 100, totalTokens: 700 });
    const { createRunner, advisor } = scripted(
      new ScriptedModel([
        modelResponse({ output: [functionCall("ask_build_advisor", { input: "Everything?" }, { callId: "c1" })], usage: usage() }),
        modelResponse({ output: [functionCall("ask_build_advisor", { input: "More?" }, { callId: "c2" })], usage: usage() }),
      ]),
      new ScriptedModel([
        modelResponse({ output: [functionCall("rank_echo_upgrades", {}, { callId: "a1" })], usage: usage() }),
        modelResponse({ output: [functionCall("compare_weapons", { rarity: null }, { callId: "a2" })], usage: usage() }),
        modelResponse({ output: [assistantMessage("Done.")], usage: usage() }),
      ]),
    );
    const events = await readEvents(
      await handleAgentChat(await chatRequest(), deps({ createRunner, agentConfig: { ...AGENT, maxTokensPerMessage: 2000 } })),
    );
    expect(events.at(-1)).toMatchObject({ type: "RUN_ERROR", code: "budget_exceeded" });
    // The third response (the advisor's second) passes 2,000 tokens and asks for more, so the run stops there.
    expect(advisor.calls).toHaveLength(2);
  });

  it("lets a final reply finish even when it uses the last of the budget", async () => {
    const { createRunner } = scripted(
      new ScriptedModel([[functionCall("get_context", {}, { callId: "g1" })], [assistantMessage("Here's the short answer.")]]),
    );
    const events = await readEvents(
      await handleAgentChat(await chatRequest(), deps({ createRunner, agentConfig: { ...AGENT, maxRequestsPerMessage: 2 } })),
    );
    expect(events.at(-1)).toMatchObject({ type: "RUN_FINISHED" });
  });

  it("refuses with 429 and Retry-After once a user is over the limit, before any model call", async () => {
    const store = createMemoryStore();
    const { createRunner } = scripted(new ScriptedModel([[assistantMessage("One.")], [assistantMessage("Two.")]]));
    const d = deps({ createRunner, limitStore: store, agentConfig: { ...AGENT, userLimits: { perHour: 2, perDay: 10 } } });
    const first = await handleAgentChat(await chatRequest(), d);
    expect(first.status).toBe(200);
    // #778: the first event says how many messages are left.
    expect((await readEvents(first))[0]).toEqual({ type: "RUN_STARTED", remaining: { hour: 1, day: 9 } });
    const second = await handleAgentChat(await chatRequest(), d);
    expect((await readEvents(second))[0]).toEqual({ type: "RUN_STARTED", remaining: { hour: 0, day: 8 } });
    const refused = await handleAgentChat(await chatRequest(), d);
    expect(refused.status).toBe(429);
    expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(await refused.json()).toMatchObject({ error: "user_rate_limited", message: expect.stringMatching(/^You've hit the assistant's limit for now\. Try again in \d+ minutes?\.$/) });
    expect(createRunner).toHaveBeenCalledTimes(2);
  });

  it("doesn't count a malformed request toward the limit", async () => {
    const increment = vi.fn(async () => [1, 1]);
    const d = deps({ limitStore: { increment } });
    expect((await handleAgentChat(await chatRequest("{not json"), d)).status).toBe(400);
    expect(increment).not.toHaveBeenCalled();
  });

  it("allows the message, and logs it, when the limit store fails", async () => {
    const failing: LimitStore = { increment: async () => Promise.reject(new Error("store down")) };
    const { createRunner } = scripted(new ScriptedModel([[assistantMessage("Fine.")]]));
    const lines: Record<string, unknown>[] = [];
    const response = await handleAgentChat(await chatRequest(), deps({ createRunner, limitStore: failing, log: (line) => lines.push(line) }));
    expect(response.status).toBe(200);
    expect(lines).toContainEqual({ event: "agent_limit_store_error", error: "store down" });
    // No counts to report (#778).
    expect((await readEvents(response))[0]).toEqual({ type: "RUN_STARTED" });
  });

  it("reads the limits and the Upstash store from the environment", () => {
    const config = readAgentConfig({
      OPENAI_API_KEY: "k",
      AGENT_MAX_REQUESTS_PER_MESSAGE: "5",
      AGENT_MAX_TOKENS_PER_MESSAGE: "9000",
      AGENT_USER_LIMIT_PER_HOUR: "3",
      AGENT_USER_LIMIT_PER_DAY: "x",
      KV_REST_API_URL: "https://example.upstash.io",
      KV_REST_API_TOKEN: "t",
    })!;
    expect(config).toMatchObject({
      maxRequestsPerMessage: 5,
      maxTokensPerMessage: 9000,
      userLimits: { perHour: 3, perDay: 150 },
      limitStore: { url: "https://example.upstash.io", token: "t" },
    });
    expect(readAgentConfig({ OPENAI_API_KEY: "k", UPSTASH_REDIS_REST_URL: "https://u", UPSTASH_REDIS_REST_TOKEN: "t2" })?.limitStore).toEqual({ url: "https://u", token: "t2" });
    expect(readAgentConfig({ OPENAI_API_KEY: "k" })?.limitStore).toBeNull();
  });
});
