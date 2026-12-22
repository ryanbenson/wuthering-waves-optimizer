import { describe, it, expect } from "vitest";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";
import type { TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";

// Anna and Lucielle updated from the official 4.0 data (#827).
const enemyConfig: TeamEnemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };
const allTen = { normal: 10, skill: 10, liberation: 10, intro: 10, forte: 10, outro: 10 };

async function hit(
  characterKey: string,
  actionType: string,
  attackKey: string,
  config: Record<string, unknown> = {},
) {
  const built = await buildCharacterCalculationContext(
    characterKey,
    { [characterKey]: { talents: allTen, buffs: {}, resonanceChains: {}, ...config } },
    enemyConfig,
  );
  const action = { id: "a1", order: 0, type: actionType, key: attackKey, count: 1 };
  const resolvedAttack = resolveRotationActionToAttackData(action, built.chosenChar, built.characterLevel);
  built.context.rotationsList = [{ id: "r1", name: "r1", duration: 10, order: 0, attacks: [resolvedAttack] }];
  return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage as number;
}

describe("Anna (official 4.0)", () => {
  it("Sequence Node 3 raises Voracity: Evernight's multiplier by 80% too", async () => {
    const key = "ResonanceSkillVoracityEvernightDMG";
    const base = await hit("Anna", "forteCircuit", key);
    const s3 = await hit("Anna", "forteCircuit", key, {
      resonanceChains: { SequenceNode3FullMoonCrowned: { isEnabled: true } },
    });
    expect(base).toBeGreaterThan(0);
    expect(s3 / base).toBeCloseTo(1.8, 3);
  });

  it("Voracity: Eclipse gains 2% DMG Bonus per Bloodthirst consumed", async () => {
    const key = "ResonanceSkillVoracityEclipseDMG";
    const none = await hit("Anna", "forteCircuit", key);
    const full = await hit("Anna", "forteCircuit", key, {
      buffs: { ForteCircuitBloodthirstEclipse: { isEnabled: true, stacks: 100 } },
    });
    // +200% DMG Bonus on top of the build's own bonus
    expect(full).toBeGreaterThan(none * 1.5);
  });
});

describe("Lucielle (official 4.0)", () => {
  it("Sequence Node 1's extra hit is Tune Rupture DMG, and Sequence Node 4 raises it by 30%", async () => {
    const key = "SequenceNode1QuickDrawDuelDMG";
    const s1 = await hit("Lucielle", "basic", key, {
      resonanceChains: { SequenceNode1QuickDrawDuel: { isEnabled: true } },
    });
    const s4 = await hit("Lucielle", "basic", key, {
      resonanceChains: {
        SequenceNode1QuickDrawDuel: { isEnabled: true },
        SequenceNode4BeyondTheSunset: { isEnabled: true },
      },
    });
    expect(s1).toBeGreaterThan(0);
    expect(s4 / s1).toBeCloseTo(1.3, 3);
  });

  it("Sequence Node 6 raises Reel in the Big One's multiplier by 40%", async () => {
    const key = "ReelInTheBigOneDMG";
    const base = await hit("Lucielle", "liberation", key);
    const s6 = await hit("Lucielle", "liberation", key, {
      resonanceChains: { SequenceNode6WhatIBelieveIn: { isEnabled: true } },
    });
    // At least the 40% multiplier; its Energy Regen Crit DMG can only add more.
    expect(s6 / base).toBeGreaterThanOrEqual(1.4 - 1e-6);
  });
});
