import { afterEach, describe, expect, it, vi } from "vitest";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { i18n, uiText } from "../../src/i18n/ui";
import { formatInt, formatNumber, formatPercent, formatPlain, SCREEN_STAT_FORMAT } from "../../src/i18n/formatNumber";
import { formatLiveStatValue, formatSplitRow, statShare } from "../../src/calculator/statSplit";
import { displayInt, displayPercentage } from "../../src/utils/numbers";
import { signedImpact, signedInt } from "../../src/utils/signedDelta";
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

describe("stat and damage numbers (#784)", () => {
  const VALUES = [0, 0.04, 0.05, 1.75, 1.85, 12.349, 12.35, 99.95, 999.999, 1234.5678, 1234567.89, -3.25, -1234.5];

  it("read exactly as before in English", () => {
    for (const value of VALUES) {
      expect(formatInt(value), `${value}`).toBe(displayInt(value));
      for (const decimals of [1, 2, 10]) {
        expect(formatPercent(value, decimals), `${value} at ${decimals}`).toBe(displayPercentage(value, decimals));
      }
      expect(formatPlain(value)).toBe(String(value));
      for (const key of ["totalAtk", "totalCritRate", "tuneBreakBoost", "elementDmgBonus"]) {
        expect(formatLiveStatValue(key, value, SCREEN_STAT_FORMAT)).toBe(formatLiveStatValue(key, value));
        expect(statShare(key, value / 2, value, SCREEN_STAT_FORMAT)).toEqual(statShare(key, value / 2, value));
      }
    }
    expect(formatPlain(undefined)).toBe("");
  });

  it("show the same digits in the language's style, and stay English in the calculator", async () => {
    await setContentLanguage("de");
    expect(formatInt(1234567.89)).toBe("1.234.567");
    expect(formatPercent(1234.56)).toBe("1.234,6%");
    expect(formatPlain(1234.5678)).toBe("1234,5678");
    expect(statShare("totalAtk", 2000, 3500, SCREEN_STAT_FORMAT)).toMatchObject({ buildText: "2.000", buffsText: "+1.500" });
    expect(formatSplitRow("totalAtk", { source: "echoes", label: "Echoes", amount: 68, flat: 1200 }, SCREEN_STAT_FORMAT)).toBe(
      "+68,0% · +1.200",
    );
    expect(signedInt(-1234, { minus: "−", format: formatNumber }).text).toBe("−1.234");
    expect(signedImpact(1234, 0.021, { format: formatNumber }).text).toBe("+1.234 · +2,1%");
    // Without the screen's format (the build assistant, the calculator) nothing follows the language.
    expect(statShare("totalAtk", 2000, 3500)).toMatchObject({ buildText: "2,000", buffsText: "+1,500" });
    expect(signedInt(1234).text).toBe("+1,234");
  });
});
