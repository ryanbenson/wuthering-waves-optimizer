<template>
  <div class="echo-scanner">
    <template v-if="(status === 'idle' || status === 'error') && showGuide">
      <EchoScannerGuide />
    </template>

    <template v-else-if="status === 'idle' || status === 'error'">
      <p class="mb-2">
        {{ t("scanners.capture.intro") }}
      </p>
      <div role="alert" class="alert alert-info items-start mb-4 text-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="h-6 w-6 shrink-0 stroke-current">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div>
          <p class="font-semibold">{{ t("scanners.capture.privacyTitle") }}</p>
          <p class="opacity-90">
            {{ t("scanners.capture.privacyBody") }}
          </p>
        </div>
      </div>
      <ul class="list-disc list-inside ml-4 mb-4 text-sm opacity-80">
        <li>{{ t("scanners.capture.requirements") }}</li>
        <li>{{ t("scanners.capture.reviewFirst") }}</li>
        <li>{{ t("scanners.capture.flagged") }}</li>
      </ul>
      <div v-if="errorMessage" class="alert alert-error mb-4 text-sm">
        {{ errorMessage }}
      </div>
      <div class="form-control mb-1">
        <label class="label inline-flex justify-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            class="toggle toggle-sm toggle-primary"
            v-model="captureCueEnabled"
            data-test-scanner-beep-toggle />
          <span class="label-text">
            {{ t("scanners.capture.beep") }}
          </span>
        </label>
      </div>
      <div class="form-control mb-3">
        <label class="label inline-flex justify-start gap-2 cursor-pointer">
          <input type="checkbox" class="checkbox checkbox-sm" v-model="scanner.debugMode.value" />
          <span class="label-text">
            {{ t("scanners.capture.debug") }}
          </span>
        </label>
      </div>
      <div class="flex flex-wrap gap-3 items-center">
        <button class="btn btn-primary" @click="handleStartLive">
          {{ t("scanners.capture.shareScreen") }}
        </button>
        <button class="btn btn-secondary" @click="triggerFileSelect">
          {{ t("scanners.capture.uploadVideo") }}
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="video/*"
          class="hidden"
          @change="handleFileChange" />
      </div>
    </template>

    <template v-else-if="status === 'trimming'">
      <h2 class="text-xl font-bold mb-2">{{ t("scanners.capture.trim.title") }}</h2>
      <p class="mb-3 text-sm opacity-80">
        {{ t("scanners.capture.trim.body") }}
      </p>
      <p class="mb-3 text-xs opacity-60 flex items-center gap-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="h-3.5 w-3.5 shrink-0 stroke-current">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"></path>
        </svg>
        {{ t("scanners.capture.trim.local") }}
      </p>
      <div class="flex flex-col items-center gap-3">
        <div class="relative w-full max-w-md" :style="previewAspectStyle">
          <div
            ref="previewContainer"
            class="w-full h-full bg-base-300 rounded overflow-hidden"></div>
          <div v-if="scanner.debugMode.value" class="absolute inset-0 pointer-events-none">
            <div
              class="absolute border border-info"
              :style="contentPercentStyle(scanner.contentRect.value)"></div>
            <div
              v-for="r in scanner.debugRegions"
              :key="r.key"
              class="absolute border border-dashed border-warning"
              :style="regionOverlayStyle(r.region)">
              <span class="absolute -top-4 left-0 text-[10px] bg-warning text-warning-content px-1 rounded-sm whitespace-nowrap">
                {{ r.label }}
              </span>
            </div>
          </div>
        </div>

        <div class="w-full max-w-md form-control">
          <label class="label py-1">
            <span class="label-text">{{ t("scanners.capture.trim.start", { time: formatTime(trimStart) }) }}</span>
          </label>
          <input
            type="range"
            class="range range-xs"
            min="0"
            :max="videoDuration ?? 0"
            step="0.5"
            v-model.number="trimStart"
            @input="scanner.previewSeek(trimStart)" />
        </div>
        <div class="w-full max-w-md form-control">
          <label class="label py-1">
            <span class="label-text">{{ t("scanners.capture.trim.end", { time: formatTime(trimEnd) }) }}</span>
          </label>
          <input
            type="range"
            class="range range-xs"
            min="0"
            :max="videoDuration ?? 0"
            step="0.5"
            v-model.number="trimEnd"
            @input="scanner.previewSeek(trimEnd)" />
        </div>
        <div class="w-full max-w-md form-control">
          <label class="label py-1">
            <span class="label-text">{{ t("scanners.capture.trim.rate") }}</span>
          </label>
          <select class="select select-bordered select-sm" v-model.number="sampleFps">
            <option :value="1">{{ t("scanners.capture.trim.rate1") }}</option>
            <option :value="2">{{ t("scanners.capture.trim.rate2") }}</option>
            <option :value="4">{{ t("scanners.capture.trim.rate4") }}</option>
            <option :value="8">{{ t("scanners.capture.trim.rate8") }}</option>
          </select>
        </div>

        <div class="flex gap-2 justify-end w-full max-w-md">
          <button class="btn" @click="scanner.cancelVideo()">{{ t("common.cancel") }}</button>
          <button class="btn btn-primary" @click="handleStartVideoScan">
            {{ t("scanners.capture.trim.start2") }}
          </button>
        </div>
      </div>
    </template>

    <template v-else-if="status === 'starting' || status === 'running'">
      <div class="flex flex-col items-center gap-3">
        <div class="relative w-full max-w-md" :style="previewAspectStyle">
          <div
            ref="previewContainer"
            class="w-full h-full bg-base-300 rounded overflow-hidden"></div>
          <div v-if="scanner.debugMode.value" class="absolute inset-0 pointer-events-none">
            <div
              class="absolute border border-info"
              :style="contentPercentStyle(scanner.contentRect.value)"></div>
            <div
              v-for="r in scanner.debugRegions"
              :key="r.key"
              class="absolute border border-dashed border-warning"
              :style="regionOverlayStyle(r.region)">
              <span class="absolute -top-4 left-0 text-[10px] bg-warning text-warning-content px-1 rounded-sm whitespace-nowrap">
                {{ r.label }}
              </span>
            </div>
          </div>
        </div>
        <div v-if="unsupportedAspect" class="alert alert-warning text-sm">
          {{ t("scanners.capture.live.unsupportedAspect") }}
        </div>
        <div v-else-if="layoutMismatch" class="alert alert-warning text-sm">
          {{ t("scanners.capture.live.layoutMismatch") }}
        </div>
        <div class="stats shadow">
          <div class="stat place-items-center py-2 px-4">
            <div class="stat-title text-xs">{{ t("scanners.capture.live.scanned") }}</div>
            <div class="stat-value text-lg">{{ candidates.length }}</div>
          </div>
          <div class="stat place-items-center py-2 px-4">
            <div class="stat-title text-xs">{{ t("scanners.capture.live.duplicates") }}</div>
            <div class="stat-value text-lg">{{ duplicateCount }}</div>
          </div>
          <div class="stat place-items-center py-2 px-4">
            <div class="stat-title text-xs">{{ t("scanners.capture.live.needsReview") }}</div>
            <div class="stat-value text-lg">{{ reviewNeededCount }}</div>
          </div>
          <div class="stat place-items-center py-2 px-4">
            <div class="stat-title text-xs">{{ t("scanners.capture.live.skipped") }}</div>
            <div class="stat-value text-lg">{{ skippedCount }}</div>
          </div>
          <div class="stat place-items-center py-2 px-4">
            <div class="stat-title text-xs">{{ t("scanners.capture.live.reading") }}</div>
            <div class="stat-value text-lg">{{ pendingCount }}</div>
          </div>
        </div>
        <progress
          v-if="progress.total"
          class="progress progress-primary w-full max-w-md"
          :value="progress.current"
          :max="progress.total"></progress>
        <ul v-else class="steps steps-horizontal text-xs w-full max-w-md" data-test-scanner-rhythm>
          <li class="step step-primary">{{ t("scanners.capture.live.step1") }}</li>
          <li class="step step-primary">{{ t("scanners.capture.live.step2") }}</li>
          <li class="step step-primary">{{ t("scanners.capture.live.step3") }}</li>
          <li class="step">{{ t("scanners.capture.live.step4") }}</li>
        </ul>
        <p class="text-xs opacity-60 flex items-center gap-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            class="h-3.5 w-3.5 shrink-0 stroke-current">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"></path>
          </svg>
          {{ t("scanners.capture.live.local") }}
        </p>
        <button class="btn" @click="scanner.stop()">{{ t("scanners.capture.live.stop") }}</button>
        <EchoScannerTimings v-if="scanner.debugMode.value" :timings="timings" />
      </div>
    </template>

    <template v-else-if="status === 'stopped' || status === 'stopping'">
      <h2 class="text-xl font-bold mb-2">
        {{ t("scanners.capture.done.captured", { n: formatInt(capturedCount) }, capturedCount) }}
      </h2>
      <p v-if="status === 'stopping'" class="mb-4 flex items-center gap-2 text-sm">
        <span class="loading loading-spinner loading-sm"></span>
        {{ t("scanners.capture.done.stillReading", { n: formatInt(pendingCount) }, pendingCount) }}
      </p>
      <EchoScannerTimings v-if="scanner.debugMode.value" :timings="timings" class="mb-4" />
      <p v-if="!capturedCount && status === 'stopped'" class="mb-4 opacity-80">
        {{ t("scanners.capture.done.nothing") }}
      </p>
      <template v-else-if="capturedCount">
        <div role="tablist" class="tabs tabs-boxed tabs-sm mb-3 w-fit flex-wrap" data-test-scanner-filters>
          <button
            v-for="tab in filterTabs"
            :key="tab.key"
            type="button"
            role="tab"
            class="tab gap-1"
            :class="{ 'tab-active': activeFilter === tab.key }"
            :aria-selected="activeFilter === tab.key"
            @click="activeFilter = tab.key">
            {{ tab.label }}
            <span class="badge badge-sm" :class="tab.badgeClass">{{ tab.count }}</span>
          </button>
        </div>
        <div class="max-h-[60vh] overflow-y-auto mb-4">
          <div v-if="!resultItems.length" class="py-8 text-center text-sm opacity-80">
            <p class="mb-2">{{ emptyFilterMessage }}</p>
            <button type="button" class="btn btn-sm btn-ghost" @click="activeFilter = 'all'">
              {{ t("scanners.capture.done.showAll", { n: formatInt(summary.total) }) }}
            </button>
          </div>
          <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
            <template v-for="item in resultItems" :key="item.key">
              <EchoScannerSavedCard
                v-if="item.saved"
                :ref="(el) => setSavedCardEl(item.saved!.echoId, el)"
                :echo-id="item.saved.echoId"
                :capture-index="item.saved.candidate.captureIndex"
                :panel-preview-url="item.saved.candidate.panelPreviewUrl"
                :expanded="expandedEchoId === item.saved.echoId"
                @toggle-edit="toggleSavedEdit(item.saved!.echoId)"
                @delete="handleDeleteSaved(item.saved!.echoId)"
                @open-capture="openCapture(item.saved!.candidate)" />
              <EchoScannerResultCard
                v-else
                :candidate="item.candidate"
                :attention="stillNeedsAttention(item.candidate, reviewContext)"
                :reviewed="reviewedIds.has(item.candidate.id)"
                :in-inventory="inventoryIds.has(item.candidate.id)"
                :inventory-only="inventoryOnly"
                @edit="handleEditCandidate(item.candidate)"
                @remove="scanner.removeCandidate(item.candidate.id)"
                @toggle-reviewed="toggleReviewed(item.candidate.id)"
                @open-capture="openCapture(item.candidate)" />
            </template>
          </div>
        </div>
      </template>
      <p v-if="candidates.length && inventoryOnly" class="text-xs opacity-70 mb-2">
        {{ t("scanners.capture.done.editNote") }}
      </p>
      <div
        v-if="!inventoryOnly"
        class="flex gap-2 items-center justify-center">
        <div class="form-control mb-2" @click.stop>
          <label class="label inline-flex justify-start">
            <input
              type="checkbox"
              class="checkbox checkbox-sm"
              v-model="isSavingToInventory" />
            <span class="label-text ml-2 font-bold">{{ t("scanners.capture.done.saveToInventory") }}</span>
          </label>
        </div>
      </div>
      <ul
        v-if="candidates.length && willSaveToInventory"
        class="text-sm flex flex-wrap justify-end gap-x-4 gap-y-1 mb-2"
        data-test-scanner-save-summary>
        <li>
          <template v-for="(part, i) in countParts('newCount', summary.newCount)" :key="i"><strong v-if="part.slot">{{ formatInt(summary.newCount) }}</strong><template v-else>{{ part.text }}</template></template>
        </li>
        <li v-if="summary.inventoryCount" class="text-info">
          <template v-for="(part, i) in countParts('inventoryCount', summary.inventoryCount)" :key="i"><strong v-if="part.slot">{{ formatInt(summary.inventoryCount) }}</strong><template v-else>{{ part.text }}</template></template>
        </li>
        <li v-if="summary.attentionCount - summary.unknownCount > 0" class="text-warning">
          <template v-for="(part, i) in countParts('flaggedCount', summary.attentionCount - summary.unknownCount)" :key="i"><strong v-if="part.slot">{{ formatInt(summary.attentionCount - summary.unknownCount) }}</strong><template v-else>{{ part.text }}</template></template>
        </li>
        <li v-if="summary.unknownCount" class="text-warning">
          <template v-for="(part, i) in countParts('unknownCount', summary.unknownCount)" :key="i"><strong v-if="part.slot">{{ formatInt(summary.unknownCount) }}</strong><template v-else>{{ part.text }}</template></template>
        </li>
      </ul>
      <div class="flex gap-2 justify-end">
        <button class="btn" :disabled="status === 'stopping'" @click="handleRetry">{{ t("scanners.scanAgain") }}</button>
        <button
          class="btn btn-primary"
          :disabled="!candidates.length || status === 'stopping'"
          data-test-scanner-save
          @click="handleContinue">
          {{ continueLabel }}
        </button>
      </div>
    </template>

    <AppModal
      ref="captureModal"
      :title="openCaptureCandidate ? t('scanners.result.captureTitle', { n: openCaptureCandidate.captureIndex }) : ''"
      box-class="max-w-xl"
      :sheet="false"
      @close="openCaptureCandidate = null">
      <img
        v-if="openCaptureCandidate"
        :src="openCaptureCandidate.panelPreviewUrl"
        class="w-full h-auto max-h-[80vh] object-contain rounded"
        :alt="t('scanners.result.captureTitle', { n: openCaptureCandidate.captureIndex })" />
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { formatInt } from "../i18n/formatNumber";
import { messageParts } from "../i18n/ui/messageParts";
import { useUiText } from "../i18n/ui";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useEchoScanner } from "../composables/useEchoScanner";
import { mapParsedEchoes } from "../echoes/parsedEchoMapping";
import { useInventoryStore } from "../stores/inventory";
import { buildIdentityKeySet, getEchoIdentityKey } from "../utils/echoIdentity";
import { contentPercentStyle, regionPercentStyle } from "../scanner/layout";
import {
  filterCandidates,
  stillNeedsAttention,
  summarizeCandidates,
  type ReviewContext,
  type ReviewFilter,
} from "../scanner/review";
import EchoScannerTimings from "./EchoScannerTimings.vue";
import EchoScannerGuide from "./EchoScannerGuide.vue";
import EchoScannerResultCard from "./EchoScannerResultCard.vue";
import EchoScannerSavedCard from "./EchoScannerSavedCard.vue";
import AppModal from "./AppModal.vue";
import { useEchoInventory } from "../composables/useEchoInventory";
import { useConfirm } from "../composables/useConfirm";
import { useToast } from "../composables/useToast";
import type { FrameSize, RegionFrac, ScanCandidate } from "../scanner/types";

