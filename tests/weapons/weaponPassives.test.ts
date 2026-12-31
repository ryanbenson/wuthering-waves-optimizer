import { describe, it, expect } from "vitest";
import {
  resolveWeaponPassiveInstance,
  aggregateWeaponPassiveStats,
  computeWeaponPassiveStats,
} from "../../src/weapons/weaponPassives";
import { getWeapon as getSolarFlame } from "../../src/weapons/Pistols/SolarFlame";
import { getWeapon as getCometFlare } from "../../src/weapons/Rectifiers/CometFlare";
import { getWeapon as getFreezeFrame } from "../../src/weapons/Rectifiers/FreezeFrame";
import { getWeapon as getCommandoOfConviction } from "../../src/weapons/Swords/CommandoOfConviction";

describe("resolveWeaponPassiveInstance", () => {
  it("returns zero value when disabled", () => {
    const result = resolveWeaponPassiveInstance(
      { key: "TestPassive", modifier: "ATK", modifierByRefinement: { "1": 0.1 } },
      { isEnabled: false },
      "1",
    );
    expect(result.value).toBe(0);
  });

  it("resolves a flat (non-stacking) passive by refinement", () => {
    const result = resolveWeaponPassiveInstance(
      { key: "TestPassive", modifier: "ATK", modifierByRefinement: { "1": 0.1, "2": 0.15 } },
      { isEnabled: true },
      "2",
    );
    expect(result.value).toBe(0.15);
    expect(result.stacks).toBe(0);
  });

  it("multiplies value by stacks for a stacked passive", () => {
    const result = resolveWeaponPassiveInstance(
      {
        key: "StackedPassive",
        modifier: "CritRate",
        hasStacks: true,
        modifierByRefinement: { "1": 0.05 },
      },
      { isEnabled: true, stacks: 3 },
      "1",
    );
    expect(result.valueBeforeStacks).toBe(0.05);
    expect(result.stacks).toBe(3);
    expect(result.value).toBeCloseTo(0.15);
  });

  it("returns zero when a stacked passive has zero stacks", () => {
    const result = resolveWeaponPassiveInstance(
      { key: "StackedPassive", modifier: "CritRate", hasStacks: true, modifierByRefinement: { "1": 0.05 } },
      { isEnabled: true, stacks: 0 },
      "1",
    );
    expect(result.value).toBe(0);
  });

  it("treats alwaysEnabled passives as enabled regardless of stored config", () => {
    const result = resolveWeaponPassiveInstance(
      { key: "AlwaysOn", modifier: "DEF", alwaysEnabled: true, modifierByRefinement: { "1": 0.2 } },
      undefined,
      "1",
    );
    expect(result.value).toBe(0.2);
  });
});

