/**
 * `refresh echo-text` (#801): replaces each echo's skill text (`details` in
 * src/echoes/index.ts) with the game's English, rebuilt with every rank's
 * values and the cooldown (`echoSkillText`). A main echo buff showing a copy
 * of the echo's old text gets the new text too, so it stays the echo's text
 * (and its translation, #783); hand-written buff text is left alone.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { fetchEchoDetail, fetchEchoList } from "../lib/api.js";
import { sleep } from "../lib/characterIds.js";
import { echoSkillText } from "../lib/contentText.js";
import { echoIdsByKey } from "../lib/echoValues.js";
import { toEchoKey } from "../lib/naming.js";
import { withSpinner } from "../lib/progress.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const echoesIndexPath = path.resolve(__dirname, "../../src/echoes/index.ts");
const REQUEST_GAP_MS = 150;

/** The app's English as source text: paragraphs on their own lines, indented like the file's other text. */
export function asSourceText(html: string): string {
  return html.replace(/\n/g, "\n    ");
}

/** A string literal for the echoes file (a template literal, like the hand-written text). */
function literal(text: string): string {
  return `\`${text.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${")}\``;
}

/** Every way the file may spell `text` as a literal. */
function spellings(text: string): string[] {
  return [literal(text), JSON.stringify(text)];
}

/**
 * Within one echo's entry, replaces its `details` and every buff `details`
 * that copies it. Returns null when the entry or its text isn't found.
 */
export function replaceEchoDetails(content: string, echoKey: string, oldText: string, newText: string): string | null {
  const start = content.search(new RegExp(`\\n  "?${echoKey}"?: \\{\\n`, "u"));
  if (start < 0) return null;
  const end = content.indexOf("\n  },\n", start);
  let entry = content.slice(start, end);
  const next = `details: ${literal(newText)}`;
  let replaced = 0;
  for (const spelling of spellings(oldText)) {
    for (const prefix of ["details: ", "details:\n      ", "details:\n        "]) {
      const found = `${prefix}${spelling}`;
      replaced += entry.split(found).length - 1;
      entry = entry.split(found).join(next);
    }
  }
  if (!replaced) return null;
  return content.slice(0, start) + entry + content.slice(end);
}

export async function runRefreshEchoText(options: { echoKeys?: string[] } = {}): Promise<{ changed: string[]; skipped: string[] }> {
  const mod = await import(`${pathToFileURL(echoesIndexPath).href}?t=${Date.now()}`);
  const echoes = Object.values(mod.mainEchoesData as Record<string, { key: string; details?: string }>).filter(
    (echo) => !options.echoKeys || options.echoKeys.includes(echo.key),
  );
  const ids = await withSpinner(
    "Fetching the echo list",
    async () => echoIdsByKey(await fetchEchoList(), toEchoKey),
    (result) => `${result.size} echoes`,
  );
  let content = fs.readFileSync(echoesIndexPath, "utf8");
  const changed: string[] = [];
  const skipped: string[] = [];
  for (const echo of echoes) {
    const id = ids.get(echo.key.toLowerCase());
    if (id === undefined) {
      skipped.push(`${echo.key}: not in the game data`);
      continue;
    }
    const built = echoSkillText(await fetchEchoDetail(id));
    await sleep(REQUEST_GAP_MS);
    if (!built) {
      skipped.push(`${echo.key}: the game's text couldn't be rebuilt with every rank's values`);
      continue;
    }
    const text = asSourceText(built);
    if (text === echo.details) continue;
    const next = replaceEchoDetails(content, echo.key, echo.details ?? "", text);
    if (!next) {
      skipped.push(`${echo.key}: its details weren't found in the file to replace`);
      continue;
    }
    content = next;
    changed.push(echo.key);
  }
  fs.writeFileSync(echoesIndexPath, content);
  console.log(`Updated the skill text of ${changed.length} echoes in ${path.relative(process.cwd(), echoesIndexPath)}`);
  for (const line of skipped) console.log(`  [ ] ${line}`);
  if (changed.length) console.log("Run `npm run cli -- backfill text` so other languages follow.");
  return { changed, skipped };
}
