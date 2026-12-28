import { describe, it, expect } from "vitest";
import { buildCharacterCalculationContext } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";
import { normalizeOptimizerLoadout, optimize } from "../../src/calculator/optimizer";
import {
  applyLoadoutToCharacterData,
  buildOptimizerContextForCharacter,
  resolveOptimizerEchoBuffs,
} from "./support/optimizerFromStoredData";
import { rotations as annaRotations } from "../../src/characters/Anna/presets";
import type { TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";

// Anna and Lucielle updated from the official 4.0 data (#827).
const enemyConfig: TeamEnemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };
const allTen = { normal: 10, skill: 10, liberation: 10, intro: 10, forte: 10, outro: 10 };

async function hit(
  characterKey: string,
  actionType: string,
  attackKey: string,
  config: Record<string, unknown> = {},
  inventoryEchoes: any[] = [],
) {
  const built = await buildCharacterCalculationContext(
    characterKey,
    { [characterKey]: { talents: allTen, buffs: {}, resonanceChains: {}, ...config } },
    enemyConfig,
    inventoryEchoes,
  );
  const action = { id: "a1", order: 0, type: actionType, key: attackKey, count: 1 };
  const resolvedAttack = resolveRotationActionToAttackData(action, built.chosenChar, built.characterLevel);
  built.context.rotationsList = [{ id: "r1", name: "r1", duration: 10, order: 0, attacks: [resolvedAttack] }];
  return calcDamages(built.context).rotations[0].attacks[0].damage.totalDamage as number;
}

describe("Anna (official 4.0)", () => {
  it("every action of the Sub DPS rotation preset is one of her attacks and deals damage (#852)", async () => {
    const preset = annaRotations.find((rotation) => rotation.name === "Sub DPS rotation");
    const actions = preset!.data.actions as { type: string; key: string }[];
    expect(actions.map(({ type, key }) => `${type}/${key}`)).toEqual([
      "intro/ThornroseBloodriteDMG",
      "skill/ResonanceSkillRosetteVoracityDMG",
      "liberation/MoonlitKissDMG",
      "forteCircuit/ResonanceSkillPyreOfDesireDMG",
      "skill/ResonanceSkillVoracityThorncageDMG",
      "basic/BasicAttackCrescentMoonWaltzStage2DMG",
      "basic/BasicAttackCrescentMoonWaltzStage3DMG",
      "basic/BasicAttackCrescentMoonWaltzStage4DMG",
      "forteCircuit/ResonanceSkillVoracityEclipseDMG",
    ]);
    for (const { type, key } of actions) expect(await hit("Anna", type, key), key).toBeGreaterThan(0);
  });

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

  describe("Sequence Node 6's 2% DMG Bonus per Bloodthirst on Voracity: Eclipse (#833)", () => {
    const eclipse = "ResonanceSkillVoracityEclipseDMG";
    const forte = { ForteCircuitBloodthirstEclipse: { isEnabled: true, stacks: 100 } };
    const s6 = (stacks: number) => ({ SequenceNode6EvernightRevelryBloodthirst: { isEnabled: true, stacks } });

    // A bare Anna has no other DMG Bonus, so the ratio is exactly 1 + the bonus.
    it("adds 200% at 100 stacks and 100% at 50", async () => {
      const none = await hit("Anna", "forteCircuit", eclipse);
      expect(none).toBeGreaterThan(0);
      expect((await hit("Anna", "forteCircuit", eclipse, { resonanceChains: s6(100) })) / none).toBeCloseTo(3, 6);
      expect((await hit("Anna", "forteCircuit", eclipse, { resonanceChains: s6(50) })) / none).toBeCloseTo(2, 6);
    });

    it("adds to the Forte Circuit's own 200%", async () => {
      const none = await hit("Anna", "forteCircuit", eclipse);
      const both = await hit("Anna", "forteCircuit", eclipse, { buffs: forte, resonanceChains: s6(100) });
      expect(both / none).toBeCloseTo(5, 6);
    });

    it("leaves Voracity: Evernight alone", async () => {
      const evernight = "ResonanceSkillVoracityEvernightDMG";
      const none = await hit("Anna", "forteCircuit", evernight);
      const withS6 = await hit("Anna", "forteCircuit", evernight, { resonanceChains: s6(100) });
      expect(withS6).toBeCloseTo(none, 6);
    });

    it("scores the same in the optimizer as in the calculator", async () => {
      const mainEcho = "FallacyOfNoReturn";
      const costs: Array<[string, number]> = [
        [mainEcho, 4],
        ["BellBorneGeochelone", 3],
        ["ChasmGuardian", 3],
        ["RocksteadyGuardian", 1],
        ["Hoochief", 1],
      ];
      const loadout = costs.map(([echo, type], index) => ({
        echoId: `e${index}`,
        echo,
        type,
        rank: 5,
        stat: "ATK",
        echoSet: "RejuvenatingGlow",
      }));
      const compare = async (resonanceChains: Record<string, unknown>) => {
        const data = { talents: allTen, buffs: forte, resonanceChains, optimizer: { echoSetPassives: {} } };
        const context = await buildOptimizerContextForCharacter("Anna", data, enemyConfig, loadout);
        const echoBuffs = resolveOptimizerEchoBuffs("Anna", data, [mainEcho], context.talentData);
        const [best] = optimize(
          loadout as any[],
          context,
          [],
          1,
          [mainEcho],
          [],
          echoBuffs.echoSetPassiveBuffs,
          echoBuffs.mainEchoStats,
          `Attack:forteCircuitAttacks|${eclipse}`,
          "Normal",
        ) as any[];
        const equipped = applyLoadoutToCharacterData(data, normalizeOptimizerLoadout(best.loadout), echoBuffs);
        return { optimizer: best.targetValue as number, calculator: await hit("Anna", "forteCircuit", eclipse, equipped, loadout) };
      };
      const without = await compare({});
      const withS6 = await compare(s6(100));
      expect(withS6.optimizer).toBeGreaterThan(without.optimizer);
      expect(without.optimizer).toBeCloseTo(without.calculator, 4);
      expect(withS6.optimizer).toBeCloseTo(withS6.calculator, 4);
    });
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

  it("Sequence Node 5 gives Wave Chaser 0.25% DMG Bonus per 1% Energy Regen over 100%", async () => {
    const key = "BasicAttackWaveChaserStage1DMG";
    const customBuffs = { EnergyRegen: 40 };
    const none = await hit("Lucielle", "forteCircuit", key, { customBuffs });
    const s5 = await hit("Lucielle", "forteCircuit", key, {
      customBuffs,
      resonanceChains: { SequenceNode5UnspokenUnderstanding: { isEnabled: true } },
    });
    expect(none).toBeGreaterThan(0);
    expect(s5 / none).toBeCloseTo(1.1, 6);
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
