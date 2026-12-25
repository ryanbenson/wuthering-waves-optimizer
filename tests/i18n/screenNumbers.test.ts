import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { mount } from "@vue/test-utils";
import BuildCardEcho from "../../src/components/buildCard/BuildCardEcho.vue";
import BuildCardScore from "../../src/components/buildCard/BuildCardScore.vue";
import BuildCardWeapon from "../../src/components/buildCard/BuildCardWeapon.vue";
import { buildCardStatRows } from "../../src/buildCard/statRows";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { formatDamage, formatExact, formatFormula } from "../../src/i18n/formatNumber";
import { calcDamage, calcFixedDamage, calcHeal, calcMidnightVeilDMG } from "../../src/calculator/calculator";
import { compactNumber } from "../../src/utils/rotationChart";

// Build cards and chart labels follow the chosen language's number style (#825).

const score = { grade: "A", percent: 76, color: "blue", provisional: false } as any;
const weapon = { name: "W", image: "", rarity: 5, refinement: 1, level: "90", attack: 1587.5, modifierLabel: "Crit", modifierImage: "", modifierValue: 0.243 } as any;
const echo = {
  rank: 5, type: "4", echo: "AeroDrake", echoId: "1", echoSet: "MoltenRift", stat: "CritRate",
  echoSubStatsType1: "CritRate", echoSubStatsValue1: 7.5, echoSubStatsType2: "CritDMG", echoSubStatsValue2: 16.2,
  echoSubStatsType3: "ATK_FLAT", echoSubStatsValue3: 50,
};
const cardText = () => {
  const rows = Object.fromEntries(
    buildCardStatRows({ totalHp: 12450.9, critRate: 75.4, energyRegen: 1.2 }, "Aero", 0.5).map((row) => [row.key, row.value]),
  );
  return {
    hp: rows.hp,
    critRate: rows.critRate,
    energyRegen: rows.energyRegen,
    cv: mount(BuildCardScore, { props: { score, totalCv: 156 } }).get(".build-card-score__cv-value").text(),
    weapon: mount(BuildCardWeapon, { props: { weapon } }).findAll(".build-card-weapon__stat").map((stat) => stat.text()),
  };
};
const echoText = (variant: "card" | "column" | "row") => {
  const wrapper = mount(BuildCardEcho, { props: { ...echo, variant } as any });
  return {
    subs: wrapper.findAll(".build-card-echo__substat-value").map((sub) => sub.text()),
    main: wrapper.get(".build-card-echo__main-value").text(),
    cv: wrapper.get(".build-card-echo__cv, .build-card-echo__cv-inline").text().replace(/^\D+/, ""),
  };
};

describe("numbers on screen (#825)", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => setContentLanguage("en"));

  it("keep their English style in English", () => {
    expect(cardText()).toEqual({ hp: "12,450", critRate: "75.4%", energyRegen: "120.0%", cv: "156.0", weapon: ["1,587", "24.3%"] });
    for (const variant of ["card", "column", "row"] as const) {
      expect(echoText(variant)).toEqual({ subs: ["7.5%", "16.2%", "50"], main: "22%", cv: "31.2" });
    }
    expect([950, 1000, 8460, 12345, 1_250_000, 2_000_000, -8460].map(compactNumber)).toEqual(["950", "1k", "8.5k", "12k", "1.3M", "2M", "-8.5k"]);
  });

  it("follow the language showing", async () => {
    await setContentLanguage("de");
    expect(cardText()).toEqual({ hp: "12.450", critRate: "75,4%", energyRegen: "120,0%", cv: "156,0", weapon: ["1.587", "24,3%"] });
    for (const variant of ["card", "column", "row"] as const) {
      expect(echoText(variant)).toEqual({ subs: ["7,5%", "16,2%", "50"], main: "22%", cv: "31,2" });
    }
    expect([950, 8460, 1_250_000].map(compactNumber)).toEqual(["950", "8,5k", "1,3M"]);
  });
});

describe("damage on screen (#841)", () => {
  afterEach(() => setContentLanguage("en"));

  it("rounds up, then adds the language's separators", async () => {
    const values = [0, 0.2, -0.4, 999.1, 1234, 1423676.2];
    expect(values.map(formatDamage)).toEqual(["0", "1", "0", "1,000", "1,234", "1,423,677"]);
    await setContentLanguage("de");
    expect(values.map(formatDamage)).toEqual(["0", "1", "0", "1.000", "1.234", "1.423.677"]);
    await setContentLanguage("fr");
    expect(formatDamage(1423676.2)).toMatch(/^1\s423\s677$/u);
  });

  it("keeps every decimal of an exact value", async () => {
    const values = [2743.123456789, 0.1 + 0.2, 1000, "2743.5", "51.70%*2", null, undefined];
    expect(values.map(formatExact)).toEqual(["2,743.123456789", "0.30000000000000004", "1,000", "2,743.5", "51.70%*2", "", ""]);
    await setContentLanguage("de");
    expect(formatExact(2743.123456789)).toBe("2.743,123456789");
  });

  it("formats the numbers in a hover formula and nothing else", async () => {
    // The real strings, so a change to the formulas package's text shows up here.
    const hits = calcDamage("90", 90, 0.1, "500.00%*2+900.00%", 2000, 0, 0, 0, 0, 0, 0, 0.5, 1.5);
    const digits = (text: string) => text.replace(/[.,]/g, "");
    const formulas = [
      hits.detailedCalculation,
      hits.detailedCalculationAvg,
      hits.detailedCalculationCrit,
      calcHeal("12000", 0, 0, 0, 0, 0, 0, 3).detailedCalculation,
      calcFixedDamage("12345", 2).detailedCalculation,
      calcMidnightVeilDMG().detailedCalculation,
    ];
    for (const formula of formulas) {
      expect(formula).toMatch(/<strong>\d+<\/strong>/);
      expect(digits(formatFormula(formula))).toBe(formula);
    }
    expect(formatFormula("3 x <strong>12345</strong> * 2 + <strong>678</strong>")).toBe("3 x <strong>12,345</strong> * 2 + <strong>678</strong>");
    expect([formatFormula(null), formatFormula(undefined)]).toEqual([null, undefined]);
    await setContentLanguage("de");
    expect(formatFormula("3 x <strong>12345</strong> * 2 + <strong>678</strong>")).toBe("3 x <strong>12.345</strong> * 2 + <strong>678</strong>");
  });
});

// Every number on screen goes through src/i18n/formatNumber.ts, so the app never mixes styles again.
describe("components use the shared number helpers", () => {
  const files = import.meta.glob(["../../src/components/**/*.{vue,ts}", "../../src/pages/**/*.{vue,ts}", "../../src/composables/**/*.ts", "../../src/buildCard/**/*.ts"], {
    query: "?raw",
    import: "default",
    eager: true,
  }) as Record<string, string>;
  // A date, not a number.
  const ALLOWED = new Set(["../../src/components/SettingsWavescan.vue"]);

  it("never the English-only ones or the browser's own style", () => {
    expect(Object.keys(files).length).toBeGreaterThan(200);
    const offenders = Object.entries(files)
      .filter(([path, code]) => !ALLOWED.has(path) && /\b(displayInt|displayPercentage)\(|\.toLocaleString\(|new Intl\.NumberFormat/.test(code))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});
