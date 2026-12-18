import { afterEach, describe, expect, it, vi } from "vitest";
import { i18n } from "../../src/i18n/ui";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { getModifierLabel, getSequenceNodeRequirement, MODIFIER_LABEL_KEYS } from "../../src/buffs/teamBuffs";
import { modifierBasedOnText, modifierLabelText, sequenceRequirementText } from "../../src/i18n/ui/teamBuffLabels";

afterEach(async () => {
  await setContentLanguage("en");
});

async function showLanguage(lang: "de" | "ja") {
  await setContentLanguage(lang);
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe(lang));
}

describe("team buff labels (#784)", () => {
  it("matches the English labels exactly for every modifier", () => {
    for (const key of MODIFIER_LABEL_KEYS) expect(modifierLabelText(key)).toBe(getModifierLabel(key));
  });

  it("keeps an unknown modifier's English", () => {
    expect(modifierLabelText("SomethingNew")).toBe(getModifierLabel("SomethingNew"));
  });

  it("translates every modifier in Japanese", async () => {
    await showLanguage("ja");
    const untranslated = MODIFIER_LABEL_KEYS.filter(
      (key) => modifierLabelText(key) === getModifierLabel(key) && !["HP"].includes(getModifierLabel(key)),
    );
    expect(untranslated).toEqual([]);
    expect(modifierLabelText("DMGDeepen:FusionBurst")).toBe("焦熱ダメージ深化");
    expect(modifierLabelText("ResistShred:Havoc")).toBe("消滅耐性ダウン");
  });

  it("names the stat a buff is based on, whichever way the data writes it", async () => {
    expect(modifierBasedOnText("EnergyRegen")).toBe("Energy Regen");
    expect(modifierBasedOnText("Energy Regen")).toBe("Energy Regen");
    await showLanguage("de");
    expect(modifierBasedOnText("EnergyRegen")).toBe(modifierBasedOnText("Energy Regen"));
    expect(modifierBasedOnText("EnergyRegen")).not.toBe("Energy Regen");
  });

  it("says the sequence a buff needs", async () => {
    const name = "Sequence Node 2: Something";
    expect(sequenceRequirementText(name)).toBe(getSequenceNodeRequirement(name));
    expect(sequenceRequirementText("Outro Skill: Something")).toBeNull();
    await showLanguage("ja");
    expect(sequenceRequirementText(name)).toBe("S2が必要");
  });
});
