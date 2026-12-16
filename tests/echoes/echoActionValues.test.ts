import { describe, expect, it } from "vitest";
import { mainEchoesData } from "../../src/echoes/index";

// #801: every echo attack value reads as a formula of numbers, and never goes
// down from one echo rank to the next.
type Action = { key: string; talents?: Record<string, string> };
const parts = (formula: string) =>
  formula
    .split("+")
    .map((term) => term.trim().split("*")[0]!)
    .filter((term) => term !== "");

const actions = Object.values(mainEchoesData as Record<string, { key: string; actions?: Action[] }>).flatMap((echo) =>
  (echo.actions ?? []).filter((a) => a.talents).map((a) => ({ echo: echo.key, ...a })),
);

describe("echo attack values (#801)", () => {
  it("has attacks to check", () => {
    expect(actions.length).toBeGreaterThan(100);
  });

  it.each(actions.map((a) => [`${a.echo}.${a.key}`, a] as const))("%s: each rank's value is a clean formula", (_, action) => {
    for (const rank of ["1", "2", "3", "4", "5"]) {
      const value = action.talents![rank] ?? "";
      expect(value, `rank ${rank}`).toMatch(/^\d+(\.\d+)?%?(\*\d+)?( ?\+ ?\d+(\.\d+)?%?(\*\d+)?)*$/);
    }
  });

  it.each(actions.map((a) => [`${a.echo}.${a.key}`, a] as const))("%s: values never go down with rank", (_, action) => {
    const ranks = ["1", "2", "3", "4", "5"].map((rank) => parts(action.talents![rank]!).map(Number.parseFloat));
    for (let r = 1; r < 5; r++) {
      expect(ranks[r]!.length, `rank ${r + 1} terms`).toBe(ranks[0]!.length);
      ranks[r]!.forEach((value, i) => expect(value, `rank ${r + 1} term ${i + 1}`).toBeGreaterThanOrEqual(ranks[r - 1]![i]!));
    }
  });
});
