import { afterEach, describe, expect, it, vi } from "vitest";
import { resonanceChains } from "../../src/characters/Jiyan/resonanceChains";
import { basicAttacks } from "../../src/characters/Aemeath/basicAttacks";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { i18n, loadUiText } from "../../src/i18n/ui";
import { kitAttack, kitBuff, kitChain, kitSkill, kitText, loadKitText } from "../../src/i18n/kitText";

const chain = {
  key: "SequenceNode1BeautyBlazesBrightestBeforeItFades",
  name: "Sequence Node 1: Beauty Blazes Brightest Before It Fades",
  details: "<span>English details</span>",
};

afterEach(async () => {
  await setContentLanguage("en");
});

describe("kit text (#783 PR 2)", () => {
  it("is English while English is showing, and loads nothing", () => {
    expect(kitText("Carlotta")).toBeNull();
    expect(kitChain("Carlotta", chain)).toEqual({ name: chain.name, details: chain.details, untranslated: false });
  });

  it("shows English while a character's file loads, then that language", async () => {
    await setContentLanguage("ja");
    expect(kitText("Carlotta")).toBeNull();
    await vi.waitFor(() => expect(kitText("Carlotta")).not.toBeNull());

    expect(kitSkill("Carlotta", "skillAttacks", { name: "Resonance Skill: Art of Violence", description: "<div>en</div>" })).toEqual({
      name: "共鳴スキル: バイオレンス・ロマン",
      description: expect.stringContaining("<div>"),
    });
  });

  it("shows the \"Sequence Node N:\" prefix in the same language as the node's own name (#784)", async () => {
    await setContentLanguage("ja");
    await loadKitText("ja", "Carlotta");
    await loadUiText("ja");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("ja"));
    const shown = kitChain("Carlotta", chain);
    expect(shown.name).toMatch(/^共鳴チェーン 1： \S/);
    expect(shown.name).not.toContain("Beauty Blazes");
    expect(shown.details).not.toBe(chain.details);
  });

  it("translates inherent skills and leaves hand-written buffs English", async () => {
    await setContentLanguage("de");
    await loadKitText("de", "Carlotta");
    const inherent = kitBuff("Carlotta", { key: "InherentSkillFlawlessPurity", name: "Inherent Skill: Flawless Purity", details: "en" });
    expect(inherent.name).not.toBe("Inherent Skill: Flawless Purity");
    expect(inherent.untranslated).toBe(false);
    expect(kitBuff("Carlotta", { key: "Deconstruction", name: "Deconstruction", details: "en" })).toEqual({
      name: "Deconstruction",
      details: "en",
      untranslated: true,
    });
  });

  it("flags English fallbacks only once the file has loaded, and never stat bonuses", async () => {
    const deconstruction = { key: "Deconstruction", name: "Deconstruction", details: "en" };
    expect(kitBuff("Carlotta", deconstruction).untranslated).toBe(false); // English showing
    await setContentLanguage("es");
    expect(kitBuff("Carlotta", deconstruction).untranslated).toBe(false); // still loading
    await loadKitText("es", "Carlotta");
    expect(kitBuff("Carlotta", deconstruction).untranslated).toBe(true);
    expect(kitBuff("Carlotta", { key: "StatBonusATK1", name: "Stat Bonus: ATK+", details: "en" }).untranslated).toBe(false);
    expect(kitChain("Carlotta", { ...chain, key: "SequenceNode9NotInFile" }).untranslated).toBe(true);
    expect(kitChain("Carlotta", chain).untranslated).toBe(false);
  });

  it("falls back to English for a character or key with no file entry", async () => {
    await setContentLanguage("fr");
    await loadKitText("fr", "NotACharacter");
    expect(kitText("NotACharacter")).toBeNull();
    expect(kitSkill("NotACharacter", "skillAttacks", { name: "Skill", description: "d" })).toEqual({ name: "Skill", description: "d" });
    await loadKitText("fr", "Carlotta");
    expect(kitSkill("Carlotta", "utilityAttacks", { name: "Utility", description: "u" })).toEqual({ name: "Utility", description: "u" });
    expect(kitChain(null, chain)).toEqual({ name: chain.name, details: chain.details, untranslated: false });
  });

  it("follows the language: switching back shows English again", async () => {
    await setContentLanguage("ko");
    await loadKitText("ko", "Carlotta");
    expect(kitChain("Carlotta", chain).name).not.toBe(chain.name);
    await setContentLanguage("en");
    expect(kitChain("Carlotta", chain).name).toBe(chain.name);
  });

  it("names a character's attacks by key, and leaves anything else English (PR 2b)", async () => {
    expect(kitAttack("Carlotta", "ChromaticSplendorDMG", "Chromatic Splendor DMG")).toBe("Chromatic Splendor DMG");
    await setContentLanguage("ja");
    await loadKitText("ja", "Carlotta");
    expect(kitAttack("Carlotta", "ChromaticSplendorDMG", "Chromatic Splendor DMG")).toBe("燦然たる意志ダメージ");
    // An echo attack, a missing key, or no character: English.
    expect(kitAttack("Carlotta", "NightmareHeckerAttack", "Heckler")).toBe("Heckler");
    expect(kitAttack("Carlotta", undefined, "Chromatic Splendor DMG")).toBe("Chromatic Splendor DMG");
    expect(kitAttack(null, "ChromaticSplendorDMG", "Chromatic Splendor DMG")).toBe("Chromatic Splendor DMG");
  });

  it("shows a hand-written name while the description is still English (#858)", async () => {
    await setContentLanguage("zh-Hans");
    await loadUiText("zh-Hans");
    await loadKitText("zh-Hans", "Carlotta");
    await loadKitText("zh-Hans", "Jiyan");
    const buff = { key: "Deconstruction", name: "Deconstruction", details: "English details" };
    expect(kitBuff("Carlotta", buff)).toEqual({ name: "解离", details: "English details", untranslated: true });
    // The "Sequence Node N:" prefix is the app's, so the override holds only the node's name.
    const node = resonanceChains.find((entry) => entry.key === "SequenceNode5ResolutionOutro")!;
    expect(kitChain("Jiyan", node)).toMatchObject({ name: "共鸣链 5： 明断", untranslated: true });
  });

  it("names Aemeath's S5 shield, with its hand-written Simplified Chinese name (#860)", async () => {
    const shield = basicAttacks.attacks.find((attack) => attack.key === "SequenceNode5VoyagetotheAstralShore")!;
    expect(shield.label).toBe("S5 Digital Ghost Shield");
    await setContentLanguage("zh-Hans");
    await loadKitText("zh-Hans", "Aemeath");
    expect(kitAttack("Aemeath", shield.key, shield.label)).toBe("共鸣链5：二维电子幽灵 护盾");
    await setContentLanguage("ja");
    await loadKitText("ja", "Aemeath");
    expect(kitAttack("Aemeath", shield.key, shield.label)).toBe("S5 Digital Ghost Shield");
  });
});
