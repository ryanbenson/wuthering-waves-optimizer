import { afterEach, describe, expect, it, vi } from "vitest";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import {
  echoSkillText,
  loadPassiveText,
  mainEchoBuffText,
  setPassiveText,
  weaponInfoText,
  weaponPassiveText,
} from "../../src/i18n/passiveText";
import { getEchoData } from "../../src/echoes/index";

const ENERGY = 'Increases Energy Regen by <span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>.';

afterEach(async () => {
  await setContentLanguage("en");
});

describe("weapon and set text (#783 PR 3c)", () => {
  it("is English while English is showing, with no note", () => {
    expect(weaponPassiveText("StaticMist", "StaticMistEnergyRegen", ENERGY)).toEqual({ details: ENERGY, untranslated: false });
    expect(weaponInfoText("StaticMist", { passiveName: "Stormy Resolution" }).passiveName).toBe("Stormy Resolution");
  });

  it("shows English while the file loads, then the chosen language", async () => {
    await setContentLanguage("ja");
    expect(weaponPassiveText("StaticMist", "StaticMistEnergyRegen", ENERGY).details).toBe(ENERGY);
    await vi.waitFor(() => expect(weaponPassiveText("StaticMist", "StaticMistEnergyRegen", ENERGY).details).toContain("共鳴効率"));
    expect(weaponPassiveText("StaticMist", "StaticMistEnergyRegen", ENERGY).details).toContain('<span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>');
    expect(weaponInfoText("StaticMist", { passiveName: "Stormy Resolution", description: "Grip" })).toEqual({
      passiveName: "侵食",
      description: expect.not.stringContaining("Grip"),
    });
  });

  it("falls back to English with a note for a toggle the file lacks", async () => {
    await setContentLanguage("ja");
    await loadPassiveText("weapons", "ja");
    expect(weaponPassiveText("StaticMist", "NotAToggle", "English")).toEqual({ details: "English", untranslated: true });
    expect(weaponPassiveText(null, "StaticMistEnergyRegen", "English")).toEqual({ details: "English", untranslated: true });
  });

  it("translates set effect toggles by passive key", async () => {
    await setContentLanguage("ja");
    await loadPassiveText("sets", "ja");
    const shown = setPassiveText("FreezingFrost2SetGlacio", "Glacio DMG increased by 10%");
    expect(shown.untranslated).toBe(false);
    expect(shown.details).toContain("10%");
    expect(shown.details).not.toContain("Glacio");
  });

  it("translates echo skill text, and main echo buffs that show it (PR 3d)", async () => {
    const english = getEchoData("SentryConstruct").details;
    expect(echoSkillText("SentryConstruct", english)).toEqual({ details: english, untranslated: false });
    await setContentLanguage("ja");
    await loadPassiveText("echoes", "ja");
    expect(echoSkillText("SentryConstruct", english).details).toContain("凝縮ダメージ");
    expect(mainEchoBuffText("SentryConstruct", "SentryConstruct", english, english).details).toContain("凝縮ダメージ");
    // A buff with text of its own, and nothing in the file: English with the note.
    expect(mainEchoBuffText("SentryConstruct", "Other", "Own text", english)).toEqual({ details: "Own text", untranslated: true });
  });
});
