import { buildCharacterBuffUpdatesFromOptimizer, type LoadoutEcho } from "../calculator/syncOptimizerBuffs";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";

/**
 * Equips an optimizer result on `character`: its echoes in the slots (and the
 * `equipped` map), no preset, plus the main echo buff and set effects the run
 * used. Shared by the classic result card and the v3 spotlight.
 */
export function useEquipOptimizerLoadout() {
  const characterStore = useCharacterStore();
  const inventoryStore = useInventoryStore();

  async function equipOptimizerLoadout(character: string, loadout: LoadoutEcho[]) {
    characterStore.applyEchoLoadout(character, {
      echoIds: loadout.map((echo) => echo?.echoId),
      presetId: null,
      fillSlots: loadout.length,
    });

    const characterData = characterStore.characters[character] ?? {};
    const buffUpdates = buildCharacterBuffUpdatesFromOptimizer(
      characterData,
      loadout,
      (echoId) => inventoryStore.getEchoById(echoId)?.echo,
    );
    if (buffUpdates.mainEcho || buffUpdates.echoSetPassives) {
      await characterStore.setCharacterData(character, buffUpdates);
    }
  }

  return { equipOptimizerLoadout };
}
