import { afterEach, describe, expect, it } from "vitest";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { loadKitText } from "../../src/i18n/kitText";
import { loadPassiveText } from "../../src/i18n/passiveText";
import { teamBuffText, teamBuffWeaponKey } from "../../src/i18n/teamBuffText";
import { allEchoBuffs, allWeaponTeamBuffs, buffsByCharacter } from "../../src/buffs/index";

type Buff = { key: string; name: string; details: string; imageUrl?: string };
const silversnow = (buffsByCharacter as Record<string, Buff[]>).Sanhua!.find((b) => b.key === "Silversnow")!;
const staticMist = (allWeaponTeamBuffs as Buff[]).find((b) => b.key === "StaticMistATK")!;
const moonlit = (allEchoBuffs as Buff[]).find((b) => b.key === "MoonlitClouds")!;
const unison = (allEchoBuffs as Buff[]).find((b) => b.key === "FlowerofTingedYearningUnison")!;

afterEach(async () => {
  await setContentLanguage("en");
});

describe("team buff text (#783 PR 3e)", () => {
  it("is English while English is showing, with no note", () => {
    expect(teamBuffText({ kind: "character", characterKey: "Sanhua" }, silversnow)).toEqual({
      name: silversnow.name,
      details: silversnow.details,
      untranslated: false,
    });
  });

  it("shows a teammate's buff in the chosen language, after the app's prefix", async () => {
    await setContentLanguage("ja");
    await loadKitText("ja", "Sanhua");
    const shown = teamBuffText({ kind: "character", characterKey: "Sanhua" }, silversnow);
    expect(shown.name).toMatch(/^Outro: /);
    expect(shown.name).not.toBe(silversnow.name);
    expect(shown.details).toContain("38%");
    expect(shown.untranslated).toBe(false);
    expect(teamBuffText({ kind: "character", characterKey: "Sanhua" }, { key: "NotABuff", name: "X", details: "en" })).toEqual({
      name: "X",
      details: "en",
      untranslated: true,
    });
  });

  it("finds a weapon's buff by the weapon in its picture, and names it after the weapon", async () => {
    expect(teamBuffWeaponKey(staticMist.imageUrl)).toBe("StaticMist");
    expect(teamBuffWeaponKey("https://x/images/weapons/BloodpactsPledge.webp")).toBe("BloodpactsPledge");
    await setContentLanguage("ja");
    await loadPassiveText("weapons", "ja");
    const shown = teamBuffText({ kind: "weapon", weaponKey: "StaticMist" }, staticMist);
    expect(shown.details).toContain("10%/12.5%/15%/17.5%/20%");
    expect(shown.details).not.toBe(staticMist.details);
    expect(shown.name).not.toBe(staticMist.name);
  });

  it("finds a set's buff in the sets file, keeping the app's suffix", async () => {
    await setContentLanguage("ja");
    await Promise.all([loadPassiveText("echoes", "ja"), loadPassiveText("sets", "ja")]);
    const shown = teamBuffText({ kind: "echo" }, moonlit);
    expect(shown.untranslated).toBe(false);
    expect(shown.details).not.toBe(moonlit.details);
    expect(shown.name).not.toBe(moonlit.name);
    const unisonShown = teamBuffText({ kind: "echo" }, unison);
    expect(unisonShown.name).toMatch(/ \(Unison\)$/);
    expect(unisonShown.name).not.toBe(unison.name);
  });
});
