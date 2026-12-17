import { computed, type Ref } from "vue";
import { storeToRefs } from "pinia";
import { useSettingsStore } from "../stores/settings";
import {
  isRotationOpen,
  resolveDetailTab,
  withDetailTab,
  withRotationsOpen,
  type DetailTab,
} from "../calculator/liveResultPanelMemory";

/**
 * Per-character Full breakdown memory (#734): the open tab, and which
 * rotations are open in the Rotations tab. Writes the whole next config via
 * `setConfig`, like usePinnedAttacks.ts.
 */
export function useLiveResultPanelMemory(character: Ref<string>) {
  const settingsStore = useSettingsStore();
  const { config } = storeToRefs(settingsStore);

  const activeTab = computed(() => resolveDetailTab(config.value, character.value));

  function setActiveTab(tab: DetailTab) {
    if (!character.value || tab === activeTab.value) return;
    settingsStore.setConfig(withDetailTab(config.value, character.value, tab));
  }

  function rotationOpen(rotationId: string, defaults: { isFirst: boolean; targetRotationId: string | null }) {
    return isRotationOpen(config.value, character.value, rotationId, defaults);
  }

  function setRotationsOpen(rotationIds: string[], open: boolean) {
    if (!character.value || rotationIds.length === 0) return;
    settingsStore.setConfig(withRotationsOpen(config.value, character.value, rotationIds, open));
  }

  return { activeTab, setActiveTab, rotationOpen, setRotationsOpen };
}
