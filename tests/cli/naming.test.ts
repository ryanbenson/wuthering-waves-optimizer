import { describe, expect, it } from "vitest";
import { toCharacterKey, toEchoKey, toEnemyKey } from "../../cli/lib/naming";

describe("toCharacterKey", () => {
  it("drops apostrophes instead of splitting on them", () => {
    expect(toCharacterKey("Nightmare's Desire")).toBe("NightmaresDesire");
    expect(toCharacterKey("Bloodpact\u2019s Pledge")).toBe("BloodpactsPledge");
  });

  it("still splits on spaces and punctuation", () => {
    expect(toCharacterKey("Lux & Umbra")).toBe("LuxUmbra");
    expect(toCharacterKey("Rime-Draped Sprouts")).toBe("RimeDrapedSprouts");
  });
});

describe("echo and enemy keys", () => {
  it("keep the existing apostrophe split so shipped keys stay stable", () => {
    expect(toEchoKey("Pilgrim's Shell")).toBe("PilgrimSShell");
    expect(toEnemyKey("Pilgrim's Shell")).toBe("pilgrimSShell");
  });
});
