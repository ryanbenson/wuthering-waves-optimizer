import { afterEach, describe, expect, it } from "vitest";
import { computed } from "vue";
import {
  calcDamage,
  calcFixedDamage,
  calcHeal,
  calcMidnightVeilDMG,
  calcShield,
  calcTuneBreak,
  getAeroErosionDamage,
  getElectroFlareDamage,
  getFusionBurstDamage,
  getGlacioBiteForteDamage,
  getGlacioChafeDamage,
  getSpectroFrazzleDamage,
} from "@wutheringtools/formulas";
import { formatDamage } from "../../src/i18n/formatNumber";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { damageFormulaText, damageFormulaTooltip } from "../../src/utils/damageFormula";

// 1,000 ATK against a level 90 enemy with no resistance: each 100% is 1000 * 1520 / (1520 + 1512), rounded up.
const attack = (talent: string, count = 1, critRate = 0.5, critDamage = 2) =>
  calcDamage("90", 90, 0, talent, 1000, 0, 0, 0, 0, 0, 0, critRate, critDamage, 0, 0, 0, count);

describe("damageFormulaText (#846)", () => {
  afterEach(() => setContentLanguage("en"));

  it("writes each part of a multi-hit attack, for normal, average and crit", () => {
    const hits = attack("200.00%*2+900.00%");
    expect(damageFormulaText(hits)).toBe("<strong>1,003</strong> * 2 + <strong>4,512</strong>");
    expect(damageFormulaText(hits, "average")).toBe("<strong>1,504</strong> * 2 + <strong>6,768</strong>");
    expect(damageFormulaText(hits, "crit")).toBe("<strong>2,006</strong> * 2 + <strong>9,024</strong>");
  });

  it("puts the count first and shows one cast's hits, not the total", () => {
    expect(damageFormulaText(attack("200.00%", 3))).toBe("3 x <strong>1,003</strong>");
    expect(damageFormulaText(attack("200.00%", 1))).toBe("<strong>1,003</strong>");
  });

  it("doesn't count a Crit. Rate over 100%", () => {
    const hits = attack("200.00%", 1, 1.4);
    expect(damageFormulaText(hits, "average")).toBe(damageFormulaText(hits, "crit"));
  });

  it("averages hits written as one part when a buff only adds to one of them", () => {
    // +100% on the last of two 100% hits: 100% and 200%, shown as 150% twice.
    const hits = calcDamage("90", 90, 0, "100.00%*2", 1000, 0, 0, 0, 0, 0, 0, 0, 1, 1);
    const [first, last] = hits.instanceDamageEntries.map((hit) => hit.damage);
    expect(last).toBeGreaterThan(first);
    expect(damageFormulaText(hits)).toBe(`<strong>${formatDamage((first + last) / 2)}</strong> * 2`);
  });

  it("covers healing, shields, fixed damage and Midnight Veil", () => {
    expect(damageFormulaText(calcHeal("1000+20.00%", 5000, 0, 0, 0, 0, 0, 3))).toBe("3 x <strong>2,000</strong>");
    expect(damageFormulaText(calcShield("1000+20.00%", 5000, 0, 0, 0, 0, 2))).toBe("2 x <strong>2,000</strong>");
    expect(damageFormulaText(calcFixedDamage("12345", 2))).toBe("2 x <strong>12,345</strong>");
    expect(damageFormulaText(calcMidnightVeilDMG())).toBe("<strong>5</strong> * 20");
  });

  it("covers Tune Break", () => {
    const hits = calcTuneBreak("100.00%*2+300.00%", "90", 90, 0.1, "Calamity", 0, 0, 0, 0, 0, 0, 0, 0.5, 2, 2);
    const [one, , three] = hits.instanceDamageEntries.map((hit: { damage: number }) => hit.damage);
    expect(damageFormulaText(hits)).toBe(`2 x <strong>${formatDamage(one)}</strong> * 2 + <strong>${formatDamage(three)}</strong>`);
    expect(damageFormulaText(hits, "crit")).toBe(`2 x <strong>${formatDamage(one * 2)}</strong> * 2 + <strong>${formatDamage(three * 2)}</strong>`);
  });

  // The average and crit used to repeat the normal damage.
  it.each([
    ["Spectro Frazzle", getSpectroFrazzleDamage],
    ["Aero Erosion", getAeroErosionDamage],
    ["Fusion Burst", getFusionBurstDamage],
    ["Glacio Chafe", getGlacioChafeDamage],
    ["Electro Flare", getElectroFlareDamage],
  ])("shows the average and crit of %s", (_name, calc) => {
    const once = calc("90", 90, 0.1, 0, 0, 0, 0, 0.5, 2, 1, 3);
    expect(once.critDamage).toBeGreaterThan(once.avgDamage);
    expect(damageFormulaText(once)).toBe(formatDamage(once.totalDamage));
    expect(damageFormulaText(once, "average")).toBe(formatDamage(once.avgDamage));
    expect(damageFormulaText(once, "crit")).toBe(formatDamage(once.critDamage));
    const twice = calc("90", 90, 0.1, 0, 0, 0, 0, 0.5, 2, 2, 3);
    expect(damageFormulaText(twice, "crit")).toBe(`2 x ${formatDamage(once.critDamage)}`);
  });

  it("covers Glacio Bite, which can't crit", () => {
    const bite = getGlacioBiteForteDamage("90", 90, 0.1, 0, 0, 0, 0, 0, 0, 1, "100.00%");
    expect(damageFormulaText(bite)).toBe(formatDamage(bite.totalDamage));
    expect(damageFormulaText(bite, "crit")).toBe(formatDamage(bite.totalDamage));
  });

  it("follows the language showing", async () => {
    await setContentLanguage("de");
    expect(damageFormulaText(attack("200.00%*2+900.00%"))).toBe("<strong>1.003</strong> * 2 + <strong>4.512</strong>");
  });
});

describe("damageFormulaTooltip", () => {
  afterEach(() => setContentLanguage("en"));

  it("gives the text itself, since floating-vue keeps a function's first answer", () => {
    expect(damageFormulaTooltip(attack("200.00%"), "crit")).toEqual({ content: "<strong>2,006</strong>", html: true });
  });

  it("follows the language showing inside a computed", async () => {
    const tooltip = computed(() => damageFormulaTooltip(attack("200.00%"), "crit"));
    expect(tooltip.value.content).toBe("<strong>2,006</strong>");
    await setContentLanguage("de");
    expect(tooltip.value.content).toBe("<strong>2.006</strong>");
  });

  it("shows no tooltip without a result to explain", () => {
    for (const nothing of [undefined, null, {}, 0]) {
      expect(damageFormulaTooltip(nothing).content).toBeNull();
      expect(damageFormulaText(nothing)).toBe("");
    }
  });
});

describe("the formulas package", () => {
  it("returns numbers, never HTML", () => {
    const results = [attack("200.00%*2"), calcHeal("20%", 5000), calcShield("20%", 5000), calcFixedDamage("5"), calcMidnightVeilDMG()];
    expect(JSON.stringify(results)).not.toMatch(/<|detailedCalculation/);
  });
});