const { t } = useUiText();

const props = withDefaults(defineProps<{ inventoryOnly?: boolean }>(), {
  inventoryOnly: false,
});

const emit = defineEmits<{
  "echoes-parsed": [echoes: ScanCandidate["slot"][], saveToInventory: boolean];
}>();

const scanner = useEchoScanner();
const {
  status,
  errorMessage,
  candidates,
  duplicateCount,
  skippedCount,
  reviewNeededCount,
  progress,
  unsupportedAspect,
  layoutMismatch,
  previewVideoEl,
  videoDuration,
  pendingCount,
  timings,
} = scanner;

const fileInput = ref<HTMLInputElement | null>(null);
const previewContainer = ref<HTMLDivElement | null>(null);
const isSavingToInventory = ref(props.inventoryOnly);
const trimStart = ref(0);
const trimEnd = ref(0);
const sampleFps = ref(4);

// Watches both, not just previewVideoEl: the "trimming" and
// "starting"/"running" template branches each have their *own*
// `ref="previewContainer"` div (only one is ever mounted at a time, per
// status), so a video-upload session's trimming -> starting transition
// swaps previewContainer to a brand new DOM node while previewVideoEl's
// value stays exactly the same (same <video> element throughout that
// whole flow). A previewVideoEl-only watch never re-fires for that swap,
// so the video stayed attached to the old, now-unmounted div — the new
// container rendered blank until the *next* unrelated change happened to
// touch previewVideoEl. Live sharing never hit this (idle goes straight
// to starting/running, one container the whole time), which is why this
// only showed up for the video-upload path. Confirmed from a real report:
// the preview staying blank through video-upload scanning specifically.
watch([previewVideoEl, previewContainer], ([videoEl, container]) => {
  if (!container) return;
  container.replaceChildren();
  if (videoEl) {
    videoEl.style.width = "100%";
    videoEl.style.height = "100%";
    videoEl.style.objectFit = "contain";
    container.appendChild(videoEl);
  }
});

