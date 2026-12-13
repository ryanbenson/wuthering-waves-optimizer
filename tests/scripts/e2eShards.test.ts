import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { REST_SHARD, SHARDS, allSpecs, shardNames, shardSpecs } from "../../scripts/e2eShards";

describe("Cypress shards", () => {
  const specs = allSpecs();

  it("runs every spec in exactly one shard", () => {
    const counts = new Map<string, number>();
    for (const name of shardNames()) for (const spec of shardSpecs(name)) counts.set(spec, (counts.get(spec) ?? 0) + 1);
    expect([...counts.keys()].sort()).toEqual(specs);
    expect([...counts.entries()].filter(([, n]) => n > 1)).toEqual([]);
  });

  it("names only specs that exist, and leaves no shard empty", () => {
    for (const [name, patterns] of Object.entries(SHARDS)) {
      for (const pattern of patterns.filter((p) => !p.includes("*"))) expect(specs, `${name}: ${pattern}`).toContain(pattern);
    }
    for (const name of shardNames()) expect(shardSpecs(name).length, name).toBeGreaterThan(0);
  });

  it("is what the E2E workflow runs, one job per shard", () => {
    const workflow = fs.readFileSync(".github/workflows/e2e.yml", "utf8");
    const matrix = workflow.match(/shard:\n((?:\s+- .+\n)+)/)![1];
    const jobs = [...matrix.matchAll(/- (\S+)/g)].map((m) => m[1]);
    expect(jobs).toEqual(shardNames());
    expect(jobs.at(-1)).toBe(REST_SHARD);
  });

  it("has an npm script per shard", () => {
    const scripts = JSON.parse(fs.readFileSync("package.json", "utf8")).scripts;
    for (const name of shardNames()) expect(scripts[`cypress:run:${name}`], name).toBe(`tsx scripts/e2eShards.ts ${name}`);
  });
});
