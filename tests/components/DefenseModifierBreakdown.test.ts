import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import DefenseModifierBreakdown from "../../src/components/DefenseModifierBreakdown.vue";

const base = { charLevel: "90", enemyLevel: 90, enemyBaseDef: 1600, enemyDef: 3024, defReduction: 0 };
const text = (context: Record<string, unknown>) =>
  render(DefenseModifierBreakdown, { props: { context } }).container.textContent!.replace(/\s+/g, " ");

describe("DefenseModifierBreakdown (#791)", () => {
  it("shows the enemy's DEF and where it comes from", () => {
    const shown = text({ ...base, defIgnore: 0.2, defenseModifier: 0.386 });
    expect(shown).toContain("3,024");
    expect(shown).toContain("1,600");
    expect(shown).toContain("20");
    expect(shown).not.toContain("Ignores DEF");
  });

  it("says so when the hit ignores DEF", () => {
    const shown = text({ ...base, defIgnore: 1, defenseModifier: 1 });
    expect(shown).toContain("Ignores DEF");
    expect(shown).not.toContain("3,024");
  });
});
