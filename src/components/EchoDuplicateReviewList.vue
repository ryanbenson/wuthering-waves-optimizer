<template>
  <h2 class="text-xl font-bold mb-2">{{ t("echoes.duplicates.title") }}</h2>
  <p class="mb-4 text-sm opacity-80">
    {{ t("echoes.duplicates.intro") }}
  </p>
  <div class="space-y-3 max-h-[60vh] overflow-y-auto">
    <label
      v-for="item in items"
      :key="item.index"
      class="flex gap-3 items-start p-3 rounded-lg border border-base-300 cursor-pointer hover:bg-base-200">
      <input
        type="checkbox"
        class="checkbox checkbox-sm mt-5"
        v-model="item.selected" />
      <div
        class="echo__item__image rounded-full border border-solid neutral-content size-14 shrink-0 bg-cover bg-center"
        :class="getRankBorderClass(item.echo.rank)"
        :style="{
          backgroundImage: `url(${getEchoImage(item.echo)})`,
        }"></div>
      <div class="flex-1 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="font-semibold"
            :class="getRankTextClass(item.echo.rank)">
            {{ getEchoDisplayName(item.echo) }}
          </span>
          <span class="badge badge-sm badge-primary">
            {{ t("echoes.costOption", { n: item.echo.type }) }}
          </span>
          <img
            v-if="item.echo.echoSet"
            :src="getEchoSetIconByType(item.echo.echoSet)"
            class="size-5 rounded-full"
            :alt="setDisplayName(item.echo.echoSet, getEchoSetLabelByType(item.echo.echoSet))" />
          <span
            v-if="item.isDuplicate"
            class="badge badge-sm badge-warning">
            {{ t("echoes.duplicates.possible") }}
          </span>
          <span v-if="item.skinUpdate && !item.selected" class="badge badge-sm badge-info" data-test-duplicate-skin>
            {{ t("echoes.duplicates.skinUpdate") }}
          </span>
          <span v-if="!item.isDuplicate" class="badge badge-sm badge-success">
            {{ t("echoes.duplicates.new") }}
          </span>
        </div>
        <div
          v-if="item.echo.stat"
          class="mt-1 text-sm flex items-center gap-2">
          <img
            :src="getSubStatIconByType(item.echo.stat)"
            class="size-5" />
          <span>
            {{ t("echoes.duplicates.main", { stat: echoStatText(item.echo.stat) }) }}
          </span>
          <span v-if="item.echo.echoSet" class="opacity-70">
            · {{ setDisplayName(item.echo.echoSet, getEchoSetLabelByType(item.echo.echoSet)) }}
          </span>
        </div>
        <div
          v-if="getEchoSubstatLabels(item.echo).length"
          class="mt-2 pt-2 border-t border-base-300 text-sm flex flex-wrap gap-x-3 gap-y-1 opacity-90">
          <span
            v-for="(sub, subIndex) in getEchoSubstatLabels(item.echo)"
            :key="subIndex"
            class="inline-flex items-center gap-1">
            <img v-if="sub.icon" :src="sub.icon" class="size-4" />
            {{ sub.label }}
          </span>
        </div>
      </div>
    </label>
  </div>
  <div class="modal-action flex-wrap">
    <button type="button" class="btn" @click="emit('cancel')">{{ t("common.cancel") }}</button>
    <template v-if="inventoryOnly">
      <button
        type="button"
        class="btn btn-primary"
        :disabled="!canConfirmReview"
        @click="emit('confirm')">
        {{ selectedCount || !canConfirmReview ? t("echoes.duplicates.saveSelected", { n: selectedCount }) : t("echoes.duplicates.updateSkins") }}
      </button>
    </template>
    <template v-else>
      <button
        type="button"
        class="btn btn-secondary"
        @click="emit('applyToCharacterOnly')">
        {{ t("echoes.duplicates.applyOnly") }}
      </button>
      <button
        type="button"
        class="btn btn-primary"
        :disabled="!canConfirmReview"
        @click="emit('confirm')">
        {{ t("echoes.duplicates.saveApply", { n: selectedCount }) }}
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { echoStatText } from "../i18n/ui/labels";
import { formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { echoDisplayName, setDisplayName } from "../i18n/displayNames";
import { computed } from "vue";
import {
  getEchoSetIconByType,
  getEchoSetLabelByType,
  getSubStatIconByType,
} from "../echoes/stats";
import { getEchoData } from "../echoes/index";
import type { MappedEcho } from "../echoes/parsedEchoMapping";
import type { DuplicateReviewItem } from "../composables/useEchoDuplicateReview";

const { t } = useUiText();

const props = defineProps<{
  items: DuplicateReviewItem[];
  inventoryOnly: boolean;
  canConfirmReview: boolean;
}>();

const selectedCount = computed(() => props.items.filter((item) => item.selected).length);

const emit = defineEmits<{
  cancel: [];
  confirm: [];
  applyToCharacterOnly: [];
}>();

const DEFAULT_ECHO_IMAGE =
  "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/monsters.png";

function getEchoDisplayName(echo: MappedEcho) {
  if (!echo.echo) {
    return t("echoes.duplicates.unknownEcho");
  }
  // In the chosen language (#783).
  return echoDisplayName(echo.echo, getEchoData(echo.echo)?.name ?? echo.echo);
}

function getEchoImage(echo: MappedEcho) {
  if (!echo.echo) {
    return DEFAULT_ECHO_IMAGE;
  }
  return getEchoData(echo.echo)?.image ?? DEFAULT_ECHO_IMAGE;
}

function getRankBorderClass(rank: number) {
  if (rank === 5) return "border-amber-300";
  if (rank === 4) return "border-violet-600";
  if (rank === 3) return "border-blue-500";
  if (rank === 2) return "border-green-500";
  return "";
}

function getRankTextClass(rank: number) {
  if (rank === 5) return "text-amber-300";
  if (rank === 4) return "text-violet-600";
  if (rank === 3) return "text-blue-500";
  if (rank === 2) return "text-green-500";
  return "";
}

function formatSubStatDisplay(
  type: string | null,
  value: number | null,
): { label: string; icon: string } | null {
  if (!type || value === null || value === undefined) {
    return null;
  }
  const name = echoStatText(type) || type;
  const label = type.includes("FLAT") ? `${name} ${formatPlain(value)}` : `${name} ${formatPlain(value)}%`;
  return {
    label,
    icon: getSubStatIconByType(type),
  };
}

function getEchoSubstatLabels(echo: MappedEcho) {
  return [
    formatSubStatDisplay(echo.echoSubStatsType1, echo.echoSubStatsValue1),
    formatSubStatDisplay(echo.echoSubStatsType2, echo.echoSubStatsValue2),
    formatSubStatDisplay(echo.echoSubStatsType3, echo.echoSubStatsValue3),
    formatSubStatDisplay(echo.echoSubStatsType4, echo.echoSubStatsValue4),
    formatSubStatDisplay(echo.echoSubStatsType5, echo.echoSubStatsValue5),
  ].filter((sub): sub is { label: string; icon: string } => Boolean(sub));
}
</script>
