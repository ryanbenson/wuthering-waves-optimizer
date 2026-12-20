import { describe, it, expect } from "vitest";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";
import type { TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";

// Elemental Tune Break responses (Tune Rupture/Concord Response, Hack Response, ...)
// read their multiplier from a skill tree's level. They used to always read the
// Forte Circuit level; attacks marked `elementalTuneBreak: true` can name another
// tree in `talentRef` (Lucielle's responses moved to her Forte Circuit in the official 4.0 data).
const enemyConfig: TeamEnemyConfig = {
  enemyLevel: 90,
  enemyResist: 0.1,
  enemyType: "Calamity",
};

async function responseDamage(
  characterKey: string,
  actionType: string,
  attackKey: string,
  talents: Record<string, number>,
) {
  const built = await buildCharacterCalculationContext(
    characterKey,
    { [characterKey]: { talents } },
    enemyConfig,
  );
  const action = { id: "a1", order: 0, type: actionType, key: attackKey, count: 1 };
  const resolvedAttack = resolveRotationActionToAttackData(action, built.chosenChar, built.characterLevel);
  built.context.rotationsList = [
    { id: "r1", name: "r1", duration: 10, order: 0, attacks: [resolvedAttack] },
  ];
  return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage;
}

const allTen = { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 };

describe("elemental Tune Break talentRef", () => {
  it("levels Lucielle's Tune Rupture Response with her Forte Circuit (official 4.0 data)", async () => {
    const key = "TuneRuptureResponseChamberedRoundDMG";
    const maxed = await responseDamage("Lucielle", "forteCircuit", key, allTen);
    const lowIntro = await responseDamage("Lucielle", "forteCircuit", key, { ...allTen, intro: 1 });
    const lowForte = await responseDamage("Lucielle", "forteCircuit", key, { ...allTen, forte: 1 });

    expect(maxed).toBeGreaterThan(0);
    expect(lowIntro).toBeCloseTo(maxed);
    // 150.00% at level 1 vs 298.22% at level 10
    expect(lowForte / maxed).toBeCloseTo(150 / 298.22, 3);
  });

  it("defaults to the Forte Circuit level when talentRef is not set (Anna)", async () => {
    const key = "TuneRuptureResponseBloomOfVoracityDMG";
    const maxed = await responseDamage("Anna", "forteCircuit", key, allTen);
    const lowForte = await responseDamage("Anna", "forteCircuit", key, { ...allTen, forte: 1 });

    // 1136.23% at level 1 vs 2258.94% at level 10
    expect(lowForte / maxed).toBeCloseTo(1136.23 / 2258.94, 3);
  });
});
