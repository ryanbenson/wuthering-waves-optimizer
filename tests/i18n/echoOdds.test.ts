import { afterEach, describe, expect, it, vi } from "vitest";
import { i18n } from "../../src/i18n/ui";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import {
  chanceText,
  resourceAmountText,
  rollGainText,
  rollSizeText,
  substatRollText,
  topRollChanceText,
  tuningGoalPresetText,
  tuningVerdictText,
} from "../../src/i18n/ui/echoOdds";
import { listText } from "../../src/i18n/ui/labels";
import { messageParts } from "../../src/i18n/ui/messageParts";
import { formatResourceAmount } from "../../src/echoes/levelingCost";
import { formatRollGain, formatRollSize, formatTopRollChance } from "../../src/echoes/substatRollValue";
import { formatSubstatRoll, formatTuningChance } from "../../src/echoes/tuningOdds";

afterEach(async () => {
  await setContentLanguage("en");
});

async function showLanguage(lang: "de" | "ja") {
  await setContentLanguage(lang);
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe(lang));
}

describe("the English echo formatters (#784)", () => {
  // The build assistant reads these, so English stays exactly as it was.
  it("write the same text as before", () => {
    expect([0, 0.00005, 0.0036, 0.052, 0.05, 0.128, 0.9999].map((c) => formatTuningChance(c))).toEqual([
      "0%",
      "<0.01%",
      "0.36%",
      "5.2%",
      "5.0%",
      "12.8%",
      "100%",
    ]);
    expect(formatSubstatRoll("CritRate", 8.1)).toBe("8.1%");
    expect(formatSubstatRoll("ATK_FLAT", 40)).toBe("40");
    expect([1234, -56, 123_456, 2_345_678].map((d) => formatRollGain(d))).toEqual([
      "+1,234",
      "−56",
      "+123K",
      "+2.35M",
    ]);
    expect(formatRollSize("CritRate", 7.53)).toBe("7.5%");
    expect(formatRollSize("HP_FLAT", 443.6)).toBe("444");
    expect(formatTopRollChance(0.03)).toBe("3 in 100");
    expect(formatTopRollChance(0.004)).toBe("1 in 250");
    expect(formatTopRollChance(0)).toBe("");
    expect(formatResourceAmount(1600)).toBe("1,600");
    expect(formatResourceAmount(15_500)).toBe("15.5K");
  });
});

describe("echo odds on screen (#784)", () => {
  it("match the English formatters in English", () => {
    expect(chanceText(0.128)).toBe("12.8%");
    expect(substatRollText("CritRate", 8.1)).toBe("8.1%");
    expect(rollGainText(1234)).toBe("+1,234");
    expect(rollSizeText("CritRate", 7.53)).toBe("7.5%");
    expect(topRollChanceText(0.03)).toBe("3 in 100");
    expect(resourceAmountText(1600)).toBe("1,600");
    expect(tuningVerdictText("worth-a-shot")).toBe("Worth a shot");
    expect(tuningGoalPresetText("double-crit", "Double crit")).toBe("Double crit");
    expect(listText(["A", "B"])).toBe("A, B");
  });

  it("write numbers and words in the language showing", async () => {
    await showLanguage("de");
    expect(chanceText(0.128)).toBe("12,8%");
    expect(chanceText(0.00005)).toBe("<0,01%");
    expect(substatRollText("CritRate", 8.1)).toBe("8,1%");
    expect(rollGainText(1234)).toBe("+1.234");
    expect(rollSizeText("CritRate", 7.53)).toBe("7,5%");
    expect(topRollChanceText(0.004)).toBe("1 von 250");
    expect(resourceAmountText(1600)).toBe("1.600");
    expect(tuningVerdictText("very-rare")).toBe("Sehr selten");

    await showLanguage("ja");
    expect(topRollChanceText(0.03)).toBe("100回に3回");
    expect(tuningGoalPresetText("double-crit", "Double crit")).toBe("会心ダブル");
    // A preset the app doesn't know (a character's own) keeps its label.
    expect(tuningGoalPresetText("character-top", "Jinhsi's top substats")).toBe("Jinhsi's top substats");
    expect(listText(["A", "B"])).toBe("A、B");
  });
});

describe("messageParts", () => {
  it("splits a message around its styled parts, in the message's own order", () => {
    const render = (values: Record<string, string>) => `${values.b} before ${values.a}, ${values.n}`;
    expect(messageParts(render, ["a", "b"], { n: 3 })).toEqual([
      { slot: "b" },
      { text: " before " },
      { slot: "a" },
      { text: ", 3" },
    ]);
  });

  it("finds the button in a real message", async () => {
    await showLanguage("ja");
    const parts = messageParts((values) => i18n.global.t("echoes.ratingHelp.weights", values), ["button"]);
    expect(parts.filter((part) => part.slot)).toEqual([{ slot: "button" }]);
    expect(parts.map((part) => part.text ?? "").join("")).not.toContain("{button}");
  });
});
