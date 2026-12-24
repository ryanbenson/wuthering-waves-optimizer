import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { flushPromises } from "@vue/test-utils";
import { render } from "@testing-library/vue";
import CalculatorWeapons from "../../src/components/CalculatorWeapons.vue";
import WorkspaceWeaponPanel from "../../src/components/characterWorkspace/WorkspaceWeaponPanel.vue";
import { useCharacterStore } from "../../src/stores/character";

// Weapons load on demand; each test decides when each one arrives.
const pending = vi.hoisted(() => new Map<string, (weapon: unknown) => void>());
vi.mock("../../src/weapons/weapons", async (original) => ({
  ...(await original<object>()),
  getWeaponByName: (_type: string, key: string) => new Promise((resolve) => pending.set(key, resolve)),
}));

const weapon = (attack: number) => ({
  info: { passiveData: [] },
  data: {},
  getWeaponDataByLevel: () => ({ attack, modifier: null, modifierValue: null }),
});

describe.each([
  ["classic", CalculatorWeapons],
  ["v3", WorkspaceWeaponPanel],
])("weapon loading (%s)", (_name, component) => {
  let store: ReturnType<typeof useCharacterStore>;

  beforeEach(() => {
    pending.clear();
    setActivePinia(createPinia());
    store = useCharacterStore();
  });

  function mountWith(key: string | null) {
    store.characters = { Camellya: { weapon: key } } as never;
    const { emitted } = render(component as any, {
      props: { character: "Camellya", weaponType: "Swords" },
      global: {
        directives: { tooltip: {} },
        stubs: {
          AppRichSelect: true, CalculatorWeaponsPassive: true, CalculatorWeaponBrowser: true,
          WorkspaceWeaponBrowser: true, WorkspaceWeaponPreview: true, AppHoverZoomAvatar: true,
        },
      },
    });
    const last = (event: string) => (emitted()[event] as unknown[][] | undefined)?.at(-1)?.[0];
    return { isLoading: () => last("weapon-loading"), attack: () => (last("update-weapon") as { attack: number }).attack };
  }

  it("reports loading until the weapon has arrived", async () => {
    const panel = mountWith("A");
    await flushPromises();
    expect(panel.isLoading()).toBe(true);
    pending.get("A")!(weapon(500));
    await flushPromises();
    expect(panel.isLoading()).toBe(false);
    expect(panel.attack()).toBe(500);
  });

  it("finishes loading with no weapon", async () => {
    const none = mountWith(null);
    await flushPromises();
    expect(none.isLoading()).toBe(false);
  });

  it("finishes loading with a weapon that can't be found", async () => {
    const missing = mountWith("Gone");
    await flushPromises();
    pending.get("Gone")!(undefined);
    await flushPromises();
    expect(missing.isLoading()).toBe(false);
  });

  it("ignores a weapon that arrives after a newer choice", async () => {
    const panel = mountWith("A");
    await flushPromises();
    store.setCharacterData("Camellya", { weapon: "B" });
    await flushPromises();
    pending.get("B")!(weapon(600));
    await flushPromises();
    pending.get("A")!(weapon(500));
    await flushPromises();
    expect(panel.attack()).toBe(600);
    expect(panel.isLoading()).toBe(false);
  });
});