// A newly-opened video defaults to its full length trimmed.
watch(videoDuration, (duration) => {
  trimStart.value = 0;
  trimEnd.value = duration ?? 0;
});

/**
 * The preview video's own frame size: sizes the preview box to the
 * capture's aspect, and maps the debug ROI boxes onto the game's area
 * within it (layout.ts's regionForFrame, scanner.contentRect). 16:10 until
 * the video reports its size.
 */
const previewFrame = ref<FrameSize>({ width: 16, height: 10 });
watch(previewVideoEl, (videoEl, _, onCleanup) => {
  if (!videoEl) return;
  const sync = () => {
    if (videoEl.videoWidth && videoEl.videoHeight) {
      previewFrame.value = { width: videoEl.videoWidth, height: videoEl.videoHeight };
    }
  };
  sync();
  // "resize" fires when a live share's stream dimensions change (e.g. the game window is resized).
  videoEl.addEventListener("loadedmetadata", sync);
  videoEl.addEventListener("resize", sync);
  onCleanup(() => {
    videoEl.removeEventListener("loadedmetadata", sync);
    videoEl.removeEventListener("resize", sync);
  });
});
const previewAspectStyle = computed(() => ({
  aspectRatio: `${previewFrame.value.width} / ${previewFrame.value.height}`,
}));

