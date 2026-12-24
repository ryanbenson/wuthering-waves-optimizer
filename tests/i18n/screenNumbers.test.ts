import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { mount } from "@vue/test-utils";
import BuildCardEcho from "../../src/components/buildCard/BuildCardEcho.vue";
import BuildCardScore from "../../src/components/buildCard/BuildCardScore.vue";
import BuildCardWeapon from "../../src/components/buildCard/BuildCardWeapon.vue";
import { buildCardStatRows } from "../../src/buildCard/statRows";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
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
