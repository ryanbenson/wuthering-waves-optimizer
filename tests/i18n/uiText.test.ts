import { afterEach, describe, expect, it, vi } from "vitest";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { i18n, uiText } from "../../src/i18n/ui";
import { formatNumber } from "../../src/i18n/formatNumber";
import { MAIN_SECTIONS, pageLabel } from "../../src/components/navigation/navSections";

afterEach(async () => {
  await setContentLanguage("en");
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe("en"));
});

describe("app text (#784)", () => {
  it("is English by default", () => {
    expect(uiText("nav.calculator")).toBe("Calculator");
    expect(MAIN_SECTIONS[0]!.label).toBe("Calculator");
    expect(pageLabel("settings")).toBe("Settings");
    expect(pageLabel("not-a-page")).toBe("Wuthering Tools");
  });

  it("follows the game text's language once that language has loaded", async () => {
    await setContentLanguage("ja");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("ja"));
    expect(uiText("nav.calculator")).not.toBe("Calculator");
    expect(MAIN_SECTIONS[0]!.label).toBe(uiText("nav.calculator"));
    expect(document.documentElement.lang).toBe("ja");
  });

  it("goes back to English when the language does", async () => {
    await setContentLanguage("de");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("de"));
    await setContentLanguage("en");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("en"));
    expect(uiText("nav.settings")).toBe("Settings");
  });

  it("shows English for a message a language doesn't have, never the key", async () => {
    i18n.global.mergeLocaleMessage("en", { test: { onlyEnglish: "Only in English" } });
    await setContentLanguage("fr");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("fr"));
    expect(uiText("test.onlyEnglish")).toBe("Only in English");
  });

  it("fills in values and plurals", () => {
    expect(uiText("banner.viewFullSize", { name: "Inventory" })).toBe("View full size: Inventory");
    expect(i18n.global.t("settings.toast.importedEchoes", { count: 1 }, 1)).toBe("Imported 1 echo.");
    expect(i18n.global.t("settings.toast.importedEchoes", { count: 3 }, 3)).toBe("Imported 3 echoes.");
  });
});

describe("formatNumber (#784)", () => {
  it("uses the language's style, on screen only", () => {
    expect(formatNumber(1234.5, {}, "en")).toBe("1,234.5");
    expect(formatNumber(1234.5, {}, "de")).toBe("1.234,5");
    expect(formatNumber(1234.5, { maximumFractionDigits: 0 }, "ja")).toBe("1,235");
  });

  it("follows the language showing", async () => {
    expect(formatNumber(1234.5)).toBe("1,234.5");
    await setContentLanguage("fr");
    expect(formatNumber(1234.5)).toMatch(/^1\s234,5$/u);
  });
});
