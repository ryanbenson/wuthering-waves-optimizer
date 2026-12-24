import { describe, expect, it } from "vitest";
import { mainEchoesData } from "../../src/echoes/index";
import { getMainEchoBuffs } from "../../src/echoes/mainEchoBuffs";
import {
  baseEchoKey,
  dedupeEchoKeys,
  hasPhantomSkin,
  isPhantomSkin,
  isSameEcho,
  matchOwnedEchoes,
  optimizerMainEchoKey,
  otherSkinKey,
  pickableEchoes,
  switchEquippedEchoSkin,
  switchMainEchoSkin,
  withPhantomSkin,
} from "../../src/echoes/phantomSkins";
import { getEchoIdentityKey } from "../../src/utils/echoIdentity";
import { echoOrSkinMatches, echoSearchText } from "../../src/utils/echoNameSearch";
import { buildScannerData } from "../../src/scanner/scannerData";
import { scannerIcons } from "../../src/scanner/scannerAssets";

const phantoms = Object.values(mainEchoesData).filter((echo) => echo.name.startsWith("Phantom"));
// Keys are named after the echo in places, so compare without them.
const actionsOf = (key: string) => (mainEchoesData[key].actions ?? []).map((action) => ({ ...action, label: "" }));
const buffsOf = (key: string) =>
  getMainEchoBuffs(mainEchoesData[key]).map((buff) => ({ ...buff, key: buff.key === key ? "own" : buff.key }));

describe("Phantom echo data", () => {
  it("finds a regular version for every Phantom", () => {
    expect(phantoms.length).toBeGreaterThanOrEqual(42);
    for (const echo of phantoms) {
      expect(isPhantomSkin(echo.key), echo.key).toBe(true);
      expect(isPhantomSkin(baseEchoKey(echo.key)), echo.key).toBe(false);
    }
    // Two Phantoms never share a regular version.
    expect(new Set(phantoms.map((echo) => baseEchoKey(echo.key))).size).toBe(phantoms.length);
  });

  it.each(phantoms.map((echo) => echo.key))("%s has the same game data as its regular version", (key) => {
    const base = baseEchoKey(key);
    expect(mainEchoesData[key].class).toBe(mainEchoesData[base].class);
    expect([...mainEchoesData[key].sets].sort()).toEqual([...mainEchoesData[base].sets].sort());
    expect(mainEchoesData[key].details).toBe(mainEchoesData[base].details);
    expect(actionsOf(key)).toEqual(actionsOf(base));
    expect(buffsOf(key)).toEqual(buffsOf(base));
  });

  it("stays in the published scanner files, for installed copies of Wavescan", () => {
    const published = buildScannerData().echoes;
    const icons = scannerIcons().echoIcons;
    for (const { key, name } of phantoms) {
      expect(published[key]?.name).toBe(name);
      expect(Boolean(icons.icons[key] || icons.skipped[key]), key).toBe(true);
    }
  });
});

describe("skin keys", () => {
  it("switches between versions, including Kronaclaw's differently named one", () => {
    expect(baseEchoKey("PhantomCrownless")).toBe("Crownless");
    expect(baseEchoKey("PhantomKronaclaw")).toBe("ReminiscenceKronaclaw");
    expect(withPhantomSkin("ReminiscenceKronaclaw", true)).toBe("PhantomKronaclaw");
    expect(withPhantomSkin("PhantomCrownless", false)).toBe("Crownless");
    expect(withPhantomSkin("PhantomCrownless", true)).toBe("PhantomCrownless");
    expect(otherSkinKey("Crownless")).toBe("PhantomCrownless");
  });

  it("leaves echoes without a skin, unknown keys and enemies alone", () => {
    expect(hasPhantomSkin("BellBorneGeochelone")).toBe(false);
    expect(withPhantomSkin("BellBorneGeochelone", true)).toBe("BellBorneGeochelone");
    expect(baseEchoKey("phantomDreamless")).toBe("phantomDreamless");
    expect(baseEchoKey(null)).toBeNull();
    expect(isSameEcho(null, null)).toBe(false);
    expect(isSameEcho("Crownless", "NightmareCrownless")).toBe(false);
  });

  it("drops a repeat of the same echo in another skin", () => {
    expect(dedupeEchoKeys(["PhantomCrownless", "Dreamless", "Crownless"])).toEqual(["PhantomCrownless", "Dreamless"]);
  });

  it("matches owned echoes whatever their skin", () => {
    const echo = { echo: "Crownless", echoSet: "HavocEclipse", type: 4, rank: 5, stat: "ATK" };
    expect(getEchoIdentityKey({ ...echo, echo: "PhantomCrownless" })).toBe(getEchoIdentityKey(echo));
    expect(getEchoIdentityKey({ ...echo, echo: "Dreamless" })).not.toBe(getEchoIdentityKey(echo));
  });
});

