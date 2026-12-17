import { createHash } from "node:crypto";
import type { ServerResponse } from "node:http";
import { defineConfig, runnerImport, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";
import { buildScannerAssetsFile } from "./src/scanner/scannerAssets";
import { SCANNER_ASSETS_FILE_NAME, signScannerData, type ScannerDataSigner } from "./src/scanner/scannerSignature";
import { SIGNING_KEY_ENV, signerFromPrivateKey } from "./scripts/scannerDataKey";
import { devApiPlugin } from "./scripts/devApiPlugin";
import { writeAgentGameData } from "./scripts/agentGameData";

/**
 * Publishes /scanner-data.json (game data for the Wavescan desktop scanner, ADR 0035) and
 * /scanner-assets.json (its set-icon references and echo pictures, ADR 0041): emitted into
 * every production build and served by the dev server. Generated from the app's own tables
 * at build time, so they are never committed and can't go stale.
 *
 * scanner-data.json is signed with the key in SCANNER_DATA_SIGNING_KEY (ADR 0041). Only
 * Vercel production has it; a production deploy without it fails, so an unsigned file never
 * replaces a signed one. Other builds publish it unsigned, and Wavescan ignores those.
 *
 * scannerData.ts reads per-character and per-weapon tables with import.meta.glob, which this
 * config file can't resolve, so it's loaded through Vite's module runner (runnerImport).
 */
async function loadScannerData() {
  const { module } = await runnerImport<typeof import("./src/scanner/scannerData")>(
    path.resolve(__dirname, "src/scanner/scannerData.ts"),
    { configFile: false, logLevel: "warn", resolve: { alias: { "@": path.resolve(__dirname, "src") } } },
  );
  return module;
}

function scannerDataPlugin(): Plugin {
  const fileName = "scanner-data.json";
  const sha256 = (text: string) => createHash("sha256").update(text).digest("hex");
  const render = async (signer: ScannerDataSigner | null) => {
    const { buildScannerDataFile } = await loadScannerData();
    const assets = JSON.stringify(buildScannerAssetsFile(sha256));
    const data = signScannerData(buildScannerDataFile(sha256), {
      publishedAt: new Date().toISOString(),
      assetsHash: (JSON.parse(assets) as { hash: string }).hash,
      signer,
    });
    return { data: JSON.stringify(data), assets };
  };
  const serve = (body: () => Promise<string>) => (_req: unknown, res: ServerResponse) => {
    body().then(
      (text) => {
        res.setHeader("Content-Type", "application/json");
        res.end(text);
      },
      (error: unknown) => {
        res.statusCode = 500;
        res.end(String(error));
      },
    );
  };
  return {
    name: "wutheringtools:scanner-data",
    configureServer(server) {
      server.middlewares.use(`/${fileName}`, serve(async () => (await render(null)).data));
      server.middlewares.use(`/${SCANNER_ASSETS_FILE_NAME}`, serve(async () => (await render(null)).assets));
    },
    async generateBundle() {
      const key = process.env[SIGNING_KEY_ENV];
      if (!key && process.env.VERCEL_ENV === "production") {
        this.error(`${SIGNING_KEY_ENV} is not set: production must publish a signed scanner-data.json (ADR 0041)`);
      }
      const { data, assets } = await render(key ? signerFromPrivateKey(key) : null);
      this.emitFile({ type: "asset", fileName, source: data });
      this.emitFile({ type: "asset", fileName: SCANNER_ASSETS_FILE_NAME, source: assets });
    },
  };
}

/**
 * Writes the private build assistant's game data (ADR 0065) for the Vercel function to read:
 * api/_lib/agent/generated/agent-game-data.json, gitignored and never served. Production
 * builds regenerate it before bundling; the dev server writes it once on start.
 */
function agentGameDataPlugin(): Plugin {
  return {
    name: "wutheringtools:agent-game-data",
    apply: (_config, env) => env.command === "serve" || !env.isPreview,
    async buildStart() {
      if (this.meta.watchMode) return;
      const result = await writeAgentGameData();
      this.info(`agent game data: ${result.characters} characters, ${result.bytes} bytes`);
    },
    configureServer(server) {
      writeAgentGameData().catch((error: unknown) =>
        server.config.logger.warn(`agent game data not written: ${String(error)}`),
      );
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), scannerDataPlugin(), agentGameDataPlugin(), devApiPlugin()],
  // vue-i18n (#784): Composition API only, no <i18n-t> components or devtools,
  // so its legacy API is left out of the bundle.
  define: {
    __VUE_I18N_FULL_INSTALL__: false,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      // Shared scanner logic (ADR 0034); resolved from source here, published to npm.
      "@wutheringtools/scanner-core": path.resolve(__dirname, "packages/scanner-core/src"),
      // Damage/heal/shield formulas (ADR 0036); resolved from source here, published to npm.
      "@wutheringtools/formulas": path.resolve(__dirname, "packages/formulas/src"),
      // Build card (Discord bot image) parser (ADR 0037); resolved from source here, published to npm.
      "@wutheringtools/build-card-scanner": path.resolve(__dirname, "packages/build-card-scanner/src"),
    },
  },
});