/** The video preview fills its container exactly (object-fit: contain on a matching-aspect source), so a region's frame-mapped 0-1 fraction is already the right %. */
function regionOverlayStyle(region: RegionFrac) {
  return regionPercentStyle(region, previewFrame.value, scanner.contentRect.value);
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// --- Inline edit -----------------------------------------------------------

/**
 * Candidates the user clicked Edit on. saveCandidateNow saves each straight
 * to the inventory (EchoEditFields only edits a stored echo) and drops it
 * from `candidates`, so it isn't saved twice by the button below — this
 * keeps it on screen, at its capture position, as an inline editor
 * (EchoScannerSavedCard.vue). Editing inline rather than in
 * InventoryEchoEditPanel.vue's side panel, because that fixed panel can
 * never render above this component's own <dialog> (EchoScannerModal.vue):
 * showModal() puts the dialog in the browser's top layer.
 */
interface SavedScanEdit {
  echoId: string;
  candidate: ScanCandidate;
}
const savedEdits = ref<SavedScanEdit[]>([]);
/** One editor open at a time, same as the Echoes tab's tiles. */
const expandedEchoId = ref<string | null>(null);

const savedCardEls = new Map<string, HTMLElement>();
function setSavedCardEl(echoId: string, el: unknown) {
  const node = (el as { $el?: unknown } | null)?.$el;
  if (node instanceof HTMLElement) savedCardEls.set(echoId, node);
  else savedCardEls.delete(echoId);
}

async function expandSavedEdit(echoId: string) {
  expandedEchoId.value = echoId;
  await nextTick();
  // The results list scrolls inside its own max-h box; bring the opened editor into view.
  savedCardEls.get(echoId)?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
}

function toggleSavedEdit(echoId: string) {
  if (expandedEchoId.value === echoId) expandedEchoId.value = null;
  else void expandSavedEdit(echoId);
}

function handleEditCandidate(candidate: ScanCandidate) {
  if (!props.inventoryOnly) return;
  const echoId = scanner.saveCandidateNow(candidate.id);
  if (!echoId) return;
  savedEdits.value = [...savedEdits.value, { echoId, candidate }];
  void expandSavedEdit(echoId);
}

const { getEchoFlags, removeEchoFully } = useEchoInventory();
const { confirm } = useConfirm();
const { showToast } = useToast();

/** A save-summary line split around its count, which the template shows in bold. */
function countParts(key: string, n: number) {
  return messageParts((values) => t(`scanners.capture.done.${key}`, values, n), ["n"]);
}

/** It's a real inventory echo by now, so this is a real delete — same guard and confirm as InventoryEchoesBrowser.vue's removeEcho. */
async function handleDeleteSaved(echoId: string) {
  if (getEchoFlags(echoId).locked) {
    showToast(t("inventory.lockedNoDelete"), "warning");
    return;
  }
  const confirmed = await confirm(t("scanners.result.deleteConfirm"), {
    title: t("scanners.result.deleteTitle"),
    confirmLabel: t("inventory.delete"),
    variant: "error",
  });
  if (!confirmed) return;
  await removeEchoFully(echoId);
  savedEdits.value = savedEdits.value.filter((s) => s.echoId !== echoId);
  if (expandedEchoId.value === echoId) expandedEchoId.value = null;
}

function triggerFileSelect() {
  fileInput.value?.click();
}

async function handleStartLive() {
  await scanner.startLive();
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file) {
    void scanner.openVideo(file);
  }
  input.value = "";
}

