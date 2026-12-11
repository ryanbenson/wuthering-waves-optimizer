import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { render, fireEvent } from "@testing-library/vue";
import { defineComponent, h, ref } from "vue";
import EnemySettingsPanel, { type EnemySettingsValue } from "../../src/components/EnemySettingsPanel.vue";
import { useSettingsStore } from "../../src/stores/settings";

/** Renders the panel with a live v-model, returning the latest value. */
function renderPanel(props: Record<string, unknown> = {}, initial: EnemySettingsValue = {}) {
  const value = ref<EnemySettingsValue>({ enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity", ...initial });
  const Host = defineComponent({
    setup: () => () =>
      h(EnemySettingsPanel, {
        ...props,
        modelValue: value.value,
        "onUpdate:modelValue": (next: EnemySettingsValue) => {
          value.value = next;
        },
      }),
  });
  return { ...render(Host), value };
}

const q = (container: Element, selector: string) => container.querySelector(selector) as HTMLInputElement;

describe("EnemySettingsPanel (#529)", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("offers 110 as a quick level", async () => {
    const { container, value } = renderPanel();
    await fireEvent.click(q(container, '[data-test-enemy-workspace-level-quickset="110"]'));
    expect(value.value.enemyLevel).toBe(110);
  });

  it("moves resistance in 10% steps", async () => {
    const { container, value } = renderPanel();
    const slider = q(container, "[data-test-enemy-workspace-resist-fallback-input]");
    expect(slider.step).toBe("10");
    await fireEvent.update(slider, "60");
    expect(value.value.enemyResist).toBe(0.6);
  });

  it("allows 16 Electro Flare stacks", () => {
    const { container } = renderPanel({ statusRelevance: { electroFlare: true } });
    expect(q(container, '[data-test-enemy-workspace-status-input="electroFlareStacks"]').max).toBe("16");
  });

  it("has no per-attribute mode outside a team", () => {
    const { container } = renderPanel();
    expect(container.querySelector("[data-test-enemy-workspace-per-attribute-toggle]")).toBeNull();
  });

  it("gives each teammate's attribute its own slider in per-attribute mode", async () => {
    const { container, value } = renderPanel({ teamElements: ["Glacio", "Fusion"], characterElement: "Glacio" });
    await fireEvent.click(q(container, "[data-test-enemy-workspace-per-attribute-toggle]"));
    // Seeded from the shared value, so no numbers change yet.
    expect(value.value.enemyResistByElement?.Fusion).toBe(0.1);
    expect(container.querySelectorAll("[data-test-enemy-workspace-resist-element-input]")).toHaveLength(2);
    await fireEvent.update(q(container, '[data-test-enemy-workspace-resist-element-input="Fusion"]'), "50");
    expect(value.value.enemyResistByElement).toMatchObject({ Glacio: 0.1, Fusion: 0.5 });
    expect(value.value.enemyResist).toBe(0.1);
  });

  it("seeds a mixed team's per-attribute resistances from the chosen enemy", async () => {
    useSettingsStore().config.recentEnemyKeys = ["scarAberrantNightmare"];
    const { container, value } = renderPanel({ teamElements: ["Glacio", "Fusion"], characterElement: "Glacio" });
    await fireEvent.click(q(container, '[data-test-enemy-workspace-recent="scarAberrantNightmare"]'));
    expect(value.value.enemyBrowserKey).toBe("scarAberrantNightmare");
    expect(value.value.enemyResistByElement).toMatchObject({ Glacio: 0.1, Fusion: 0.4 });
    // Both team attributes are editable on the chips; the rest show the enemy's values.
    expect(container.querySelector('[data-test-enemy-workspace-resist-active-input="Fusion"]')).not.toBeNull();
    expect(container.querySelector('[data-test-enemy-workspace-resist-value="Havoc"]')?.textContent).toContain("10%");
  });

  it("keeps one shared resistance for a single-attribute team", async () => {
    useSettingsStore().config.recentEnemyKeys = ["bellBorneGeochelone"];
    const { container, value } = renderPanel({ teamElements: ["Glacio"], characterElement: "Glacio" });
    await fireEvent.click(q(container, '[data-test-enemy-workspace-recent="bellBorneGeochelone"]'));
    expect(value.value.enemyResist).toBe(0.4);
    expect(value.value.enemyResistByElement).toBeNull();
  });

  it("shows status effects any teammate's kit uses", () => {
    const { container } = renderPanel({ teamElements: ["Aero"], statusRelevance: { aeroErosion: true } });
    expect(container.querySelector('[data-test-enemy-workspace-status-row="aeroErosionStacks"]')).not.toBeNull();
    expect(container.querySelector('[data-test-enemy-workspace-status-row="spectroFrazzleStacks"]')).toBeNull();
  });

  it("resets everything, including per-attribute resistance on a team", async () => {
    const { container, value } = renderPanel(
      { teamElements: ["Glacio", "Fusion"] },
      { enemyLevel: 50, enemyResistByElement: { Glacio: 0.3 }, aeroErosionStacks: 4 },
    );
    await fireEvent.click(q(container, "[data-test-enemy-workspace-reset]"));
    expect(value.value).toMatchObject({ enemyLevel: 90, enemyResist: 0.1, enemyResistByElement: null, aeroErosionStacks: 0 });
  });
});
