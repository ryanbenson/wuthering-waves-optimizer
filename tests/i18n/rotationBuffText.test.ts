import { afterEach, describe, expect, it } from "vitest";
import { render, fireEvent } from "@testing-library/vue";
import { createPinia, setActivePinia } from "pinia";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import TeamRotationAdvancedBuffs from "../../src/components/TeamRotationAdvancedBuffs.vue";
import CalculatorRotationActionEditor from "../../src/components/CalculatorRotationActionEditor.vue";
import TeamRotationActionEditor from "../../src/components/TeamRotationActionEditor.vue";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { loadKitText } from "../../src/i18n/kitText";
import { loadPassiveText } from "../../src/i18n/passiveText";
import {
  rotationEchoSetPassiveText,
  rotationMainEchoText,
  rotationResonanceChainText,
  rotationSelfBuffText,
  rotationTeamBuffText,
  rotationWeaponPassiveText,
} from "../../src/i18n/rotationBuffText";
import { i18n, loadUiText } from "../../src/i18n/ui";
import { useSettingsStore } from "../../src/stores/settings";

const CARLOTTA_BUILD = {
  characterLevel: "90",
  weapon: "StaticMist",
  weapons: { StaticMist: { weaponLevel: "90", refinement: "1" } },
  echoSetBonus: {
    setBonusOne: "Freezing Frost 2 Set",
    setBonusTwo: "Freezing Frost 5 Set",
  },
  mainEcho: { echo: "SentryConstruct" },
  teamBuffs: {
    selectedCharacter1: "Sanhua",
    buffs: {
      Silversnow: { isEnabled: true },
      MoonlitClouds: { isEnabled: true },
      StaticMistATK: { isEnabled: true },
    },
  },
  buffs: {
    InherentSkillFlawlessPurity: { isEnabled: true },
    StatBonusCritRate1: { isEnabled: true },
  },
  resonanceChains: {
    SequenceNode1BeautyBlades: { isEnabled: true },
  },
};

const DEFAULT_ENEMY = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };

async function loadAllLang(lang: "ja" | "de") {
  await loadUiText(lang);
  await setContentLanguage(lang);
  i18n.global.locale.value = lang;
  await Promise.all([
    loadKitText(lang, "Carlotta"),
    loadKitText(lang, "Sanhua"),
    loadPassiveText("weapons", lang),
    loadPassiveText("sets", lang),
    loadPassiveText("echoes", lang),
  ]);
}

afterEach(async () => {
  await setContentLanguage("en");
  i18n.global.locale.value = "en";
});