async function handleStartVideoScan() {
  await scanner.startVideoScan({
    startSeconds: trimStart.value,
    endSeconds: trimEnd.value,
    fps: sampleFps.value,
  });
}

function handleRetry() {
  scanner.discard();
}

// Unsaved results live only in this tab: let the browser ask before a reload or
// closing the tab drops them.
function warnBeforeUnload(event: BeforeUnloadEvent) {
  if (!candidates.value.length) return;
  event.preventDefault();
  event.returnValue = "";
}
window.addEventListener("beforeunload", warnBeforeUnload);
onBeforeUnmount(() => window.removeEventListener("beforeunload", warnBeforeUnload));

// --- Guide ---------------------------------------------------------------

// Per-viewer convenience only (not user data): auto-open the guide the
// first time, then only on request. Storage can throw or be empty in a
// private window — the guide then just opens every time, which is fine.
const GUIDE_SEEN_KEY = "echoScanner.guideSeen";
const CAPTURE_CUE_KEY = "echoScanner.captureCue";

function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {
    // ignore — see above
  }
}

const showGuide = ref(!readFlag(GUIDE_SEEN_KEY));

function closeGuide() {
  showGuide.value = false;
  writeFlag(GUIDE_SEEN_KEY, true);
}

function openGuide() {
  showGuide.value = true;
}

