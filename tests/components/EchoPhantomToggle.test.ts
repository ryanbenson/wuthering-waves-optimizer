import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { fireEvent, render } from "@testing-library/vue";
import EchoPhantomToggle from "../../src/components/EchoPhantomToggle.vue";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

const on = { isEnabled: true, stacks: 0 };
const toggleOf = (container: Element) => container.querySelector("[data-test-echo-phantom-toggle]") as HTMLInputElement | null;
const mount = (props: Record<string, unknown>) =>
  render(EchoPhantomToggle, { props: props as any, global: { directives: { tooltip: {} } } });

describe("EchoPhantomToggle", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("shows nothing for an echo without a Phantom version", () => {
    const { container } = mount({ target: { context: "inventory", echoId: "a" }, echoKey: "BellBorneGeochelone" });
    expect(toggleOf(container)).toBeNull();
  });

  it("switches an inventory echo, and the build wearing it keeps its buff", async () => {
    const inventory = useInventoryStore();
    const characters = useCharacterStore();
    inventory.saveEcho({ echoId: "a", echo: "Crownless", stat: "ATK", locked: false });
    characters.characters = {
      Anna: { echoes: { 0: { echoId: "a" } }, mainEcho: { echo: "Crownless", rank: 5, buffs: { Crownless: on } } },
    } as never;
    const { container } = mount({ target: { context: "inventory", echoId: "a" }, echoKey: "Crownless" });
    expect(toggleOf(container)!.checked).toBe(false);
    await fireEvent.click(toggleOf(container)!);
    expect(inventory.getEchoById("a")).toMatchObject({ echoId: "a", echo: "PhantomCrownless", stat: "ATK" });
    expect(characters.characters.Anna.mainEcho).toMatchObject({ echo: "PhantomCrownless", buffs: { PhantomCrownless: on } });
  });

  it("switches an echo typed into a build's slot", async () => {
    const characters = useCharacterStore();
    characters.characters = {
      Anna: { echoes: { 0: { echo: "PhantomCrownless", echoId: null } }, mainEcho: { echo: "PhantomCrownless", buffs: { PhantomCrownless: on } } },
    } as never;
    const { container } = mount({ target: { context: "build", character: "Anna", index: 0 }, echoKey: "PhantomCrownless" });
    expect(toggleOf(container)!.checked).toBe(true);
    await fireEvent.click(toggleOf(container)!);
    expect(characters.characters.Anna.echoes[0].echo).toBe("Crownless");
    expect(characters.characters.Anna.mainEcho).toMatchObject({ echo: "Crownless", buffs: { Crownless: on } });
  });

  it("is disabled while the echo is locked", () => {
    const { container } = mount({ target: { context: "inventory", echoId: "a" }, echoKey: "Crownless", disabled: true });
    expect(toggleOf(container)!.disabled).toBe(true);
  });
});
