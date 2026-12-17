import { describe, expect, it } from "vitest";
import { checkEchoValues, echoIdsByKey } from "../../cli/lib/echoValues";
import { applyEchoValueFixes } from "../../cli/commands/checkEchoValues";
import type { ApiEchoListItem } from "../../cli/lib/api";

const LEVELS = [
  ["106.40%", "45.60%", "32.00%+40", "15"],
  ["127.68%", "54.72%", "35.00%+44", "15"],
  ["148.96%", "63.84%", "38.00%+48", "15"],
  ["170.24%", "72.96%", "41.00%+52", "15"],
  ["191.52%", "82.08%", "44.00%+56", "15"],
];
const talents = (...values: string[]) => Object.fromEntries(values.map((v, i) => [String(i + 1), v]));

describe("checkEchoValues (#801)", () => {
  it("passes values that match the game at every rank", () => {
    expect(checkEchoValues([{ key: "A", talents: talents("106.40%", "127.68%", "148.96%", "170.24%", "191.52%") }], LEVELS)).toEqual([
      { key: "A", status: "ok" },
    ]);
  });

  it("fixes a rank 1 copied from rank 2, and malformed values, from the game's ranks", () => {
    const [check] = checkEchoValues([{ key: "A", talents: talents("127.68%", "127.68%", "/148.96%", "170.24%%", "191.52%") }], LEVELS);
    expect(check).toEqual({
      key: "A",
      status: "fix",
      ranks: ["1", "3", "4"],
      talents: talents("106.40%", "127.68%", "148.96%", "170.24%", "191.52%"),
    });
  });

  it("checks each part of a formula, keeping hit counts and flat parts", () => {
    const [check] = checkEchoValues([{ key: "A", talents: talents("1% + 1%*3", "127.68% + 54.72%*3", "148.96% + 63.84%*3", "170.24% + 72.96%*3", "191.52% + 82.08%*3") }], LEVELS);
    expect(check).toMatchObject({ status: "fix", ranks: ["1"], talents: { "1": "106.40% + 45.60%*3" } });
    const [flat] = checkEchoValues([{ key: "B", talents: talents("32.00%+40", "35.00%+44", "38.00%+48", "41.00%+52", "44.00%+56") }], LEVELS);
    expect(flat).toEqual({ key: "B", status: "ok" });
  });

  it("reports a rank 5 value the game doesn't have, and never changes it", () => {
    const [check] = checkEchoValues([{ key: "A", talents: talents("1%", "2%", "3%", "4%", "190.00%") }], LEVELS);
    expect(check).toMatchObject({ status: "unconfirmed", reason: expect.stringContaining("190.00%") });
  });

  it("accepts a value the same at every rank when the game's text states it", () => {
    const shield = { key: "S", talents: talents("30%", "30%", "30%", "30%", "30%") };
    expect(checkEchoValues([shield], LEVELS, "gain a Shield equal to 30% Max HP")).toEqual([{ key: "S", status: "ok" }]);
    expect(checkEchoValues([shield], LEVELS, "no such value")[0]!.status).toBe("unconfirmed");
  });

  it("reports echoes without values per rank", () => {
    expect(checkEchoValues([{ key: "A", talents: talents("1%", "1%", "1%", "1%", "1%") }], [])[0]!.status).toBe("unconfirmed");
  });
});

describe("echoIdsByKey (#801)", () => {
  it("prefers a real echo's id over a variant entry that reuses its name", () => {
    const list = [
      { Id: 6020002, Name: "Glacio Prism" },
      { Id: 390077013, Name: "Glacio Prism" },
      { Id: 6000085, Name: "Hecate" },
    ] as ApiEchoListItem[];
    const ids = echoIdsByKey(list, (name) => name.replace(/\s/g, ""));
    expect(ids.get("glacioprism")).toBe(390077013);
    expect(ids.get("hecate")).toBe(6000085);
  });
});

describe("applyEchoValueFixes (#801)", () => {
  const file = `export const mainEchoesData = {
  First: {
    key: "First",
    actions: [
      {
        key: "Slash",
        talents: {
          "1": "1%",
          "2": "2%",
        },
      },
      {
        key: "Slash",
        talents: {
          "1": "10%",
          "2": "20%",
        },
      },
    ],
  },
  Second: {
    key: "Second",
    actions: [
      {
        key: "Slash",
        talents: {
          "1": "1%",
          "2": "2%",
        },
      },
    ],
  },
};
`;
  it("edits the right echo, and the nth attack for the nth check with a repeated key", () => {
    const result = applyEchoValueFixes(
      file,
      new Map([
        [
          "First",
          [
            { key: "Slash", status: "ok" as const },
            { key: "Slash", status: "fix" as const, ranks: ["1"], talents: { "1": "15%", "2": "20%" } },
          ],
        ],
      ]),
    );
    expect(result.applied).toEqual(["First.Slash (rank 1)"]);
    expect(result.content).toContain('"1": "15%",\n          "2": "20%"');
    expect(result.content.match(/"1": "1%"/g)).toHaveLength(2);
  });
});