/** The guide shows on the idle/error screen; the modal's header carries its title and buttons. */
const isShowingGuide = computed(() => (status.value === "idle" || status.value === "error") && showGuide.value);
const canOpenGuide = computed(() => (status.value === "idle" || status.value === "error") && !showGuide.value);

const captureCueEnabled = scanner.captureCueEnabled;
captureCueEnabled.value = readFlag(CAPTURE_CUE_KEY);
watch(captureCueEnabled, (enabled) => writeFlag(CAPTURE_CUE_KEY, enabled));

// --- Review --------------------------------------------------------------

const inventoryStore = useInventoryStore();
const inventoryKeys = computed(() => buildIdentityKeySet(inventoryStore.echoes));

/** Candidates whose exact echo is already saved — same rule as useEchoDuplicateReview's duplicate step. */
const inventoryIds = computed(() => {
  const ids = new Set<string>();
  for (const candidate of candidates.value) {
    if (!candidate.slot.echo) continue;
    const [mapped] = mapParsedEchoes([candidate.slot], false);
    if (inventoryKeys.value.has(getEchoIdentityKey(mapped))) ids.add(candidate.id);
  }
  return ids;
});

/** "Looks right" — UI-only, never changes a candidate's slot or confidence. */
const reviewedIds = ref(new Set<string>());

