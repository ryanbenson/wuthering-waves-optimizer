import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";
import { useEquipOptimizerLoadout } from "../../src/composables/useEquipOptimizerLoadout";

const CHARACTER = "TestChar";

describe("useEquipOptimizerLoadout", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("equips the echoes, clears the preset and applies the run's echo buffs", async () => {
    const characterStore = useCharacterStore() as any;
    const inventoryStore = useInventoryStore() as any;
    characterStore.setCharacterData(CHARACTER, {
      echoPresetId: "preset-1",
      echoes: { 0: { echoId: "old" } },
      mainEcho: { echo: "LampylumenMyriad", buffs: { LampylumenMyriad: { isEnabled: false } } },
      optimizer: {
        mainEchoBuffs: { LampylumenMyriad: { buffs: { LampylumenMyriad: { isEnabled: true, stacks: 2 } } } },
        echoSetPassives: {},
      },
    });
    inventoryStore.$patch((state: any) => {
      state.equipped.old = { [CHARACTER]: 0 };
      state.equippedPresets[CHARACTER] = "preset-1";
    });

    const { equipOptimizerLoadout } = useEquipOptimizerLoadout();
    await equipOptimizerLoadout(CHARACTER, [
      { echo: "LampylumenMyriad", echoId: "main" },
      { echo: "Other", echoId: "second" },
    ]);

    const character = characterStore.characters[CHARACTER];
    expect(character.echoes[0].echoId).toBe("main");
    expect(character.echoes[1].echoId).toBe("second");
    expect(character.echoPresetId).toBeNull();
    expect(character.mainEcho.buffs.LampylumenMyriad).toEqual({ isEnabled: true, stacks: 2 });
    expect(inventoryStore.equipped.old?.[CHARACTER]).toBeUndefined();
    expect(inventoryStore.equipped.main[CHARACTER]).toBe(0);
    expect(inventoryStore.equipped.second[CHARACTER]).toBe(1);
    expect(inventoryStore.equippedPresets[CHARACTER]).toBeUndefined();
  });
});
