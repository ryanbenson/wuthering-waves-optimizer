/**
 * The Cypress suite split into shards that run side by side in CI
 * (.github/workflows/e2e.yml runs one job per shard), so the slowest job sets
 * the wait. Every spec runs in exactly one shard: the last one, `rest`, takes
 * whatever no other shard lists, so a new spec always runs somewhere.
 * tests/scripts/e2eShards.test.ts checks that, and that the workflow lists
 * every shard.
 *
 * Balance them by time, from a CI run's per-spec durations (Cypress prints a
 * table at the end of each job). Each shard also pays about a minute of setup.
 *
 * Usage: npm run cypress:run:<shard>  (or: tsx scripts/e2eShards.ts <shard>)
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const specsDir = "cypress/e2e";

/** Patterns relative to the repo root, as fs.globSync takes them. */
export const SHARDS: Record<string, string[]> = {
  "data-validation": ["cypress/e2e/calculator/data-validation/**/*.cy.ts"],
  optimizer: ["cypress/e2e/calculator/optimizer/**/*.cy.ts"],
  "team-rotations": ["cypress/e2e/teamRotations/**/*.cy.ts"],
  // Pages, navigation, sign-in and inventory.
  app: ["cypress/e2e/*.cy.ts", "cypress/e2e/auth/**/*.cy.ts", "cypress/e2e/inventory/**/*.cy.ts"],
  // The calculator's slowest specs, about 6.5 minutes each on CI (December 2026).
  "calculator-1": [
    "cypress/e2e/calculator/buildCard.cy.ts",
    "cypress/e2e/calculator/liveResultDetailTabs.cy.ts",
    "cypress/e2e/calculator/kitchenSink.cy.ts",
  ],
  "calculator-2": [
    "cypress/e2e/calculator/echoEditPanel.cy.ts",
    "cypress/e2e/calculator/builds.cy.ts",
    "cypress/e2e/calculator/rotations.cy.ts",
    "cypress/e2e/calculator/chooserModalsFlagged.cy.ts",
    "cypress/e2e/calculator/liveResultBar.cy.ts",
    "cypress/e2e/calculator/rotationFrameTiming.cy.ts",
  ],
};

/** The catch-all shard: every spec no other shard lists. */
export const REST_SHARD = "rest";

export const shardNames = (): string[] => [...Object.keys(SHARDS), REST_SHARD];

const sorted = (files: Iterable<string>) => [...new Set(files)].sort();

export function allSpecs(cwd = root): string[] {
  return sorted(fs.globSync(`${specsDir}/**/*.cy.ts`, { cwd }));
}

/** The specs a shard runs, relative to the repo root. */
export function shardSpecs(name: string, cwd = root): string[] {
  if (name === REST_SHARD) {
    const listed = new Set(Object.keys(SHARDS).flatMap((shard) => shardSpecs(shard, cwd)));
    return allSpecs(cwd).filter((spec) => !listed.has(spec));
  }
  const patterns = SHARDS[name];
  if (!patterns) throw new Error(`Unknown shard "${name}". Shards: ${shardNames().join(", ")}`);
  return sorted(patterns.flatMap((pattern) => fs.globSync(pattern, { cwd })));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const name = process.argv[2];
  if (!name) {
    console.error(`Usage: tsx scripts/e2eShards.ts <shard>\nShards: ${shardNames().join(", ")}`);
    process.exit(1);
  }
  const specs = shardSpecs(name);
  if (!specs.length) {
    console.error(`Shard "${name}" has no specs.`);
    process.exit(1);
  }
  console.log(`Shard "${name}": ${specs.length} specs`);
  const result = spawnSync("npx", ["cypress", "run", "--spec", specs.join(","), ...process.argv.slice(3)], {
    cwd: root,
    stdio: "inherit",
  });
  process.exit(result.status ?? 1);
}
