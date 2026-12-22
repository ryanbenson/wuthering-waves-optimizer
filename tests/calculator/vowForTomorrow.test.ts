import { describe, it, expect } from "vitest";
import { computeAdditionalBaseFromPassives } from "../../src/calculator/stats";
import { getEnabledAdditionalBasePassives } from "../../src/echoes/sets";

// Vow for Tomorrow 5-set: 0.01% All-Attribute DMG Bonus for every 0.1% of the
// wearer's (total) Energy Regen, up to 25%.
function vowBonus(energyRegen: number, isEnabled = true) {
  const passives = getEnabledAdditionalBasePassives(["Vow for Tomorrow 5 Set"], {
    VowforTomorrow5SetAllDMG: { isEnabled },
  });
  return computeAdditionalBaseFromPassives(passives, energyRegen).AllElementAttributeBonus ?? 0;
}

describe("Vow for Tomorrow 5 Set", () => {
  it("scales with total Energy Regen", () => {
    expect(vowBonus(2.0)).toBeCloseTo(0.2);
  });

  it("caps at 25% (reached at 250% Energy Regen)", () => {
    expect(vowBonus(2.5)).toBeCloseTo(0.25);
    expect(vowBonus(3.2)).toBeCloseTo(0.25);
  });

  it("does nothing while the set effect is not enabled", () => {
    expect(vowBonus(2.5, false)).toBe(0);
  });
});
