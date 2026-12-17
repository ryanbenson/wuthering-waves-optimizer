/**
 * Build assistant evals (#770): `npm run agent:eval`. Real model calls, so
 * never part of `npm run test` (which only picks up *.test.ts / *.spec.ts).
 */
import { loadEnv } from "vite";
import { defineConfig, mergeConfig } from "vitest/config";
import base from "./vitest.config.ts";

// OPENAI_* and AGENT_* from .env / .env.local, like the dev server.
const env = Object.fromEntries(
  Object.entries(loadEnv("development", process.cwd(), "")).filter(([key]) => key.startsWith("OPENAI_") || key.startsWith("AGENT_")),
);

export default mergeConfig(
  base,
  defineConfig({
    test: {
      include: ["evals/agent/**/*.eval.ts"],
      environment: "node",
      globalSetup: ["evals/agent/setup.ts"],
      env,
      fileParallelism: false,
      // Show the summary table even when every case passes.
      reporters: ["verbose"],
      silent: false,
      testTimeout: 180_000,
      hookTimeout: 180_000,
    },
  }),
);
