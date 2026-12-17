import { afterEach, describe, expect, it, vi } from "vitest";
import { CHARACTER_BUILD_STATUSES } from "../../src/characters/characterBuildStatus";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import { i18n, loadUiText } from "../../src/i18n/ui";
import english from "../../src/i18n/ui/en/weapon.json";
import {
  buildStatusText,
  FORTE_BRANCHES,
  forteBranchText,
  WEAPON_SUGGESTION_MESSAGE_KEYS,
  weaponSuggestionText,
} from "../../src/i18n/ui/labels";

afterEach(async () => {
  await setContentLanguage("en");
  await vi.waitFor(() => expect(i18n.global.locale.value).toBe("en"));
});

describe("labels translated where they're shown (#784)", () => {
  it("are the app's English by default", () => {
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
