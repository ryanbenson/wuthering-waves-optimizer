/**
 * `check echo-values` (#801): compares every echo attack's value per echo rank
 * in src/echoes/index.ts with the game's, and with `--fix` writes the game's
 * ranks 1-4 where rank 5 already matches. Rank 5 is only ever reported.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { fetchEchoDetail, fetchEchoList } from "../lib/api.js";
import { sleep } from "../lib/characterIds.js";
import { checkEchoValues, echoIdsByKey, type EchoValueCheck } from "../lib/echoValues.js";
import { toEchoKey } from "../lib/naming.js";
import { withSpinner } from "../lib/progress.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const echoesIndexPath = path.resolve(__dirname, "../../src/echoes/index.ts");
const REQUEST_GAP_MS = 150;

type EchoEntry = { key: string; actions?: Array<{ key: string; talents?: Record<string, string> }> };

export interface EchoValuesReport {
  /** Echo key → its attacks' checks (only echoes with attack values). */
  checks: Map<string, EchoValueCheck[]>;
  /** Echoes with attack values the game data has no entry for. */
  missing: string[];
}

export async function checkAllEchoValues(options: { beta?: boolean } = {}): Promise<EchoValuesReport> {
  const mod = await import(`${pathToFileURL(echoesIndexPath).href}?t=${Date.now()}`);
  const echoes = Object.values(mod.mainEchoesData as Record<string, EchoEntry>).filter((echo) =>
    (echo.actions ?? []).some((action) => action.talents?.["5"]),
  );
  const ids = echoIdsByKey(await fetchEchoList({ beta: options.beta }), toEchoKey);
  const checks = new Map<string, EchoValueCheck[]>();
  const missing: string[] = [];
  for (const echo of echoes) {
    const id = ids.get(echo.key.toLowerCase());
    if (id === undefined) {
      missing.push(echo.key);
      continue;
    }
    const detail = await fetchEchoDetail(id, { beta: options.beta });
    const levels = (detail.Skill?.LevelDescStrArray ?? []).map((level) => level.ArrayString ?? []);
    checks.set(echo.key, checkEchoValues(echo.actions ?? [], levels, detail.Skill?.DescriptionEx ?? ""));
    await sleep(REQUEST_GAP_MS);
  }
  return { checks, missing };
}

/**
 * Writes the fixes into the echoes file: within each echo's entry, the
 * `talents` of the attack with that key (an attack key may repeat across
 * echoes, e.g. a Phantom skin, so the echo's entry is found first, and within
 * one echo, as Inferno Rider's two "InfernoRiderSlash" do, so the nth check
 * with a key goes to the nth attack with it).
 */
export function applyEchoValueFixes(content: string, checks: Map<string, EchoValueCheck[]>): { content: string; applied: string[] } {
  const applied: string[] = [];
  let next = content;
  for (const [echoKey, list] of checks) {
    const seen = new Map<string, number>();
    for (const check of list) {
      const occurrence = seen.get(check.key) ?? 0;
      seen.set(check.key, occurrence + 1);
      if (check.status !== "fix") continue;
      const echoStart = next.search(new RegExp(`\\n  "?${echoKey}"?: \\{\\n`, "u"));
      if (echoStart < 0) continue;
      const echoEnd = next.indexOf("\n  },\n", echoStart);
      const entry = next.slice(echoStart, echoEnd);
      let actionAt = -1;
      for (let n = 0; n <= occurrence; n++) actionAt = entry.indexOf(`key: "${check.key}"`, actionAt + 1);
      const talentsAt = actionAt < 0 ? -1 : entry.indexOf("talents: {", actionAt);
      if (talentsAt < 0) continue;
      const talentsEnd = entry.indexOf("}", talentsAt);
      let talents = entry.slice(talentsAt, talentsEnd);
      for (const rank of check.ranks) {
        talents = talents.replace(new RegExp(`"${rank}": "[^"]*"`), `"${rank}": "${check.talents[rank]}"`);
      }
      next = next.slice(0, echoStart) + entry.slice(0, talentsAt) + talents + entry.slice(talentsEnd) + next.slice(echoEnd);
      applied.push(`${echoKey}.${check.key} (rank ${check.ranks.join(", ")})`);
    }
  }
  return { content: next, applied };
}

/** Review lines for the echoes that need a person: rank 5 not confirmed, or not in the game data. */
export function echoValueNotices(report: EchoValuesReport, fixed: boolean): string[] {
  const notices: string[] = [];
  for (const [echoKey, list] of report.checks) {
    for (const check of list) {
      if (check.status === "unconfirmed") notices.push(`Echo ${echoKey}.${check.key}: check in game — ${check.reason}`);
      if (check.status === "fix" && !fixed) {
        notices.push(
          `Echo ${echoKey}.${check.key}: rank ${check.ranks.join(", ")} differ from the game (${check.ranks.map((r) => check.talents[r]).join(" / ")}); run \`npm run cli -- check echo-values --fix\``,
        );
      }
    }
  }
  for (const key of report.missing) notices.push(`Echo ${key}: not in the game data, so its attack values weren't checked`);
  return notices;
}

export async function runCheckEchoValues(options: { fix?: boolean; beta?: boolean } = {}): Promise<void> {
  const report = await withSpinner(
    "Comparing echo attack values with the game",
    () => checkAllEchoValues({ beta: options.beta }),
    (result) => `Checked ${result.checks.size} echoes`,
  );
  const all = [...report.checks.values()].flat();
  console.log(
    `${all.filter((c) => c.status === "ok").length} attacks match, ${all.filter((c) => c.status === "fix").length} have rank 1-4 values to fix, ${all.filter((c) => c.status === "unconfirmed").length} need an in-game check.`,
  );
  if (options.fix) {
    const result = applyEchoValueFixes(fs.readFileSync(echoesIndexPath, "utf8"), report.checks);
    fs.writeFileSync(echoesIndexPath, result.content);
    for (const line of result.applied) console.log(`  fixed ${line}`);
  }
  for (const line of echoValueNotices(report, !!options.fix)) console.log(`  [ ] ${line}`);
}
