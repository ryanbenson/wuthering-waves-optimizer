import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTER_BUILD_STATUSES } from "../../src/characters/characterBuildStatus";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { i18n, loadUiText } from "../../src/i18n/ui";
import english from "../../src/i18n/ui/en/weapon.json";
import { LIVE_RESULT_BAR_STAT_META } from "../../src/calculator/liveResultBar";
import { STAT_GROUPS } from "../../src/calculator/pinnedStats";
import { resolveStatSelection, STAT_SOURCE_LABELS, type StatSourceKey } from "../../src/calculator/statSplit";
import { rotationDpsReadings } from "../../src/calculator/teamRotation";
import { subStatLabelMap } from "../../src/echoes/stats";
import {
  buildStatusText,
  chartBucketText,
  dpsReadingText,
  elementText,
  FORTE_BRANCHES,
  forteBranchText,
  STAT_NAMES,
  echoClassText,
  echoStatText,
  statBonusTooltip,
  statDisplayName,
  statGroupText,
  statSourceText,
  WEAPON_SUGGESTION_MESSAGE_KEYS,
  weaponSuggestionText,
  weaponTypeText,
} from "../../src/i18n/ui/labels";

afterEach(async () => {
  await setContentLanguage("en");
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe("en"));
});

describe("labels translated where they're shown (#784)", () => {
  it("are the app's English by default", () => {
    expect(elementText("Physical")).toBe("Physical");
    expect(buildStatusText("wont-build")).toBe("Won't build");
    expect(forteBranchText("basic")).toBe("Basic Attack");
    expect(weaponSuggestionText("Stat stick")).toBe("Stat stick");
  });

  it("have a message for every build status, forte branch and suggestion tag", () => {
    const keys = i18n.global.te.bind(i18n.global);
    for (const status of CHARACTER_BUILD_STATUSES) expect(keys(`character.buildStatus.${status}`, "en")).toBe(true);
    for (const branch of FORTE_BRANCHES) expect(keys(`character.forte.${branch}`, "en")).toBe(true);
    for (const key of WEAPON_SUGGESTION_MESSAGE_KEYS) expect(keys(key, "en")).toBe(true);
    expect(Object.keys(english.suggestion)).toHaveLength(WEAPON_SUGGESTION_MESSAGE_KEYS.length);
  });

  it("follow the language showing", async () => {
    await setContentLanguage("ja");
    await loadUiText("ja");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("ja"));
    expect(forteBranchText("basic")).toBe("基本攻撃");
    expect(buildStatusText("finished")).toBe("完成");
    expect(weaponSuggestionText("Alternate")).toBe("代替");
  });

  it("leave a suggestion tag the app doesn't know as written", () => {
    expect(weaponSuggestionText("Budget pick")).toBe("Budget pick");
  });
});

describe("stat names and result labels (#784)", () => {
  async function useLanguage(lang: "ja" | "de") {
    await setContentLanguage(lang);
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe(lang));
  }

  it("read as before in English", () => {
    for (const name of STAT_NAMES) expect(statDisplayName(name)).toBe(name);
    for (const group of STAT_GROUPS) expect(statGroupText(group.label)).toBe(group.label);
    for (const [source, label] of Object.entries(STAT_SOURCE_LABELS)) {
      expect(statSourceText({ source: source as StatSourceKey }, "HP")).toBe(label);
    }
    expect(statSourceText({ source: "base", isAbsolute: true }, "HP")).toBe("Character base HP");
    expect(statSourceText({ source: "weapon", isAbsolute: true }, "ATK")).toBe("Weapon ATK");
    for (const reading of rotationDpsReadings({ normalDamage: 1, avgDamage: 1, critDamage: 1 } as any, 12.5, {
      gameFrames: 790,
      missing: 0,
    } as any)) {
      expect(dpsReadingText(reading)).toBe(reading.label);
    }
    expect(elementText("Glacio")).toBe("Glacio");
    expect(weaponTypeText("Broadblades")).toBe("Broadblades");
    expect(chartBucketText("Basic")).toBe("Basic");
    expect(statBonusTooltip("Crit. Rate increased by 1.20%.", "Crit Rate", 0.012)).toBe("Crit. Rate increased by 1.20%.");
  });

  it("cover every stat the results and weapons show", async () => {
    await useLanguage("ja");
    const shown = [...Object.values(LIVE_RESULT_BAR_STAT_META).map((meta) => meta.label), ...Object.values(subStatLabelMap)];
    for (const label of shown.filter(Boolean)) {
      const bare = label!.replace("%", "");
      expect(STAT_NAMES, label).toContain(bare);
    }
    expect(statDisplayName("ATK%")).toBe("攻撃力%");
    expect(statDisplayName("Fusion DMG Bonus")).toBe("焦熱ダメージアップ");
    expect(statSourceText({ source: "base", isAbsolute: true }, "ATK")).toBe("キャラクター基礎攻撃力");
    expect(weaponTypeText("Pistols")).toBe("拳銃");
    expect(statBonusTooltip("ATK increased by 1.80%.", "ATK%", 0.018)).toBe("攻撃力% +1.8%");
  });

  it("name echo stats and classes by their ids (#784 PR 3a)", async () => {
    expect(echoStatText("ATK")).toBe("ATK%");
    expect(echoStatText("ATK_FLAT")).toBe("ATK");
    expect(echoStatText("CritRate")).toBe("Crit Rate");
    expect(echoStatText("none")).toBe("");
    expect(echoClassText("Calamity")).toBe("Calamity");
    await useLanguage("ja");
    expect(echoStatText("ATK")).toBe("攻撃力%");
    expect(echoStatText("HP_FLAT")).toBe("HP");
    expect(echoStatText("EchoDMGBonus")).toBe("音骸ダメージアップ");
    expect(echoClassText("Overlord")).toBe("怒涛級");
    expect(echoClassText("Unknown")).toBe("Unknown");
    for (const type of Object.keys(subStatLabelMap)) expect(echoStatText(type), type).not.toMatch(/[A-Za-z]{4}/);
  });

  it("leave what the app doesn't know as written", async () => {
    await useLanguage("de");
    expect(statDisplayName("Luck")).toBe("Luck");
    expect(chartBucketText("Mystery")).toBe("Mystery");
    expect(elementText("Void")).toBe("Void");
  });

  it("name Physical with the game's word, as enemy resistances show it (#784)", async () => {
    await useLanguage("de");
    expect(elementText("Physical")).toBe("Physisch");
  });

  it("never replace the English id the breakdown reads", () => {
    // Echo DMG Bonus is only an echo stat's name; the breakdown has no row for it.
    for (const name of STAT_NAMES.filter((stat) => stat !== "Element DMG Bonus" && stat !== "Echo DMG Bonus")) {
      expect(resolveStatSelection(name), name).not.toBeNull();
    }
  });
});
