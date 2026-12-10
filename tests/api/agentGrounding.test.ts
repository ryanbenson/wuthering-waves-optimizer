// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkGrounding, extractQuotedNumbers, MAX_UNVERIFIED } from "../../api/_lib/agent/grounding";

const tool = (value: unknown) => JSON.stringify(value);

describe("extractQuotedNumbers (#770)", () => {
  it("picks out percents and figures of 1,000 or more, with their precision", () => {
    expect(extractQuotedNumbers("**+34.2%** better, a 6 % gain, 812,345 damage and 2104 ATK.")).toEqual([
      { text: "34.2%", value: 34.2, decimals: 1, percent: true },
      { text: "6 %", value: 6, decimals: 0, percent: true },
      { text: "812,345", value: 812345, decimals: 0, percent: false },
      { text: "2104", value: 2104, decimals: 0, percent: false },
    ]);
  });

  it("skips labels and counts", () => {
    const text = "Use it at R1 on S2, Lv 90. A 4-cost echo, the 2-piece set, 5 substats.\n1. First\n2. Second. Version 2.4 and v3.1.";
    expect(extractQuotedNumbers(text)).toEqual([]);
  });

  it("drops the sign from the text it reports", () => {
    expect(extractQuotedNumbers("a −1.5% loss and -2% more").map((q) => q.text)).toEqual(["1.5%", "2%"]);
  });
});

describe("checkGrounding (#770)", () => {
  const weapons = tool({ options: [{ key: "TheLastDance", damageChangePct: 34.23, statOnlyPct: 19.12 }] });

  it("accepts a tool number at the answer's precision", () => {
    expect(checkGrounding("The Last Dance is 34% better (34.2% with the passive, 19.1% without).", [weapons])).toEqual({
      checked: 3,
      unverified: [],
    });
  });

  it("flags #768's 0.3% and a rounded-the-wrong-way 35%", () => {
    expect(checkGrounding("Only 0.3% better, or maybe 35%.", [weapons]).unverified).toEqual(["0.3%", "35%"]);
  });

  it("ignores signs and thousands separators on either side", () => {
    expect(checkGrounding("A 2.1% loss, and 812,346 total.", [tool({ deltaPct: -2.1, damage: 812345.67 })]).unverified).toEqual([]);
  });

  it("counts numbers from the conversation", () => {
    const messages = ["Is 60% Crit Rate enough?", "Your swap gains 6.2%."];
    expect(checkGrounding("60% is fine. The 6.2% swap still helps.", messages).unverified).toEqual([]);
  });

  it("reports each unverified number once, at most ten", () => {
    const many = Array.from({ length: 15 }, (_, i) => `${i + 50}%`).join(", ");
    const result = checkGrounding(`${many}, 50%`, []);
    expect(result.checked).toBe(16);
    expect(result.unverified).toHaveLength(MAX_UNVERIFIED);
    expect(result.unverified[0]).toBe("50%");
  });

  it("has nothing to check in an answer without numbers", () => {
    expect(checkGrounding("Swap your Dreadmane first.", [])).toEqual({ checked: 0, unverified: [] });
  });
});