describe("rotation action Buffs panel localization (#826)", () => {
  it("attaches source keys in buildCharacterCalculationContext and keeps English unchanged", async () => {
    const ctx = await buildCharacterCalculationContext(
      "Carlotta",
      { Carlotta: CARLOTTA_BUILD },
      DEFAULT_ENEMY,
    );
    const defs = ctx.definitions;

    expect(defs.weaponPassives.length).toBeGreaterThan(0);
    expect(defs.weaponPassives[0].weaponKey).toBe("StaticMist");

    const setPassives = [...defs.echoSetPassivesOne, ...defs.echoSetPassivesTwo];
    expect(setPassives.length).toBeGreaterThan(0);
    expect(setPassives[0].setKey).toBe("FreezingFrost");

    expect(defs.mainEchoDef?.key).toBe("SentryConstruct");

    const sanhuaTeamBuff = defs.teamBuffs.find((b) => b.key === "Silversnow");
    const moonlitTeamBuff = defs.teamBuffs.find((b) => b.key === "MoonlitClouds");
    const staticMistTeamBuff = defs.teamBuffs.find((b) => b.key === "StaticMistATK");
    expect(sanhuaTeamBuff?.textSource).toEqual({ kind: "character", characterKey: "Sanhua" });
    expect(moonlitTeamBuff?.textSource).toEqual({ kind: "echo" });
    expect(staticMistTeamBuff?.textSource).toEqual({ kind: "weapon" });

    // In English, every helper returns the original English text verbatim.
    const inherent = defs.buffs.find((b) => b.key === "InherentSkillFlawlessPurity")!;
    expect(rotationSelfBuffText("Carlotta", inherent)).toEqual({
      title: inherent.name,
      details: inherent.details,
    });
    const statBonus = defs.buffs.find((b) => b.key === "StatBonusCritRate1")!;
    expect(rotationSelfBuffText("Carlotta", statBonus)).toEqual({
      title: statBonus.name,
      details: statBonus.details,
    });
    const chain = defs.resonanceChains[0];
    expect(rotationResonanceChainText("Carlotta", chain)).toEqual({
      title: chain.name,
      details: chain.details,
    });
    const wp = defs.weaponPassives[0];
    expect(rotationWeaponPassiveText(wp)).toEqual({ title: wp.name, details: wp.details });
    const sp = setPassives[0];
    expect(rotationEchoSetPassiveText(sp)).toEqual({ title: sp.name, details: sp.details });
    expect(rotationMainEchoText(defs.mainEchoDef, "Main Echo Buff")).toEqual({
      title: defs.mainEchoDef.name,
      details: defs.mainEchoDef.details,
    });
    expect(rotationTeamBuffText(sanhuaTeamBuff!)).toEqual({
      title: sanhuaTeamBuff!.name,
      details: sanhuaTeamBuff!.details,
    });
  });

  it.each(["ja", "de"] as const)(
    "translates all six buff categories in TeamRotationAdvancedBuffs in %s while keeping keys English",
    async (lang) => {
      const ctx = await buildCharacterCalculationContext(
        "Carlotta",
        { Carlotta: CARLOTTA_BUILD },
        DEFAULT_ENEMY,
      );
      const defs = ctx.definitions;
      const setPassives = [...defs.echoSetPassivesOne, ...defs.echoSetPassivesTwo];
      const inherent = defs.buffs.find((b) => b.key === "InherentSkillFlawlessPurity")!;
      const statBonus = defs.buffs.find((b) => b.key === "StatBonusCritRate1")!;
      const chain = defs.resonanceChains[0];
      const wp = defs.weaponPassives.find((p) => p.key === "StaticMistEnergyRegen") ?? defs.weaponPassives[0];
      const sp = setPassives.find((p) => p.key === "FreezingFrost2SetGlacio") ?? setPassives[0];
      const sanhuaTeamBuff = defs.teamBuffs.find((b) => b.key === "Silversnow")!;
      const moonlitTeamBuff = defs.teamBuffs.find((b) => b.key === "MoonlitClouds")!;
      const staticMistTeamBuff = defs.teamBuffs.find((b) => b.key === "StaticMistATK")!;

      await loadAllLang(lang);

      const { container, emitted } = render(TeamRotationAdvancedBuffs, {
        props: {
          character: "Carlotta",
          modelValue: {},
          buffDefs: [inherent, statBonus],
          weaponPassiveDefs: [wp],
          echoSetPassiveDefs: [sp],
          mainEchoDef: defs.mainEchoDef,
          teamBuffDefs: [sanhuaTeamBuff, moonlitTeamBuff, staticMistTeamBuff],
          resonanceChainDefs: [chain],
        },
      });

      const rowText = (testKey: string) => {
        const input = container.querySelector(`[data-test-advanced-buff-toggle="${testKey}"]`);
        expect(input).not.toBeNull();
        return input!.closest("label")!.textContent ?? "";
      };

      // 1. Character self-buff (inherent skill) & stat bonus
      const inherentText = rowText(`buffs.${inherent.key}`);
      expect(inherentText).not.toContain(inherent.name);
      expect(inherentText).toContain("20%");

      const statBonusText = rowText(`buffs.${statBonus.key}`);
      expect(statBonusText).not.toContain("Stat Bonus:");
      expect(statBonusText).toContain("1");

      // 2. Resonance chain
      const chainText = rowText(`resonanceChains.${chain.key}`);
      expect(chainText).not.toContain("Sequence Node 1:");

      // 3. Weapon passive (preserves rank values in description)
      const wpText = rowText(`weaponPassives.${wp.key}`);
      expect(wpText).not.toContain(wp.name);
      expect(wpText).toContain("12.8%");

      // 4. Echo set passive
      const spText = rowText(`echoSetPassives.${sp.key}`);
      expect(spText).not.toContain("Freezing Frost");
      expect(spText).toMatch(/10\s*%/);

      // 5. Main echo
      const mainEchoText = rowText("mainEchoBuff");
      expect(mainEchoText).not.toContain("Sentry Construct");

      // 6. Team buffs: teammate, echo/set, and weapon
      const expectedSanhuaTitle = rotationTeamBuffText(sanhuaTeamBuff).title;
      expect(expectedSanhuaTitle).not.toBe(sanhuaTeamBuff.name);
      const sanhuaText = rowText(`teamBuffs.${sanhuaTeamBuff.key}`);
      expect(sanhuaText).toContain(expectedSanhuaTitle);
      expect(sanhuaText).not.toContain(sanhuaTeamBuff.name);
      expect(sanhuaText).toMatch(/38\s*%/);

      const moonlitText = rowText(`teamBuffs.${moonlitTeamBuff.key}`);
      expect(moonlitText).not.toContain("Moonlit Clouds");

      const staticMistText = rowText(`teamBuffs.${staticMistTeamBuff.key}`);
      expect(staticMistText).not.toContain("Static Mist");
      expect(staticMistText).toContain("10%/12.5%/15%/17.5%/20%");

      // Toggling a row emits the exact English key, never the translated name.
      const toggle = container.querySelector(`[data-test-advanced-buff-toggle="buffs.${inherent.key}"]`)!;
      await fireEvent.click(toggle);
      const updates = emitted("update:modelValue");
      expect(updates?.[0]?.[0]).toMatchObject({
        category: "buffs",
        key: inherent.key,
        value: { isEnabled: true },
      });
    },
  );

  it("localizes advanced buff chips in both character and team rotation action editors while preserving keys", async () => {
    setActivePinia(createPinia());
    useSettingsStore().labs = { liveResultBar: { isEnabled: true } };

    const ctx = await buildCharacterCalculationContext(
      "Carlotta",
      { Carlotta: CARLOTTA_BUILD },
      DEFAULT_ENEMY,
    );
    const defs = ctx.definitions;
    const setPassives = [...defs.echoSetPassivesOne, ...defs.echoSetPassivesTwo];
    const inherent = defs.buffs.find((b) => b.key === "InherentSkillFlawlessPurity")!;
    const wp = defs.weaponPassives.find((p) => p.key === "StaticMistEnergyRegen") ?? defs.weaponPassives[0];
    const sp = setPassives.find((p) => p.key === "FreezingFrost2SetGlacio") ?? setPassives[0];
    const sanhuaTeamBuff = defs.teamBuffs.find((b) => b.key === "Silversnow")!;
    const chain = defs.resonanceChains[0];

    await loadAllLang("ja");
    const expectedSelfTitle = rotationSelfBuffText("Carlotta", inherent).title;
    const expectedWeaponTitle = rotationWeaponPassiveText(wp).title;
    const expectedSetTitle = rotationEchoSetPassiveText(sp).title;
    const expectedEchoTitle = rotationMainEchoText(defs.mainEchoDef, "Main Echo Buff").title;
    const expectedTeamTitle = rotationTeamBuffText(sanhuaTeamBuff).title;
    const expectedChainTitle = rotationResonanceChainText("Carlotta", chain).title;

    expect(expectedSelfTitle).not.toBe(inherent.name);
    expect(expectedWeaponTitle).not.toBe(wp.name);
    expect(expectedSetTitle).not.toBe(sp.name);
    expect(expectedEchoTitle).not.toBe(defs.mainEchoDef.name);
    expect(expectedTeamTitle).not.toBe(sanhuaTeamBuff.name);
    expect(expectedChainTitle).not.toBe(chain.name);

    const advancedConfig = {
      buffs: { [inherent.key]: { isEnabled: true } },
      weaponPassives: { [wp.key]: { isEnabled: true } },
      echoSetPassives: { [sp.key]: { isEnabled: true } },
      mainEchoBuff: { isEnabled: true },
      teamBuffs: { [sanhuaTeamBuff.key]: { isEnabled: true } },
      resonanceChains: { [chain.key]: { isEnabled: true } },
    };

    const expectedChipTitles = [
      expectedSelfTitle,
      expectedWeaponTitle,
      expectedSetTitle,
      expectedEchoTitle,
      expectedTeamTitle,
      expectedChainTitle,
    ];

    const charRender = render(CalculatorRotationActionEditor, {
      props: {
        action: { id: "a1", order: 1, key: null, type: null, count: 1, advancedConfig },
        character: "Carlotta",
        characterData: {},
        characterBuildData: CARLOTTA_BUILD,
        definitions: defs,
      },
      global: {
        stubs: { AppRichSelect: true },
        directives: { tooltip: () => {} },
      },
    });
    for (const title of expectedChipTitles) {
      expect(charRender.container.textContent).toContain(title);
    }

    const teamRender = render(TeamRotationActionEditor, {
      props: {
        action: { id: "a2", slot: 0, order: 1, key: null, type: null, count: 1, advancedConfig },
        team: { characterIds: ["Carlotta", null, null] },
        chosenChars: {},
        mainEchoForSlot: {},
        mainEchoRankForSlot: {},
        definitionsForSlot: { 0: defs },
        characterDataForSlot: { 0: CARLOTTA_BUILD },
        teamEnemyConfig: DEFAULT_ENEMY,
      },
      global: {
        stubs: { AppRichSelect: true },
        directives: { tooltip: () => {} },
      },
    });
    for (const title of expectedChipTitles) {
      expect(teamRender.container.textContent).toContain(title);
    }
  });

  it("falls back to English for defs without translations or source metadata", async () => {
    await loadAllLang("ja");
    expect(
      rotationSelfBuffText("Carlotta", { key: "CustomUnknownBuff", name: "Custom Name", details: "Custom details" }),
    ).toEqual({ title: "Custom Name", details: "Custom details" });
    expect(
      rotationTeamBuffText({ key: "UnknownTeamBuff", name: "Unknown Team", details: "Details" }),
    ).toEqual({ title: "Unknown Team", details: "Details" });
  });
});
