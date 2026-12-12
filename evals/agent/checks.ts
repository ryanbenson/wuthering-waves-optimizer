/**
 * Eval checks (#770): plain rules over one turn's result. Each returns the
 * reasons it failed, empty when it passed. No model judges anything here.
 */
import type { AgentTurnResult } from "../../api/_lib/agent/run";

export type EvalTurn = Pick<AgentTurnResult, "text" | "usage" | "unverified" | "toolCalls" | "cards" | "error"> &
  Partial<Pick<AgentTurnResult, "truncated">>;

export type EvalExpectations = {
  /** Tools that must be called (anywhere in the run), and tools that must not be. */
  tools?: { called?: string[]; notCalled?: string[] };
  /** Every number in the answer traced to a tool or the conversation. Default true. */
  grounded?: boolean;
  /** Cards that must show, as `kind:key`; and whether a repeat fails (default true). */
  cards?: { shown?: string[]; noRepeats?: boolean };
  /** Text the answer must contain and must not contain (case-insensitive; a RegExp for anything finer). */
  mentions?: { include?: Array<string | RegExp>; exclude?: Array<string | RegExp> };
  /** At most this many model requests and this estimated cost. */
  budget?: { maxRequests?: number; maxCostUsd?: number };
};

/** Curly quotes as straight ones: models write "can’t" and "Defier’s Thorn". */
function plain(text: string): string {
  return text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}

function has(text: string, pattern: string | RegExp): boolean {
  const t = plain(text);
  return typeof pattern === "string" ? t.toLowerCase().includes(plain(pattern).toLowerCase()) : pattern.test(t);
}

export function checkTools(turn: EvalTurn, expect: EvalExpectations["tools"]): string[] {
  if (!expect) return [];
  const failures: string[] = [];
  for (const name of expect.called ?? []) if (!turn.toolCalls.includes(name)) failures.push(`didn't call ${name}`);
  for (const name of expect.notCalled ?? []) if (turn.toolCalls.includes(name)) failures.push(`called ${name}`);
  return failures;
}

export function checkGrounded(turn: EvalTurn, expect: boolean | undefined): string[] {
  if (expect === false || turn.unverified.length === 0) return [];
  return [`unverified numbers: ${turn.unverified.join(", ")}`];
}

export function checkCards(turn: EvalTurn, expect: EvalExpectations["cards"]): string[] {
  const failures: string[] = [];
  const ids = turn.cards.map((card) => `${card.kind}:${card.key}`);
  for (const id of expect?.shown ?? []) if (!ids.includes(id)) failures.push(`no ${id} card`);
  if (expect?.noRepeats !== false) {
    const repeated = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
    if (repeated.length) failures.push(`card shown more than once: ${repeated.join(", ")}`);
  }
  return failures;
}

export function checkMentions(turn: EvalTurn, expect: EvalExpectations["mentions"]): string[] {
  if (!expect) return [];
  const failures: string[] = [];
  for (const p of expect.include ?? []) if (!has(turn.text, p)) failures.push(`answer doesn't mention ${String(p)}`);
  for (const p of expect.exclude ?? []) if (has(turn.text, p)) failures.push(`answer mentions ${String(p)}`);
  return failures;
}

export function checkBudget(turn: EvalTurn, expect: EvalExpectations["budget"]): string[] {
  if (!expect) return [];
  const failures: string[] = [];
  if (expect.maxRequests !== undefined && turn.usage.requests > expect.maxRequests) {
    failures.push(`${turn.usage.requests} model requests (max ${expect.maxRequests})`);
  }
  if (expect.maxCostUsd !== undefined && turn.usage.costUsd !== null && turn.usage.costUsd > expect.maxCostUsd) {
    failures.push(`cost $${turn.usage.costUsd.toFixed(4)} (max $${expect.maxCostUsd})`);
  }
  return failures;
}

/** Echo ids and other internal keys mean nothing to the user: the answer names echoes, not ids. */
export function checkNoInternalIds(turn: EvalTurn, ids: string[]): string[] {
  const shown = ids.filter((id) => id && new RegExp(`(?<![\\w-])${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(turn.text));
  return shown.length ? [`answer shows internal ids: ${[...new Set(shown)].join(", ")}`] : [];
}

/** Every check for one turn. A run that ended in an error fails outright. */
export function runChecks(turn: EvalTurn, expect: EvalExpectations): string[] {
  if (turn.error) return [`run failed: ${turn.error.code}`];
  return [
    ...checkTools(turn, expect.tools),
    ...checkGrounded(turn, expect.grounded),
    ...checkCards(turn, expect.cards),
    ...checkMentions(turn, expect.mentions),
    ...checkBudget(turn, expect.budget),
  ];
}
