/**
 * Writes the private build assistant's game data (ADR 0065) to
 * api/_lib/agent/generated/agent-game-data.json, where the Vercel function
 * reads it. The file is gitignored and never served to the browser.
 *
 *   npm run agent:data        by hand
 *   vite build                 automatically (vite.config.ts)
 *   npm run dev                automatically, once per start
 *
 * src/agent/gameData.ts loads character modules lazily with import.meta.glob,
 * so it runs inside a short-lived Vite SSR server (runnerImport closes its
 * runner before those lazy imports resolve).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const AGENT_GAME_DATA_PATH = path.join(ROOT, "api/_lib/agent/generated/agent-game-data.json");

const ALIASES = {
  "@": path.join(ROOT, "src"),
  "@wutheringtools/scanner-core": path.join(ROOT, "packages/scanner-core/src"),
  "@wutheringtools/formulas": path.join(ROOT, "packages/formulas/src"),
  "@wutheringtools/build-card-scanner": path.join(ROOT, "packages/build-card-scanner/src"),
};

export async function writeAgentGameData(): Promise<{ path: string; characters: number; bytes: number }> {
  const server = await createServer({
    configFile: false,
    logLevel: "warn",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, watch: null },
    resolve: { alias: ALIASES },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  let data: Awaited<ReturnType<typeof import("../src/agent/gameData").buildAgentGameData>>;
  try {
    const module = (await server.ssrLoadModule(path.join(ROOT, "src/agent/gameData.ts"))) as typeof import("../src/agent/gameData");
    data = await module.buildAgentGameData();
  } finally {
    await server.close();
  }
  const text = JSON.stringify(data);
  await mkdir(path.dirname(AGENT_GAME_DATA_PATH), { recursive: true });
  await writeFile(AGENT_GAME_DATA_PATH, text);
  return { path: AGENT_GAME_DATA_PATH, characters: Object.keys(data.characters).length, bytes: text.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const result = await writeAgentGameData();
  console.log(`Wrote ${path.relative(ROOT, result.path)}: ${result.characters} characters, ${result.bytes} bytes`);
}
