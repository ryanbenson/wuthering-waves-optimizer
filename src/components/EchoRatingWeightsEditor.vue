<template>
  <AppModal
    id="modal-echo-rating-weights-editor"
    ref="modalRef"
    :title="
      mode === 'character'
        ? t('echoes.weights.titleCharacter', { name: characterDisplayName(characterId ?? '') })
        : t('echoes.weights.titleGlobal')
    "
    box-class="max-w-2xl"
    :lazy="false">
    <template #header-actions>
      <button class="btn btn-sm btn-ghost" @click="handleReset">
        {{ t("echoes.weights.resetToDefault") }}
      </button>
    </template>
    <p class="text-sm opacity-70 mb-6">
      {{
        mode === "character"
          ? t("echoes.weights.introCharacter", { name: characterDisplayName(characterId ?? "") })
          : t("echoes.weights.introGlobal")
      }}
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
      <div v-for="stat in subStatsList" :key="stat">
        <div class="flex justify-between items-baseline gap-2 text-xs mb-1">
          <span class="font-medium opacity-80">{{ echoStatText(stat) }}</span>
          <span class="tabular-nums opacity-70">{{ formatPlain(currentWeights[stat] ?? 1) }}</span>
        </div>
        <Range
          :id="`echo-rating-weight-${stat}`"
          :values="WEIGHT_VALUES"
          :default-value="currentWeights[stat] ?? 1"
          size="xs"
          show-ticks
          @update-value="handleWeightChange(stat, $event)" />
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { echoStatText } from "../i18n/ui/labels";
import { formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { characterDisplayName } from "../i18n/displayNames";
import { ref, computed } from "vue";
import { subStats } from "../echoes/stats";
import { clampSubstatWeight } from "../echoes/rating";
import { useSettingsStore } from "../stores/settings";
import { useCharacterStore } from "../stores/character";
import { useConfirm } from "../composables/useConfirm";
import Range from "./input/Range.vue";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

const WEIGHT_VALUES = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
const subStatsList = subStats;

const settingsStore = useSettingsStore();
const characterStore = useCharacterStore();

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
const mode = ref<"global" | "character">("global");
const characterId = ref<string | null>(null);

const currentWeights = computed(() => {
  if (mode.value === "character" && characterId.value) {
    return characterStore.getCharacterSubstatWeights(characterId.value);
  }
  return settingsStore.echoRatingWeights;
});

function handleWeightChange(stat: string, value: number) {
  const clamped = clampSubstatWeight(value);
  const updated = { ...currentWeights.value, [stat]: clamped };
  if (mode.value === "character" && characterId.value) {
    characterStore.setCharacterSubstatWeights(characterId.value, updated);
  } else {
    settingsStore.setEchoRatingWeights(updated);
  }
}

const { confirm } = useConfirm();

async function handleReset() {
  const message =
    mode.value === "character" && characterId.value
      ? t("echoes.weights.resetCharacter", { name: characterDisplayName(characterId.value) })
      : t("echoes.weights.resetGlobal");
  const confirmed = await confirm(message, {
    title: t("echoes.weights.resetTitle"),
    confirmLabel: t("common.reset"),
    variant: "warning",
  });
  if (!confirmed) {
    return;
  }
  if (mode.value === "character" && characterId.value) {
    characterStore.resetCharacterSubstatWeights(characterId.value);
  } else {
    settingsStore.resetEchoRatingWeights();
  }
}

function triggerOpenModal(
  options: { mode: "global" | "character"; characterId?: string | null } = {
    mode: "global",
  },
) {
  mode.value = options.mode;
  characterId.value = options.characterId ?? null;
  modalRef.value?.triggerOpenModal();
}
function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });
</script>
