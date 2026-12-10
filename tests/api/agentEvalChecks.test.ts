// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkBudget, checkCards, checkGrounded, checkMentions, checkNoInternalIds, checkTools, runChecks, type EvalTurn } from "../../evals/agent/checks";
import { EVAL_CASES } from "../../evals/agent/cases";
import { echoIdsIn, SNAPSHOTS } from "../../evals/agent/snapshots";
import { chatRequestSchema } from "../../api/_lib/agent/schema";

function turn(overrides: Partial<EvalTurn> = {}): EvalTurn {
  return {
    text: "**The Last Dance** is 34.2% better.",
    usage: { requests: 3, inputTokens: 1000, outputTokens: 200, costUsd: 0.002 },
    unverified: [],
    toolCalls: ["ask_build_advisor", "compare_weapons", "show_weapon_card"],
    cards: [{ kind: "weapon", key: "TheLastDance", label: "Signature" }],
    error: null,
    ...overrides,
  };
}

describe("eval checks (#770)", () => {
  it("tools: called and not called", () => {
    expect(checkTools(turn(), { called: ["compare_weapons"], notCalled: ["rank_echo_upgrades"] })).toEqual([]);
    expect(checkTools(turn(), { called: ["rank_echo_upgrades"], notCalled: ["compare_weapons"] })).toEqual([
      "didn't call rank_echo_upgrades",
      "called compare_weapons",
    ]);
  });

  it("grounded: fails on any unverified number unless switched off", () => {
    expect(checkGrounded(turn(), undefined)).toEqual([]);
    expect(checkGrounded(turn({ unverified: ["35%"] }), undefined)).toEqual(["unverified numbers: 35%"]);
    expect(checkGrounded(turn({ unverified: ["35%"] }), false)).toEqual([]);
  });

  it("cards: required ones and repeats", () => {
    expect(checkCards(turn(), { shown: ["weapon:TheLastDance"] })).toEqual([]);
    expect(checkCards(turn(), { shown: ["echo:e2"] })).toEqual(["no echo:e2 card"]);
    const twice = turn({ cards: [...turn().cards, { kind: "weapon", key: "TheLastDance", label: "Best" }] });
    expect(checkCards(twice, undefined)).toEqual(["card shown more than once: weapon:TheLastDance"]);
    expect(checkCards(twice, { noRepeats: false })).toEqual([]);
  });

  it("mentions: case-insensitive text and patterns", () => {
    expect(checkMentions(turn(), { include: ["the last dance", /34(\.2)?\s?%/], exclude: [/\b0\.3\s?%/] })).toEqual([]);
    expect(checkMentions(turn(), { include: ["Undying Flame"], exclude: ["last dance"] })).toEqual([
      "answer doesn't mention Undying Flame",
      "answer mentions last dance",
    ]);
  });

  it("mentions: curly and straight apostrophes match", () => {
    expect(checkMentions(turn({ text: "Defier’s Thorn can’t lose." }), { include: ["Defier's Thorn", /can't/] })).toEqual([]);
  });

  it("budget: requests and cost (unknown cost passes)", () => {
    expect(checkBudget(turn(), { maxRequests: 3, maxCostUsd: 0.01 })).toEqual([]);
    expect(checkBudget(turn(), { maxRequests: 2, maxCostUsd: 0.001 })).toEqual(["3 model requests (max 2)", "cost $0.0020 (max $0.001)"]);
    expect(checkBudget(turn({ usage: { ...turn().usage, costUsd: null } }), { maxCostUsd: 0 })).toEqual([]);
  });

  it("no internal ids: echoIds in the text fail, names and other words don't", () => {
    const ids = echoIdsIn(SNAPSHOTS.weakEchoes());
    expect(ids).toEqual(expect.arrayContaining(["w1", "w3", "i7"]));
    expect(checkNoInternalIds(turn({ text: "Replace the slot 4 Glacio Dreadmane (`w1`) first, then i7." }), ids)).toEqual([
      "answer shows internal ids: w1, i7",
    ]);
    expect(checkNoInternalIds(turn({ text: "Replace your slot 4 Glacio Dreadmane first (w10 isn't an id here)." }), ids)).toEqual([]);
  });

  it("a failed run fails outright", () => {
    expect(runChecks(turn({ error: { code: "too_many_steps", message: "x" } }), {})).toEqual(["run failed: too_many_steps"]);
  });

  it("every committed snapshot passes the chat schema, and every case names one", () => {
    for (const [name, make] of Object.entries(SNAPSHOTS)) {
      const parsed = chatRequestSchema.safeParse({ messages: [{ role: "user", content: "hi" }], snapshot: make() });
      expect(parsed.success, `${name}: ${parsed.success ? "" : parsed.error.issues[0]?.message}`).toBe(true);
    }
    for (const c of EVAL_CASES) expect(Object.keys(SNAPSHOTS)).toContain(c.snapshot);
  });
});