describe("aggregateWeaponPassiveStats", () => {
  it("sums resolved passives by stat", () => {
    const result = aggregateWeaponPassiveStats("SomeWeapon", [
      { key: "A", stat: "ATK", value: 0.1, stacks: 0, valueBeforeStacks: 0 },
      { key: "B", stat: "ATK", value: 0.05, stacks: 0, valueBeforeStacks: 0 },
      { key: "C", stat: "CritRate", value: 0.1, stacks: 0, valueBeforeStacks: 0 },
    ]);
    expect(result.ATK).toBeCloseTo(0.15);
    expect(result.CritRate).toBeCloseTo(0.1);
  });

  it("collects modifySpecificTalents into specificTalentBuffs", () => {
    const result = aggregateWeaponPassiveStats("SomeWeapon", [
      {
        key: "TalentBuff",
        stat: "modifySpecificTalents",
        value: [
          {
            modifySpecificTalents: ["skillDMGBonus"],
            modifier: "DMGBonus",
            modifierValueCalculated: 0.2,
          },
        ],
        stacks: 0,
        valueBeforeStacks: 0,
      },
    ]);
    expect(result.specificTalentBuffs).toEqual({ "skillDMGBonus:DMGBonus": 0.2 });
  });

  it("applies the Stringmaster special case", () => {
    const result = aggregateWeaponPassiveStats("Stringmaster", [
      { key: "StringmasterAllElementAttributeBonus", stat: "Glacio", value: 0.1, stacks: 0, valueBeforeStacks: 0 },
      { key: "StringmasterATK1", stat: "ATK", value: 0.3, stacks: 3, valueBeforeStacks: 0.1 },
      { key: "StringmasterATK2", stat: "ATK", value: 0.05, stacks: 0, valueBeforeStacks: 0 },
    ]);
    // (0.1 valueBeforeStacks + 0.05 secondPassiveValue) * 3 stacks
    expect(result.ATK).toBeCloseTo(0.45);
    expect(result.Glacio).toBe(0.1);
  });

  it("returns empty Stringmaster buffs when the first passive is missing", () => {
    const result = aggregateWeaponPassiveStats("Stringmaster", [
      { key: "StringmasterAllElementAttributeBonus", stat: "Glacio", value: 0.1, stacks: 0, valueBeforeStacks: 0 },
    ]);
    expect(result).toEqual({ Glacio: 0.1 });
  });
});

describe("computeWeaponPassiveStats", () => {
  it("resolves and aggregates in one call", () => {
    const result = computeWeaponPassiveStats(
      "SomeWeapon",
      [
        { key: "A", modifier: "ATK", modifierByRefinement: { "1": 0.1 } },
        { key: "B", modifier: "ATK", hasStacks: true, modifierByRefinement: { "1": 0.02 } },
      ],
      { A: { isEnabled: true }, B: { isEnabled: true, stacks: 2 } },
      "1",
    );
    expect(result.ATK).toBeCloseTo(0.14);
  });
});

describe("weapon values that were wrong (#862)", () => {
  const byRefinement = (info: { passiveData?: unknown }, key: string, stacks: number) =>
    ["1", "2", "3", "4", "5"].map((refinement) => {
      const passive = (info.passiveData as Array<{ key: string }>).find((p) => p.key === key)!;
      return Number(resolveWeaponPassiveInstance(passive, { isEnabled: true, stacks }, refinement).value.toFixed(4));
    });

  it("Solar Flame: ATK and Heavy Attack DMG stack up to 4 times", () => {
    const { info } = getSolarFlame();
    for (const key of ["OathofTideHuntersATK", "OathofTideHuntersHeavy"]) {
      expect(byRefinement(info, key, 1)).toEqual([0.022, 0.034, 0.047, 0.059, 0.072]);
      expect(byRefinement(info, key, 4)).toEqual([0.088, 0.136, 0.188, 0.236, 0.288]);
    }
    expect(info.passiveData.map((p: { maxStacks?: number }) => p.maxStacks)).toEqual([4, 4]);
  });

  it("Comet Flare: Healing Bonus stacks up to 3 times", () => {
    const { info } = getCometFlare();
    expect(byRefinement(info, "CometFlareHealingBonus", 1)).toEqual([0.03, 0.0375, 0.045, 0.0525, 0.06]);
    expect(byRefinement(info, "CometFlareHealingBonus", 3)).toEqual([0.09, 0.1125, 0.135, 0.1575, 0.18]);
  });

  it("Freeze Frame: rank 2 Glacio DMG Bonus is 37.5%", () => {
    const { info } = getFreezeFrame();
    expect(byRefinement(info, "FreezeFrameGlacioChafeDMGBonus", 0)).toEqual([0.3, 0.375, 0.45, 0.525, 0.6]);
  });

  it("Commando of Conviction: rank 4 ATK is 26.25%", () => {
    const { info } = getCommandoOfConviction();
    expect(byRefinement(info, "CommandoofConvictionATK", 0)).toEqual([0.15, 0.1875, 0.225, 0.2625, 0.3]);
  });
});
