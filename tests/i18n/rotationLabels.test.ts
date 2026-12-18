import { afterEach, describe, expect, it, vi } from "vitest";
import { i18n } from "../../src/i18n/ui";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { ACTION_END_LABELS } from "../../src/calculator/rotationTiming";
import { ACTION_KINDS, ACTION_KIND_LABELS } from "../../src/calculator/rotationTimelineStrip";
import { ENEMY_STACK_FIELDS } from "../../src/calculator/rotationEnemyStacksOverride";
import { subStatLabelMap } from "../../src/echoes/stats";
import {
  actionBuffText,
  actionEndText,
  actionGroupText,
  actionKindText,
  attackGroupText,
  attackSubTypeText,
  attackTypeText,
  enemyStackText,
} from "../../src/i18n/ui/rotationLabels";
import { fullNumber, secondsText } from "../../src/utils/rotationChart";

afterEach(async () => {
  await setContentLanguage("en");
});

async function showLanguage(lang: "de" | "ja") {
  await setContentLanguage(lang);
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe(lang));
}

// The English the action buff picker showed before (#784).
const ACTION_BUFFS: [string, string][] = [
  ...(Object.entries(subStatLabelMap) as [string, string][]),
  ["DMGDeepen", "DMG Amplify"],
  ["DMGDeepen:GlacioChafe", "Glacio Chafe DMG Amplify"],
  ["DMGDeepen:AeroErosion", "Aero Erosion DMG Amplify"],
  ["DMGDeepen:SpectroFrazzle", "Spectro Frazzle DMG Amplify"],
  ["DMGDeepen:ElectroFlare", "Electro Flare DMG Amplify"],
  ["DMGDeepen:FusionBurst", "Fusion Burst DMG Amplify"],
  ["ResistShred", "Resist Reduction"],
  ["ResistIgnore", "Resist Ignore"],
  ["DefIgnore", "DEF Ignore"],
  ["DefReduction", "DEF Reduction"],
  ["talentModifierMultiply", "DMG Multiplier"],
  ["talentModifierAdd", "DMG Multiplier Additive"],
  ["SpecialMultiplier", "Special Multiplier (Vulnerability)"],
  ["TotalDamage", "Total Damage"],
  ["TotalDamageEndgame", "Total DMG (Endgame buff)"],
];

describe("rotation labels in English (#784)", () => {
  it("keep every action buff's name", () => {
    for (const [key, english] of ACTION_BUFFS) expect(actionBuffText(key, english)).toBe(english);
  });

  it("keep how an action ends, its kind and the enemy stacks", () => {
    for (const [type, english] of Object.entries(ACTION_END_LABELS)) {
      expect(actionEndText(type as keyof typeof ACTION_END_LABELS)).toBe(english);
    }
    for (const kind of ACTION_KINDS) expect(actionKindText(kind)).toBe(ACTION_KIND_LABELS[kind]);
    for (const field of ENEMY_STACK_FIELDS) expect(enemyStackText(field.key, field.label)).toBe(field.label);
  });

  it("keep attack types and groups", () => {
    expect(attackTypeText("Heavy")).toBe("Heavy");
    expect(attackTypeText("TuneBreak")).toBe("Tune Break");
    expect(attackTypeText("ElementalEffect")).toBe("ElementalEffect");
    expect(attackSubTypeText("Coordinated")).toBe("Coordinated");
    expect(attackSubTypeText("SpectroFrazzle")).toBe("Spectro Frazzle");
    expect(attackGroupText("forteCircuit", "Forte Circuit")).toBe("Forte Circuit");
    // A shorter label keeps its English.
    expect(attackGroupText("echoSetAttacks", "Echo Set")).toBe("Echo Set");
    expect(actionGroupText("forteCircuit")).toBe("Forte Circuit");
    expect(actionGroupText(undefined)).toBe("Other");
  });

  it("write chart numbers as before", () => {
    expect(secondsText(37)).toBe("0.62s");
    expect(fullNumber(12345.6)).toBe("12,346");
  });
});

describe("rotation labels in other languages (#784)", () => {
  it("translates every action buff in Japanese", async () => {
    await showLanguage("ja");
    const untranslated = ACTION_BUFFS.filter(([key, english]) => actionBuffText(key, english) === english).map(
      ([key]) => key,
    );
    // HP stays HP in Japanese ("HP" and "HP%" come out as the English).
    expect(untranslated).toEqual(["HP_FLAT", "HP"]);
    expect(actionBuffText("DMGDeepen:AeroErosion", "")).toBe("風蝕効果ダメージ深化");
  });

  it("uses the game's names and the language's numbers", async () => {
    await showLanguage("de");
    expect(secondsText(37)).toBe("0,62 s");
    expect(fullNumber(12345.6)).toBe("12.346");
    expect(enemyStackText("havocBaneStacks", "")).toBe("Chaosfluch-Stapel");
    await showLanguage("ja");
    expect(actionEndText("dash")).toBe("ダッシュキャンセル");
    expect(attackTypeText("Heavy")).not.toBe("Heavy");
  });
});