describe("pickers", () => {
  it("offers each echo once", () => {
    const keys = pickableEchoes().map((echo) => echo.key);
    expect(keys.some(isPhantomSkin)).toBe(false);
    expect(keys).toHaveLength(Object.keys(mainEchoesData).length - phantoms.length);
  });

  it("offers the chosen Phantom in place of its regular version", () => {
    const keys = pickableEchoes("PhantomCrownless").map((echo) => echo.key);
    expect(keys).toContain("PhantomCrownless");
    expect(keys).not.toContain("Crownless");
  });

  it("finds echoes with a skin by searching for Phantom", () => {
    expect(echoOrSkinMatches("Crownless", "phantom")).toBe(true);
    expect(echoOrSkinMatches("BellBorneGeochelone", "phantom")).toBe(false);
    expect(echoSearchText("Crownless", "Crownless")).toContain("Phantom: Crownless");
  });

  it("keeps using optimizer settings saved under the Phantom version", () => {
    const saved = { PhantomCrownless: { buffs: {} } };
    expect(optimizerMainEchoKey("Crownless", saved)).toBe("PhantomCrownless");
    expect(optimizerMainEchoKey("Crownless", { ...saved, Crownless: { buffs: {} } })).toBe("Crownless");
    expect(optimizerMainEchoKey("Crownless", undefined)).toBe("Crownless");
  });
});

describe("switching a main echo's skin", () => {
  const on = { isEnabled: true, stacks: 0 };

  it("carries over buff settings saved under the echo's own key", () => {
    expect(switchMainEchoSkin({ echo: "Crownless", buffs: { Crownless: on } }, "PhantomCrownless")).toEqual({
      echo: "PhantomCrownless",
      buffs: { PhantomCrownless: on },
    });
  });

  it("replaces an older setting, unless asked to keep it", () => {
    const mainEcho = { echo: "Crownless", buffs: { Crownless: on, PhantomCrownless: { isEnabled: false } } };
    expect(switchMainEchoSkin(mainEcho, "PhantomCrownless").buffs?.PhantomCrownless.isEnabled).toBe(true);
    expect(switchMainEchoSkin(mainEcho, "PhantomCrownless", { keepExisting: true }).buffs).toBeUndefined();
    // Off (nothing saved) stays off, even with an older "on" for the other version.
    const off = { echo: "Crownless", buffs: { PhantomCrownless: on } };
    expect(switchMainEchoSkin(off, "PhantomCrownless").buffs?.PhantomCrownless.isEnabled).toBe(false);
  });

  it("copies nothing for a different echo", () => {
    expect(switchMainEchoSkin({ echo: "Crownless", buffs: { Crownless: on } }, "Dreamless")).toEqual({ echo: "Dreamless" });
  });

  it("follows the echo into every character and build using it as their main", () => {
    const wearing = () => ({
      echoes: { 0: { echoId: "a", echo: null }, 1: { echoId: "b" } },
      mainEcho: { echo: "Crownless", rank: 5, buffs: { Crownless: on } },
    });
    const characters: Record<string, any> = {
      Anna: { ...wearing(), builds: [{ id: "1", ...wearing() }] },
      // Wears it in another slot, so its own main echo is untouched.
      Lupa: { echoes: { 0: { echoId: "c" }, 1: { echoId: "a" } }, mainEcho: { echo: "Crownless", buffs: {} } },
    };
    switchEquippedEchoSkin(characters, "a", "PhantomCrownless");
    for (const record of [characters.Anna, characters.Anna.builds[0]]) {
      expect(record.mainEcho).toMatchObject({ echo: "PhantomCrownless", rank: 5, buffs: { PhantomCrownless: on } });
      expect(record.echoes[0]).toEqual({ echoId: "a", echo: null });
    }
    expect(characters.Lupa.mainEcho.echo).toBe("Crownless");
  });
});

describe("matchOwnedEchoes", () => {
  const identity = (echo: { echo?: unknown }) => baseEchoKey(String(echo.echo));

  it("updates the skin of an owned echo scanned with another one", () => {
    const scan = { echo: "PhantomCrownless" };
    expect(matchOwnedEchoes([scan], [{ echoId: "a", echo: "Crownless" }], identity).get(scan)).toEqual({
      echoId: "a",
      skinUpdate: { echoId: "a", echo: "PhantomCrownless" },
    });
  });

  it("pairs same-skin copies first when both versions are owned", () => {
    const phantom = { echo: "PhantomCrownless" };
    const regular = { echo: "Crownless" };
    const owned = [{ echoId: "a", echo: "Crownless" }, { echoId: "b", echo: "PhantomCrownless" }];
    const matches = matchOwnedEchoes([phantom, regular], owned, identity);
    expect(matches.get(phantom)).toEqual({ echoId: "b", skinUpdate: null });
    expect(matches.get(regular)).toEqual({ echoId: "a", skinUpdate: null });
  });
});