function toggleReviewed(id: string) {
  const next = new Set(reviewedIds.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  reviewedIds.value = next;
}

const reviewContext = computed<ReviewContext>(() => ({
  reviewedIds: reviewedIds.value,
  inventoryIds: inventoryIds.value,
}));

const summary = computed(() => summarizeCandidates(candidates.value, reviewContext.value));

const activeFilter = ref<ReviewFilter>("all");

// Land on "Needs attention" when a scan finishes with anything flagged.
watch(status, (next, previous) => {
  if (next !== "stopped" || previous === "stopped") return;
  reviewedIds.value = new Set();
  savedEdits.value = [];
  expandedEchoId.value = null;
  activeFilter.value = summary.value.attentionCount > 0 ? "attention" : "all";
});

const filterTabs = computed(() => [
  { key: "all" as const, label: t("scanners.capture.filter.all"), count: summary.value.total, badgeClass: "badge-ghost" },
  {
    key: "attention" as const,
    label: t("scanners.capture.filter.attention"),
    count: summary.value.attentionCount,
    badgeClass: summary.value.attentionCount ? "badge-warning" : "badge-ghost",
  },
  {
    key: "unknown" as const,
    label: t("echoes.duplicates.unknownEcho"),
    count: summary.value.unknownCount,
    badgeClass: summary.value.unknownCount ? "badge-warning" : "badge-ghost",
  },
  {
    key: "inventory" as const,
    label: t("scanners.result.inInventory"),
    count: summary.value.inventoryCount,
    badgeClass: summary.value.inventoryCount ? "badge-info" : "badge-ghost",
  },
]);

const filteredCandidates = computed(() =>
  filterCandidates(candidates.value, activeFilter.value, reviewContext.value),
);

/** Saved-from-edit echoes still in the inventory (one deleted elsewhere drops out). */
const liveSavedEdits = computed(() =>
  savedEdits.value.filter((s) => inventoryStore.getEchoById(s.echoId)),
);

const capturedCount = computed(() => candidates.value.length + liveSavedEdits.value.length);

/**
 * The grid's rows in capture order. Saved edits show under every filter —
 * they're no longer review candidates, and one shouldn't vanish from the
 * "Needs attention" view mid-edit just because Edit saved it.
 */
const resultItems = computed(() => {
  const items: Array<
    | { key: string; order: number; saved: SavedScanEdit; candidate?: undefined }
    | { key: string; order: number; saved?: undefined; candidate: ScanCandidate }
  > = [
    ...filteredCandidates.value.map((candidate) => ({
      key: `c:${candidate.id}`,
      order: candidate.captureIndex,
      candidate,
    })),
    ...liveSavedEdits.value.map((saved) => ({
      key: `s:${saved.echoId}`,
      order: saved.candidate.captureIndex,
      saved,
    })),
  ];
  return items.sort((a, b) => a.order - b.order);
});

const emptyFilterMessage = computed(() => {
  switch (activeFilter.value) {
    case "attention":
      return t("scanners.capture.filter.attentionEmpty");
    case "unknown":
      return t("scanners.capture.filter.unknownEmpty");
    case "inventory":
      return t("scanners.capture.filter.inventoryEmpty");
    default:
      return t("scanners.capture.filter.allEmpty");
  }
});

const captureModal = ref<InstanceType<typeof AppModal> | null>(null);
const openCaptureCandidate = ref<ScanCandidate | null>(null);

async function openCapture(candidate: ScanCandidate) {
  openCaptureCandidate.value = candidate;
  await captureModal.value?.triggerOpenModal();
}

// --- Save ----------------------------------------------------------------

const willSaveToInventory = computed(() => props.inventoryOnly || isSavingToInventory.value);

/** Says what the button will actually do: save straight away, or stop at the duplicate step first. */
const continueLabel = computed(() => {
  if (!willSaveToInventory.value) return t("scanners.capture.done.continue");
  const { total, inventoryCount } = summary.value;
  if (inventoryCount > 0) {
    return t("scanners.capture.done.reviewDuplicates", { n: formatInt(inventoryCount) }, inventoryCount);
  }
  return t("scanners.capture.done.save", { n: formatInt(total) }, total);
});

function handleContinue() {
  const slots = candidates.value.map((c) => c.slot);
  emit("echoes-parsed", slots, props.inventoryOnly || isSavingToInventory.value);
}

// EchoScannerModal keeps this component mounted while its window is closed, so a
// review survives a misclick; it calls these instead of relying on an unmount.
// Its header carries the guide's title and buttons.
defineExpose({
  stopCapture: () => scanner.abortIfActive(),
  discardScan: () => scanner.discard(),
  unsavedCount: () => candidates.value.length,
  openGuide,
  closeGuide,
  canOpenGuide,
  isShowingGuide,
});
</script>
