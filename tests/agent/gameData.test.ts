import { describe, expect, it } from "vitest";
import { buildAgentGameData, htmlToText, sequenceNodeNumber } from "../../src/agent/gameData";
import { characterPickerRoster } from "../../src/characters/characters";

const released = new Set([...characterPickerRoster.five, ...characterPickerRoster.four].map((c) => c.key));

describe("buildAgentGameData (ADR 0065)", () => {
  it("holds exactly the released roster, and teams only name released characters", async () => {
    const data = await buildAgentGameData();
    expect(new Set(Object.keys(data.characters))).toEqual(released);
    for (const character of Object.values(data.characters)) {
      for (const team of character.teams) {
        for (const member of team.members) expect(released.has(member), `${character.key} team names ${member}`).toBe(true);
      }
    }
  }, 30_000);

  it("is deterministic and plain text", async () => {
    const [a, b] = [await buildAgentGameData(), await buildAgentGameData()];
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(a)).not.toMatch(/<span|<div|<br/);
    const carlotta = a.characters.Carlotta;
    expect(carlotta).toMatchObject({ element: "Glacio", weaponType: "Pistols", signatureWeapon: "TheLastDance" });
    expect(carlotta.kit.chains.map((c) => c.node)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(a.weapons.TheLastDance).toMatchObject({ type: "Pistols", rarity: 5, mainStat: "Crit DMG", passiveName: "Silent Eulogy" });
    expect(a.echoSets.FrostyResolve.bonuses.map((b) => b.pieces)).toEqual([2, 5]);
  }, 30_000);
});

describe("game data helpers", () => {
  it("turns game HTML into plain text and caps its length", () => {
    expect(htmlToText('<span class="x">Deal <b>Glacio</b> DMG.<br>Then&nbsp;more &amp; more.</span>')).toBe("Deal Glacio DMG.\nThen more & more.");
    expect(htmlToText("a".repeat(50), 10)).toBe("aaaaaaaaa…");
    expect(htmlToText(undefined)).toBe("");
  });

  it("reads sequence node numbers", () => {
    expect(sequenceNodeNumber("Sequence Node 4: Something")).toBe(4);
    expect(sequenceNodeNumber("Inherent Skill")).toBeNull();
  });
});
