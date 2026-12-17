import { afterEach, describe, expect, it, vi } from "vitest";
import { i18n } from "../../src/i18n/ui";
import { setContentLanguage } from "../../src/i18n/contentLanguage";
import {
  echoDisplayName,
  echoMatches,
  enemyDisplayName,
  enemyMatches,
  setBonusDisplayName,
  setDisplayName,
  setMatches,
  weaponDisplayName,
  weaponMatches,
} from "../../src/i18n/displayNames";
import { getWeaponRegistryName } from "../../src/weapons/weapons";

afterEach(async () => {
  await setContentLanguage("en");
});

describe("weapon, set and enemy names (#783 PR 3a)", () => {
  it("are English while English is showing", () => {
    expect(weaponDisplayName("AgesOfHarvest", "Ages of Harvest")).toBe("Ages of Harvest");
    expect(setBonusDisplayName("Freezing Frost 5 Set")).toBe("Freezing Frost 5 Set");
  });

  it("show the chosen language, with English for an unknown or missing key", async () => {
    await setContentLanguage("ja");
    expect(weaponDisplayName("AgesOfHarvest", "Ages of Harvest")).toBe("歳華調和");
    expect(setDisplayName("CelestialLight", "Celestial Light")).toBe("闇を取り払う浮星");
    expect(enemyDisplayName("bellBorneGeochelone", "Bell-Borne Geochelone")).toBe("鳴鐘の亀");
    expect(weaponDisplayName("NotAWeapon", "Mystery")).toBe("Mystery");
    expect(weaponDisplayName(null, "Mystery")).toBe("Mystery");
  });

  it("translate a saved set bonus label for showing, set name and piece count (#784)", async () => {
    await setContentLanguage("ja");
    await vi.waitFor(() => expect(i18n.global.locale.value).toBe("ja"));
    expect(setBonusDisplayName("Freezing Frost 5 Set")).toBe("夜にこびり付く白霜 5セット");
    expect(setBonusDisplayName("Not A Set 5 Set")).toBe("Not A Set 5 Set");
    expect(setBonusDisplayName("Freezing Frost")).toBe("Freezing Frost");
  });

  it("are found by either name", async () => {
    await setContentLanguage("ja");
    expect(weaponMatches({ key: "AgesOfHarvest", name: "Ages of Harvest" }, "歳華")).toBe(true);
    expect(weaponMatches({ key: "AgesOfHarvest", name: "Ages of Harvest" }, "harvest")).toBe(true);
    expect(setMatches({ key: "CelestialLight", name: "Celestial Light" }, "浮星")).toBe(true);
    expect(enemyMatches({ key: "bellBorneGeochelone", name: "Bell-Borne Geochelone" }, "geochelone")).toBe(true);
    expect(enemyMatches({ key: "bellBorneGeochelone", name: "Bell-Borne Geochelone" }, "dragon")).toBe(false);
  });

  it("can find a weapon's English name by key", () => {
    expect(getWeaponRegistryName("AgesOfHarvest")).toBe("Ages Of Harvest");
    expect(getWeaponRegistryName("NotAWeapon")).toBeNull();
  });

  it("echo names show the chosen language and are found by either name (PR 3b)", async () => {
    expect(echoDisplayName("AeroDrake", "Aero Drake")).toBe("Aero Drake");
    await setContentLanguage("ja");
    expect(echoDisplayName("AeroDrake", "Aero Drake")).toBe("ドレイクの幼体・気動");
    expect(echoDisplayName("NotAnEcho", "Mystery")).toBe("Mystery");
    expect(echoMatches({ key: "AeroDrake", name: "Aero Drake" }, "drake")).toBe(true);
    expect(echoMatches({ key: "AeroDrake", name: "Aero Drake" }, "ドレイク")).toBe(true);
  });
});
