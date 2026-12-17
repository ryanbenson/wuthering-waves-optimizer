import { describe, expect, it } from "vitest";
import { buildCharacterCalculationContext, type TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";

// #801: echo attack values per echo rank, checked against the game's.
const enemyConfig: TeamEnemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };

async function echoDamage(mainEcho: string, key: string, mainEchoRank: number): Promise<number> {
  const built = await buildCharacterCalculationContext("Carlotta", {}, enemyConfig);
  const attack = resolveRotationActionToAttackData(
    { id: "a1", order: 0, count: 1, type: "echoAttacks", key, mainEcho, mainEchoRank },
    built.chosenChar,
    built.characterLevel,
  );
  built.context.rotationsList = [{ id: "r1", name: "r1", duration: 10, order: 0, attacks: [attack] }];
  return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage as number;
}

describe("echo attack values per rank (#801)", () => {
  it("Hecate's Crescent Servants use the game's current values (rank 5: 45.59%)", async () => {
    const rank1 = await echoDamage("Hecate", "CrescentServantsDMG", 1);
    expect(rank1).toBeGreaterThan(0);
    expect((await echoDamage("Hecate", "CrescentServantsDMG", 5)) / rank1).toBeCloseTo(45.59 / 25.33, 6);
    expect((await echoDamage("Hecate", "CrescentServantsDMG", 4)) / rank1).toBeCloseTo(40.53 / 25.33, 6);
  });

  it("Capitaneus deals 118.80% + 4 × 59.40% at rank 5", async () => {
    const rank1 = await echoDamage("Capitaneus", "CapitaneusDMG", 1);
    expect((await echoDamage("Capitaneus", "CapitaneusDMG", 5)) / rank1).toBeCloseTo((118.8 + 4 * 59.4) / (66 + 4 * 33), 6);
  });

  it("a rank 1 echo uses its own rank 1 value, not rank 2's (Lioness of Glory: 106.40%)", async () => {
    const rank1 = await echoDamage("LionessofGlory", "LionessofGloryBlastDMG", 1);
    expect((await echoDamage("LionessofGlory", "LionessofGloryBlastDMG", 2)) / rank1).toBeCloseTo(127.68 / 106.4, 6);
  });

  it("Glommoth's rank 3 damage is a number (it was \"/212.80%\")", async () => {
    const rank3 = await echoDamage("Glommoth", "GlommothStomp", 3);
    expect(Number.isFinite(rank3) && rank3 > 0).toBe(true);
    expect(rank3 / (await echoDamage("Glommoth", "GlommothStomp", 1))).toBeCloseTo(212.8 / 152, 6);
  });

  it("Suhsin's Hsin-only hits use the game's values (rank 5: 8.20% × 5 + 232.56%)", async () => {
    const rank1 = await echoDamage("ReminiscenceSuhsintheInevitable", "HsinCastDMG", 1);
    expect((await echoDamage("ReminiscenceSuhsintheInevitable", "HsinCastDMG", 5)) / rank1).toBeCloseTo((8.2 * 5 + 232.56) / (4.56 * 5 + 129.2), 6);
  });
});
