<template>
  <details v-if="candidate.debugCrops?.length" class="text-xs opacity-70" open>
    <summary class="cursor-pointer">Debug: what each region actually captured</summary>
    <p v-if="candidate.substatSource !== 'columns'" class="badge badge-xs badge-info mt-2">
      Label/value columns came up short — used the
      {{ candidate.substatSource === "rows" ? "per-row" : "substat-block" }} fallback pass instead
    </p>

    <div v-if="candidate.debugFullFrame" class="relative inline-block mt-2 max-w-full">
      <img
        :src="candidate.debugFullFrame"
        class="block max-w-full border border-base-300"
        alt="Full frame with ROI boxes"
        @load="onDebugFrameLoad" />
      <div class="absolute inset-0 pointer-events-none">
        <div
          v-if="candidate.debugContentRect"
          class="absolute border border-info"
          :style="contentPercentStyle(candidate.debugContentRect)"></div>
        <div
          v-for="r in DEBUG_REGIONS"
          :key="r.key"
          class="absolute border border-dashed border-warning"
          :style="regionPercentStyle(r.region, debugFrame, candidate.debugContentRect)">
          <span class="absolute -top-3.5 left-0 text-[9px] leading-none bg-warning text-warning-content px-0.5 rounded-sm whitespace-nowrap">
            {{ r.label }}
          </span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 p-2 bg-base-200 rounded">
      <div v-for="crop in candidate.debugCrops" :key="crop.key" class="flex flex-col gap-1">
        <span class="font-semibold">{{ crop.label }}</span>
        <!--
          For setIcon specifically, show the matched reference icon
          right next to the captured crop — a direct side-by-side,
          not just a "Matched: <name>" label, so a bad match (or a
          still-off scale/crop) is visible at a glance instead of
          requiring a separate lookup of what that set's icon even
          looks like.
        -->
        <div v-if="crop.key === 'setIcon'" class="flex gap-1 items-start">
          <div class="flex flex-col gap-1 items-center">
            <img :src="crop.dataUrl" class="border border-base-300 bg-base-100 max-w-full" :alt="crop.label" />
            <span class="text-[9px] opacity-60">captured</span>
          </div>
          <div v-if="candidate.slot.set && echoSetImageMap[candidate.slot.set]" class="flex flex-col gap-1 items-center">
            <img
              :src="echoSetImageMap[candidate.slot.set]"
              class="border border-base-300 bg-base-100 max-w-full"
              :alt="`Reference: ${candidate.slot.set}`" />
            <span class="text-[9px] opacity-60">reference</span>
          </div>
        </div>
        <img v-else :src="crop.dataUrl" class="border border-base-300 bg-base-100 max-w-full" :alt="crop.label" />
        <span class="opacity-70 break-words">{{ crop.text || "(empty)" }}</span>
      </div>
    </div>
  </details>
</template>

<script setup lang="ts">
/**
 * Debug mode's view of one scanned echo (EchoScannerResultCard.vue): the full frame with
 * the scan boxes drawn on it, and the crop and text of each region. A developer tool, so
 * it stays English in every language (#784).
 */
import { ref } from "vue";
import { echoSetImageMap } from "../echoes/stats";
import { DEBUG_REGIONS, contentPercentStyle, regionPercentStyle } from "../scanner/layout";
import type { FrameSize, ScanCandidate } from "../scanner/types";

defineProps<{ candidate: ScanCandidate }>();

/** The debug full-frame snapshot's size (it keeps the capture's aspect), so the ROI boxes map onto any supported aspect — see layout.ts's regionForFrame. */
const debugFrame = ref<FrameSize>({ width: 16, height: 10 });
function onDebugFrameLoad(event: Event) {
  const img = event.target as HTMLImageElement;
  if (img.naturalWidth && img.naturalHeight) debugFrame.value = { width: img.naturalWidth, height: img.naturalHeight };
}
</script>
