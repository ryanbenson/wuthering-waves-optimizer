<template>
  <div
    class="flex flex-col gap-1 rounded-box p-2 border"
    :class="attention ? 'border-warning/50 bg-warning/5' : 'border-base-300'"
    :data-test-scan-result="candidate.id">
    <div class="flex flex-wrap items-center gap-1">
      <span
        class="badge badge-sm badge-ghost font-mono"
        v-tooltip="t('scanners.result.captureOrder')">
        #{{ candidate.captureIndex }}
      </span>
      <span v-if="!candidate.slot.echo" class="badge badge-sm badge-warning">
        {{ t("echoes.duplicates.unknownEcho") }}
      </span>
      <template v-else-if="attention">
        <span v-if="candidate.confidence.name === 'low'" class="badge badge-sm badge-warning">
          {{ t("scanners.result.checkName") }}
        </span>
        <span v-if="candidate.confidence.cost === 'low'" class="badge badge-sm badge-warning">
          {{ t("scanners.result.checkCost") }}
        </span>
        <span v-if="candidate.confidence.set === 'low'" class="badge badge-sm badge-warning">
          {{ t("scanners.result.checkSet") }}
        </span>
        <span v-if="candidate.confidence.mainStat === 'low'" class="badge badge-sm badge-warning">
          {{ t("scanners.result.checkMainStat") }}
        </span>
        <span
          v-if="candidate.confidence.substats.some((c) => c === 'low')"
          class="badge badge-sm badge-warning">
          {{ t("scanners.result.checkSubstats") }}
        </span>
      </template>
      <span v-if="reviewed" class="badge badge-sm badge-success badge-outline">
        {{ t("scanners.result.looksRight") }}
      </span>
      <span v-if="inInventory" class="badge badge-sm badge-info badge-outline">
        {{ t("scanners.result.inInventory") }}
      </span>
      <div class="ml-auto flex gap-1">
        <button
          v-if="candidate.slot.echo && hasLowConfidence(candidate)"
          type="button"
          class="btn btn-xs"
          :class="reviewed ? 'btn-ghost' : 'btn-success btn-outline'"
          @click="emit('toggle-reviewed')">
          {{ reviewed ? t("scanners.result.undo") : t("scanners.result.looksRight") }}
        </button>
        <button
          v-if="candidate.panelPreviewUrl"
          type="button"
          class="btn btn-xs btn-ghost"
          :aria-expanded="showCapture"
          @click="showCapture = !showCapture">
          {{ showCapture ? t("scanners.result.hideCapture") : t("scanners.result.showCapture") }}
        </button>
      </div>
    </div>

    <div class="flex gap-2 items-start">
      <div class="flex-1 min-w-0">
        <InventoryEchoTile
          v-bind="tileProps"
          hide-inventory-actions
          :hide-edit="!inventoryOnly"
          :delete-label="t('scanners.result.remove')"
          :delete-tooltip="t('scanners.result.removeTip')"
          @edit="emit('edit')"
          @delete="emit('remove')" />
      </div>
      <button
        v-if="showCapture && candidate.panelPreviewUrl"
        type="button"
        class="shrink-0 cursor-zoom-in"
        v-tooltip="t('scanners.result.fullSize')"
        @click="emit('open-capture')">
        <img
          :src="candidate.panelPreviewUrl"
          class="max-h-[280px] w-auto object-contain rounded border border-base-300"
          :alt="t('scanners.result.captureTitle', { n: candidate.captureIndex })" />
      </button>
    </div>

    <details v-if="attention" class="text-xs opacity-70">
      <summary class="cursor-pointer">{{ t("scanners.result.ocrText") }}</summary>
      <pre class="whitespace-pre-wrap bg-base-200 rounded p-2 mt-1">{{
        candidate.rawHeaderText
      }}
---
{{ candidate.rawStatsText }}</pre>
    </details>

    <EchoScannerResultDebug v-if="candidate.debugCrops?.length" :candidate="candidate" />
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
/**
 * One scanned echo in EchoScannerCapture.vue's results grid: capture
 * number, review flags, the normal InventoryEchoTile, and the in-game
 * panel capture to check it against. Review state ("Looks right",
 * "already in inventory") is owned by the parent — see src/scanner/review.ts.
 */
import { computed, ref } from "vue";
import InventoryEchoTile from "./InventoryEchoTile.vue";
import { mapParsedEchoes } from "../echoes/parsedEchoMapping";
import { hasLowConfidence } from "../scanner/review";
import type { ScanCandidate } from "../scanner/types";
import EchoScannerResultDebug from "./EchoScannerResultDebug.vue";

const { t } = useUiText();

const props = defineProps<{
  candidate: ScanCandidate;
  /** Still flagged: parser flagged it and the user hasn't marked it "Looks right". */
  attention: boolean;
  reviewed: boolean;
  inInventory: boolean;
  inventoryOnly: boolean;
}>();

const emit = defineEmits<{
  edit: [];
  remove: [];
  "toggle-reviewed": [];
  "open-capture": [];
}>();

// Open by default on flagged echoes — those are the ones worth comparing.
const showCapture = ref(props.attention);

// Same shape as InventoryEchoesBrowser.vue's local echoCardBinder — feeds
// the same InventoryEchoTile.vue used everywhere else echoes are shown, so
// a scanned candidate looks identical to a normal inventory echo.
const tileProps = computed(() => {
  const [mapped] = mapParsedEchoes([props.candidate.slot], false);
  const str = (v: unknown) => (v == null ? "" : String(v));
  const numish = (v: unknown): number | string => (v == null ? 0 : (v as number | string));
  return {
    rank: mapped.rank ?? 5,
    type: str(mapped.type),
    echoId: props.candidate.id,
    echoSet: str(mapped.echoSet),
    stat: str(mapped.stat),
    echo: str(mapped.echo),
    echoSubStatsType1: str(mapped.echoSubStatsType1),
    echoSubStatsValue1: numish(mapped.echoSubStatsValue1),
    echoSubStatsType2: str(mapped.echoSubStatsType2),
    echoSubStatsValue2: numish(mapped.echoSubStatsValue2),
    echoSubStatsType3: str(mapped.echoSubStatsType3),
    echoSubStatsValue3: numish(mapped.echoSubStatsValue3),
    echoSubStatsType4: str(mapped.echoSubStatsType4),
    echoSubStatsValue4: numish(mapped.echoSubStatsValue4),
    echoSubStatsType5: str(mapped.echoSubStatsType5),
    echoSubStatsValue5: numish(mapped.echoSubStatsValue5),
  };
});
</script>
