/**
 * Shared post-parse pipeline for both echo import entry points
 * (CalculatorEchoImporter.vue's Discord-bot-image flow and
 * EchoScannerModal.vue's screen-scan flow): map parsed rows, detect exact
 * inventory duplicates, and — when there's anything to review — hold that
 * review state until the caller confirms. Extracted so a fix to duplicate
 * detection or the save/apply logic can't drift between the two entry
 * points by only getting made in one of them.
 *
 * Vue-only glue around mapParsedEchoes/getEchoIdentityKey (pure) and the
 * character/inventory stores — no scanner- or parser-specific logic here,
 * both callers feed it the same ParsedEcho[] shape.
 */
import { computed, ref } from "vue";
import { matchOwnedEchoes, type SkinUpdate } from "../echoes/phantomSkins";
import { useEchoSkin } from "./useEchoSkin";
import { mapParsedEchoes, type MappedEcho, type ParsedEcho } from "../echoes/parsedEchoMapping";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { buildIdentityKeySet, getEchoIdentityKey } from "../utils/echoIdentity";

export type DuplicateReviewItem = {
  index: number;
  echo: MappedEcho;
  isDuplicate: boolean;
  /** The owned echo it matches has another Phantom skin and will switch to this one. */
  skinUpdate: SkinUpdate | null;
  selected: boolean;
};

export function useEchoDuplicateReview(options: {
  /** Re-read on every call rather than captured once, since callers pass these as prop-backed getters. */
  inventoryOnly: () => boolean;
  character: () => string;
  /** Called once an import/scan has been fully applied, with how many echoes were saved to the inventory — the caller closes its own modal in response. */
  onFinalized: (savedCount: number, skinCount: number) => void;
  /**
   * Whether an owned echo takes the imported one's Phantom skin (ADR 0071).
   * Only for sources that read the echo's name; build cards guess it from
   * the picture.
   */
  updatesSkins?: boolean;
}) {
  const characterStore = useCharacterStore();
  const inventoryStore = useInventoryStore();
  const { setInventoryEchoSkin } = useEchoSkin();

  const isReviewingDuplicates = ref(false);
  const duplicateReviewItems = ref<DuplicateReviewItem[]>([]);
  /** Every parsed slot, in card order — the review items leave out empty slots, but applying to the character must keep positions. */
  const reviewEchoes = ref<MappedEcho[]>([]);
  /** Unselected echoes still update their skin; a selected one is added as its own copy instead. */
  const pendingSkinUpdates = computed(() =>
    duplicateReviewItems.value.flatMap((item) => (item.skinUpdate && !item.selected ? [item.skinUpdate] : [])),
  );
  const canConfirmReview = computed(
    () => duplicateReviewItems.value.some((item) => item.selected) || pendingSkinUpdates.value.length > 0,
  );

  function resetDuplicateReview() {
    isReviewingDuplicates.value = false;
    duplicateReviewItems.value = [];
    reviewEchoes.value = [];
  }

  function isExactInventoryMatch(echo: MappedEcho, inventoryKeys: Set<string>) {
    if (!echo.echo) {
      return false;
    }
    return inventoryKeys.has(getEchoIdentityKey(echo));
  }

  async function saveSelectedToInventory(
    echoes: MappedEcho[],
    inventoryEchoIndexes: Set<number>,
  ) {
    let savedCount = 0;
    for (const index of inventoryEchoIndexes) {
      const echo = echoes[index];
      if (!echo?.echoId) {
        continue;
      }
      await inventoryStore.saveEcho(echo);
      savedCount++;
    }
    return savedCount;
  }

  async function finalizeImport(
    echoes: MappedEcho[],
    inventoryEchoIndexes: Set<number> | null,
    skinCount = 0,
  ) {
    if (options.inventoryOnly()) {
      const savedCount = inventoryEchoIndexes
        ? await saveSelectedToInventory(echoes, inventoryEchoIndexes)
        : 0;
      options.onFinalized(savedCount, skinCount);
      return;
    }

    const character = options.character();
    const characterEchoes = echoes.map((echo, index) => {
      if (inventoryEchoIndexes && !inventoryEchoIndexes.has(index)) {
        return { ...echo, echoId: null };
      }
      return echo;
    });

    await characterStore.setCharacterEchoes(character, {});
    await characterStore.setCharacterEchoes(character, characterEchoes);
    await characterStore.setCharacterData(character, { echoPresetId: null });
    await inventoryStore.deleteEquippedPreset(character);
    await inventoryStore.removeCharacterFromAllEquipped(character);

    let savedCount = 0;
    if (inventoryEchoIndexes) {
      for (const index of inventoryEchoIndexes) {
        const echo = characterEchoes[index];
        if (!echo?.echoId) {
          continue;
        }
        await inventoryStore.saveEcho(echo);
        savedCount++;
        const equippedData: Record<string, number> = {};
        equippedData[character] = index;
        await inventoryStore.setEquippedData(echo.echoId, equippedData);
      }
    }

    options.onFinalized(savedCount, skinCount);
  }

  async function handleApplyToCharacterOnly() {
    await finalizeImport(reviewEchoes.value, new Set());
  }

  async function handleConfirmDuplicateReview() {
    if (!canConfirmReview.value) {
      return;
    }
    const skinUpdates = pendingSkinUpdates.value;
    for (const { echoId, echo } of skinUpdates) {
      setInventoryEchoSkin(echoId, echo);
    }
    const inventoryEchoIndexes = new Set(
      duplicateReviewItems.value
        .filter((item) => item.selected)
        .map((item) => item.index),
    );
    await finalizeImport(reviewEchoes.value, inventoryEchoIndexes, skinUpdates.length);
  }

  async function handleEchoesParsed(
    echoData: ParsedEcho[],
    isSavingToInventory: boolean,
  ) {
    const saveToInventory = options.inventoryOnly() || isSavingToInventory;
    const echoes = mapParsedEchoes(echoData, saveToInventory);

    if (!saveToInventory) {
      await finalizeImport(echoes, null);
      return;
    }

    const inventoryKeys = buildIdentityKeySet(inventoryStore.echoes);
    const matches = options.updatesSkins
      ? matchOwnedEchoes(echoes.filter((echo) => echo.echoId && echo.echo), inventoryStore.echoes, getEchoIdentityKey)
      : null;
    // Empty slots (no echoId — see mapParsedEchoes) have nothing to review or save.
    const reviewItems: DuplicateReviewItem[] = echoes.flatMap((echo, index) => {
      if (!echo.echoId) {
        return [];
      }
      const isDuplicate = isExactInventoryMatch(echo, inventoryKeys);
      return [{ index, echo, isDuplicate, skinUpdate: matches?.get(echo)?.skinUpdate ?? null, selected: !isDuplicate }];
    });

    const hasDuplicates = reviewItems.some((item) => item.isDuplicate);
    if (!hasDuplicates) {
      await finalizeImport(echoes, new Set(echoes.map((_, index) => index)));
      return;
    }

    duplicateReviewItems.value = reviewItems;
    reviewEchoes.value = echoes;
    isReviewingDuplicates.value = true;
  }

  return {
    isReviewingDuplicates,
    duplicateReviewItems,
    canConfirmReview,
    resetDuplicateReview,
    handleEchoesParsed,
    handleConfirmDuplicateReview,
    handleApplyToCharacterOnly,
  };
}
