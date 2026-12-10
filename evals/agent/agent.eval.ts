/**
 * `npm run agent:eval` (#770): asks the real model each case in cases.ts and
 * checks the answers. Spends tokens: run by hand, never in CI.
 *
 *   npm run agent:eval                 every case
 *   npm run agent:eval -- -t "weapon"  cases whose name matches
 *
 * Needs OPENAI_API_KEY (and optionally AGENT_MODEL etc.) in .env / .env.local.
 * Prints a table and the total cost; full transcripts go to
 * evals/agent/results/<time>.json (gitignored).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readAgentConfig, type AgentConfig } from "../../api/_lib/agent/config";
import { loadGameData } from "../../api/_lib/agent/context";
import { createOpenAIRunner, runAgentTurn } from "../../api/_lib/agent/run";
import type { AgentGameData } from "../../src/agent/gameData";
import { DEFAULT_BUDGET, EVAL_CASES } from "./cases";
import { checkNoInternalIds, runChecks, type EvalTurn } from "./checks";
import { echoIdsIn, loadSnapshot } from "./snapshots";

const RESULTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "results");

type Row = { name: string; failures: string[]; turn: EvalTurn; messages: unknown; snapshot: string };
const rows: Row[] = [];
let config: AgentConfig;
let gameData: AgentGameData;

beforeAll(async () => {
  const read = readAgentConfig(process.env);
  if (!read) throw new Error("agent:eval needs OPENAI_API_KEY in .env or .env.local.");
  config = read;
  gameData = await loadGameData();
});

describe("build assistant evals", () => {
  for (const c of EVAL_CASES) {
    it(c.name, async () => {
      const messages = typeof c.ask === "string" ? [{ role: "user" as const, content: c.ask }] : c.ask;
      const snapshot = loadSnapshot(c.snapshot);
      const turn = await runAgentTurn({
        createRunner: () => createOpenAIRunner(config),
        config,
        models: { orchestrator: config.model, advisor: config.advisorModel },
        snapshot,
        gameData,
        messages,
        emit: () => {},
      });
      const failures = [
        ...runChecks(turn, { ...c.expect, budget: c.expect.budget ?? DEFAULT_BUDGET }),
        ...(turn.error ? [] : [...checkNoInternalIds(turn, echoIdsIn(snapshot)), ...(c.custom?.(turn, gameData) ?? [])]),
      ];
      rows.push({ name: c.name, failures, turn, messages, snapshot: c.snapshot });
      expect(failures, `${c.name}\n\n${turn.text}`).toEqual([]);
    });
  }
});

afterAll(() => {
  if (!rows.length) return;
  const cost = rows.reduce((sum, r) => sum + (r.turn.usage.costUsd ?? 0), 0);
  const width = Math.max(...rows.map((r) => r.name.length));
  const lines = rows.map((r) => {
    const u = r.turn.usage;
    const status = r.failures.length ? "FAIL" : "pass";
    const usage = `${u.requests} req, ${u.inputTokens + u.outputTokens} tok, ${u.costUsd === null ? "n/a" : `$${u.costUsd.toFixed(4)}`}`;
    return `${status}  ${r.name.padEnd(width)}  ${usage}${r.failures.length ? `\n      ${r.failures.join("\n      ")}` : ""}`;
  });
  const passed = rows.filter((r) => !r.failures.length).length;
  mkdirSync(RESULTS_DIR, { recursive: true });
  const file = path.join(RESULTS_DIR, `${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(
    file,
    JSON.stringify({ model: config.model, advisorModel: config.advisorModel, passed, total: rows.length, costUsd: cost, cases: rows }, null, 2),
  );
  console.log(
    [
      "",
      `Build assistant evals: ${passed}/${rows.length} passed, about $${cost.toFixed(4)} (${config.model})`,
      ...lines,
      `Transcripts: ${path.relative(process.cwd(), file)}`,
      "",
    ].join("\n"),
  );
});
