import { describe, expect, it } from "vitest";
import { addGlossaryPairs, buildGlossary, type GlossaryVotes } from "../../cli/lib/glossary";

describe("game glossary (#784)", () => {
  it("pairs the same field in two languages", () => {
    const votes: GlossaryVotes = new Map();
    addGlossaryPairs(votes, "ja", ["Glacio", "Pistols"], ["凝縮", "拳銃"]);
    addGlossaryPairs(votes, "de", ["Glacio", "Pistols"], ["Glacio", "Pistolen"]);
    expect(buildGlossary(votes)).toEqual({ Glacio: { de: "Glacio", ja: "凝縮" }, Pistols: { de: "Pistolen", ja: "拳銃" } });
  });

  it("skips lists that don't line up, and blanks", () => {
    const votes: GlossaryVotes = new Map();
    addGlossaryPairs(votes, "ja", ["HP", "ATK"], ["HP"]);
    addGlossaryPairs(votes, "ja", ["DEF", ""], ["防御力", "x"]);
    expect(buildGlossary(votes)).toEqual({ DEF: { ja: "防御力" } });
  });

  it("keeps the translation seen most", () => {
    const votes: GlossaryVotes = new Map();
    addGlossaryPairs(votes, "ja", ["Crit. Rate"], ["クリティカル"]);
    addGlossaryPairs(votes, "ja", ["Crit. Rate"], ["会心率"]);
    addGlossaryPairs(votes, "ja", ["Crit. Rate"], ["クリティカル"]);
    expect(buildGlossary(votes)["Crit. Rate"]).toEqual({ ja: "クリティカル" });
  });
});
