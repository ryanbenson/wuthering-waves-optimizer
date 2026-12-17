// @vitest-environment node
import { describe, expect, it } from "vitest";
import { kitText, passiveNeeds } from "../../api/_lib/agent/tools/weaponNeeds";

const GLINT =
  "Increases ATK by 12%. After applying Tune Strain - Shifting, gain 11.2% Aero DMG Bonus, stacking up to 5 times. Aero DMG ignores 10% of the target's DEF.";
const DEFIERS_THORN =
  "Max HP is increased by 12%. 15s after casting Intro Skill or Basic Attacks, ignores 8% of the target's DEF. If the target has at least 1 stack of Aero Erosion, the target's DMG taken is Amplified by 20%.";
const CARTETHYIA_KIT = kitText({ groups: [{ description: "Inflicts 1 stack of Aero Erosion on the target hit." }] });
const TUNE_KIT = kitText({ groups: [{ description: "Applies Tune Strain - Shifting to enemies hit." }] });

describe("passiveNeeds (#773)", () => {
  it("names a Tune Strain the kit doesn't mention", () => {
    expect(passiveNeeds(GLINT, CARTETHYIA_KIT)).toEqual([{ mechanic: "Tune Strain - Shifting", kitMentions: false }]);
    expect(passiveNeeds(GLINT, TUNE_KIT)).toEqual([{ mechanic: "Tune Strain - Shifting", kitMentions: true }]);
  });

  it("finds negative statuses, by name and in general", () => {
    expect(passiveNeeds(DEFIERS_THORN, CARTETHYIA_KIT)).toEqual([{ mechanic: "Aero Erosion", kitMentions: true }]);
    expect(passiveNeeds("After inflicting a Negative Status, ATK +10%.", CARTETHYIA_KIT)).toEqual([
      { mechanic: "Negative Statuses", kitMentions: true },
    ]);
    expect(passiveNeeds("After inflicting a Negative Status, ATK +10%.", TUNE_KIT)[0].kitMentions).toBe(false);
  });

  it("finds healing and shields", () => {
    expect(passiveNeeds("When the wielder heals a team member, ATK +10%.", "").map((n) => n.mechanic)).toEqual(["Healing"]);
    expect(passiveNeeds("While shielded, DMG +10%.", kitText({ text: "Grants a Shield." }))).toEqual([{ mechanic: "Shields", kitMentions: true }]);
  });

  it("needs nothing for actions every character has", () => {
    expect(passiveNeeds("Casting Resonance Liberation or Echo Skill increases Heavy Attack DMG by 20%. Outro Skill ATK +10%.", "")).toEqual([]);
    expect(passiveNeeds("", CARTETHYIA_KIT)).toEqual([]);
  });
});
