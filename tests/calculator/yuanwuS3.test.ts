import { describe, expect, it } from "vitest";
import { calcDamages } from "../../src/calculator/attacks";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";

async function thunderWedgeDamage(s3Enabled: boolean, flatDef: number) {
  const characters = {
    Yuanwu: {
      talents: { skill: 1 },
      resonanceChains: { SequenceNode3UpholderofIntegrity: { isEnabled: s3Enabled } },
      echoes: [{ echoSubStatsType1: "DEF_FLAT", echoSubStatsValue1: flatDef }],
    },
  };
  const { context, baseDef } = await buildCharacterCalculationContext("Yuanwu", characters, {
    enemyLevel: 90,
    enemyResist: 0.1,
    enemyType: "Calamity",
  });
  const { skillAttacks } = calcDamages(context);
  const damageFor = (key: string) =>
    skillAttacks.find((attack: { key: string }) => attack.key === key).damage;
  return {
    baseDef,
    coordinated: damageFor("ThunderWedgeCoordinatedAttackDMG"),
    detonation: damageFor("ThunderWedgeDetonationDMG"),
  };
}

describe("Yuanwu Sequence Node 3 (#366)", () => {
  it.each([0, 70])("adds 20% of total DEF only to coordinated hits with %i flat DEF", async (flatDef) => {
    const withoutS3 = await thunderWedgeDamage(false, flatDef);
    const withS3 = await thunderWedgeDamage(true, flatDef);
    const totalDef = withoutS3.baseDef + flatDef;
    const { defenseModifier, resistValue } = withoutS3.coordinated.totalDamageContext;
    const damageFactor = defenseModifier * resistValue;

    expect(withoutS3.coordinated.totalDamage).toBeCloseTo(totalDef * 0.04 * damageFactor, 6);
    expect(withS3.coordinated.totalDamage).toBeCloseTo(totalDef * 0.24 * damageFactor, 6);
    expect(withoutS3.detonation.totalDamage).toBeGreaterThan(0);
    expect(withS3.detonation.totalDamage).toBe(withoutS3.detonation.totalDamage);
  });
});
