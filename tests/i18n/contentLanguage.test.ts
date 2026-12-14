import { afterEach, describe, expect, it } from "vitest";
import {
  CONTENT_LANGUAGES,
  contentLanguage,
  contentName,
  isContentLanguage,
  matchesContentName,
  setContentLanguage,
} from "../../src/i18n/contentLanguage";
import { guessContentLanguage } from "../../src/i18n/browserLanguage";
import { characterDisplayName, characterMatches } from "../../src/i18n/displayNames";

afterEach(async () => {
  await setContentLanguage("en");
});

describe("content language (#783)", () => {
  it("shows English until another language is chosen", () => {
    expect(contentLanguage()).toBe("en");
    expect(contentName("characters", "Carlotta", "Carlotta")).toBe("Carlotta");
  });

  it("loads the chosen language's names, and English comes back on switching back", async () => {
    await setContentLanguage("ja");
    expect(contentLanguage()).toBe("ja");
    expect(contentName("characters", "Carlotta", "Carlotta")).toBe("カルロッタ");
    expect(characterDisplayName("Carlotta")).toBe("カルロッタ");
    await setContentLanguage("en");
    expect(characterDisplayName("Carlotta")).toBe("Carlotta");
  });

  it("falls back to the English name, never a key or a blank", async () => {
    await setContentLanguage("de");
    expect(contentName("characters", "NotACharacter", "Some Name")).toBe("Some Name");
    expect(contentName("weapons", "NotAWeapon", "Some Weapon")).toBe("Some Weapon");
  });

  it("keeps the last choice when an earlier one finishes loading later", async () => {
    const first = setContentLanguage("ja");
    const second = setContentLanguage("ko");
    await Promise.all([first, second]);
    expect(contentLanguage()).toBe("ko");
  });

  it("searches the shown name and the English one", async () => {
    await setContentLanguage("ja");
    const carlotta = { key: "Carlotta", name: "Carlotta" };
    expect(characterMatches(carlotta, "カルロ")).toBe(true);
    expect(characterMatches(carlotta, "carl")).toBe(true);
    expect(characterMatches(carlotta, "zhezhi")).toBe(false);
    expect(matchesContentName("characters", "Carlotta", "Carlotta", "  ")).toBe(true);
  });

  it("knows its language codes", () => {
    expect(CONTENT_LANGUAGES.map((l) => l.code)).toEqual(["en", "zh-Hans", "zh-Hant", "ja", "ko", "de", "fr", "es"]);
    expect(isContentLanguage("ja")).toBe(true);
    expect(isContentLanguage("pt")).toBe(false);
    expect(isContentLanguage(undefined)).toBe(false);
  });
});

describe("guessContentLanguage", () => {
  it.each([
    [["ja-JP"], "ja"],
    [["zh-TW"], "zh-Hant"],
    [["zh-Hant-HK"], "zh-Hant"],
    [["zh-CN"], "zh-Hans"],
    [["zh"], "zh-Hans"],
    [["ko-KR", "en"], "ko"],
    [["pt-BR", "de"], "de"],
    [["pt-BR"], "en"],
    [["en-US", "ja"], "en"],
    [[], "en"],
  ])("%j → %s", (languages, expected) => {
    expect(guessContentLanguage(languages)).toBe(expected);
  });

  it("is English without a browser list", () => {
    expect(guessContentLanguage(undefined)).toBe("en");
  });
});
