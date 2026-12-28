import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { switchEquippedEchoSkin, switchMainEchoSkin, withPhantomSkin } from "../echoes/phantomSkins";
import type { EchoEditTarget } from "./useEchoEditFields";

/**
 * Switches an echo's Phantom skin (ADR 0071): the saved key, and for every
 * character and build wearing it as their main echo, that key and its buff
 * settings too. Stats don't change.
 */
export function useEchoSkin() {
  const characterStore = useCharacterStore();
  const inventoryStore = useInventoryStore();

  /** `echoKey` is the version to switch to. */
  function setInventoryEchoSkin(echoId: string, echoKey: string) {
    inventoryStore.patchEcho(echoId, { echo: echoKey });
    characterStore.$patch((state: { characters?: Record<string, any> }) => {
      switchEquippedEchoSkin(state.characters, echoId, echoKey);
    });
  }

  function setPhantomSkin(target: EchoEditTarget, currentKey: string, isOn: boolean) {
    const echoKey = withPhantomSkin(currentKey, isOn);
    if (echoKey === currentKey) return;
    if (target.context === "draft") {
      target.draft.echo = echoKey;
      return;
    }
    const character = target.context === "build" ? characterStore.characters?.[target.character] : null;
    const echoId =
      target.context === "inventory" ? target.echoId : (character?.echoes?.[target.index]?.echoId ?? null);
    if (echoId && inventoryStore.getEchoById(echoId)) {
      setInventoryEchoSkin(echoId, echoKey);
      return;
    }
    // An echo typed into a build's slot, not saved in the inventory.
    if (target.context !== "build") return;
    characterStore.setCharacterData(target.character, {
      echoes: { [target.index]: { echo: echoKey } },
      ...(target.index === 0 ? { mainEcho: switchMainEchoSkin(character?.mainEcho, echoKey) } : {}),
    });
  }

  return { setInventoryEchoSkin, setPhantomSkin };
}
