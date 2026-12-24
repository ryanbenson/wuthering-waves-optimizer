<template>
  <AppModal
    ref="modalRef"
    :title="captureRef?.isShowingGuide ? t('scanners.modal.guideTitle') : t('scanners.modal.title')"
    box-class="max-w-6xl"
    :lazy="false"
    :before-close="confirmLeaveScan"
    @close="tidyUpAfterClose">
    <template #header-actions>
      <button
        v-if="!isReviewingDuplicates && captureRef?.isShowingGuide"
        type="button"
        class="btn btn-sm"
        @click="captureRef?.closeGuide()">
        {{ t("scanners.modal.gotIt") }}
      </button>
      <button
        v-if="!isReviewingDuplicates && captureRef?.canOpenGuide"
        type="button"
        class="btn btn-ghost btn-sm"
        @click="captureRef?.openGuide()">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="h-4 w-4 stroke-current">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"></path>
        </svg>
        {{ t("scanners.modal.howTo") }}
      </button>
    </template>
    <template v-if="hasOpened">
      <EchoScannerCapture
        v-show="!isReviewingDuplicates"
        ref="captureRef"
        inventory-only
        @echoes-parsed="handleEchoesParsed"></EchoScannerCapture>
      <EchoDuplicateReviewList
        v-if="isReviewingDuplicates"
        :items="duplicateReviewItems"
        inventory-only
        :can-confirm-review="canConfirmReview"
        @cancel="handleCancelDuplicateReview"
        @confirm="handleConfirmDuplicateReview"></EchoDuplicateReviewList>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { formatInt } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
/**
 * Standalone "Scan echoes" entry point — its own button, its own modal,
 * deliberately separate from CalculatorEchoImporter.vue's "Import echoes"
 * (Discord-bot-image) flow. They used to be two tabs inside one modal;
 * split apart on request, since most people looking for this kind of
 * feature look for something literally called a "scanner," not a tab
 * buried inside an unrelated import flow. Inventory-only by design (no
 * character prop, unlike CalculatorEchoImporter) — scanning your game
 * screen is naturally a "build up my inventory" action, not a
 * "assign echoes to this one character" action.
 *
 * Shares its actual duplicate-review/save logic with
 * CalculatorEchoImporter.vue via useEchoDuplicateReview +
 * EchoDuplicateReviewList — only the capture UI and entry point differ.
 */
import { ref } from "vue";
import AppModal from "./AppModal.vue";
import EchoScannerCapture from "./EchoScannerCapture.vue";
import EchoDuplicateReviewList from "./EchoDuplicateReviewList.vue";
import { useEchoDuplicateReview } from "../composables/useEchoDuplicateReview";
import { trackEvent } from "../utils/analytics";
import { useToast } from "../composables/useToast";
import { useConfirm } from "../composables/useConfirm";

const { t } = useUiText();

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
/**
 * Mounted on first open and then kept, closed or not (AppModal's body isn't lazy here),
 * so a scan being reviewed survives closing the window by mistake: reopening continues
 * it. Memory only, like the rest of the scan; a save or "Scan again" clears it.
 */
const hasOpened = ref(false);
const captureRef = ref<InstanceType<typeof EchoScannerCapture> | null>(null);

async function triggerOpenModal() {
  trackEvent("scanner-opened");
  hasOpened.value = true;
  await modalRef.value?.triggerOpenModal();
}

/**
 * EchoScannerCapture stays mounted while closed (see hasOpened), so every close has
 * to stop a capture that's still going itself — for a feature whose whole pitch is
 * "nothing keeps running once you're done," leaving a live screen-share stream active
 * behind a closed dialog would be exactly the wrong failure mode. Runs on AppModal's
 * `close` (✕, backdrop or Escape, after confirmLeaveScan) and on a programmatic close.
 * Safe to call more than once.
 */
function tidyUpAfterClose() {
  captureRef.value?.stopCapture();
  resetDuplicateReview();
}

/** Programmatic close (a save, or a confirmed Cancel on the duplicate review). */
function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
  tidyUpAfterClose();
}

const { ask } = useConfirm();

/**
 * AppModal asks this before a user close (✕, backdrop, Escape); the duplicate review's
 * Cancel asks it too. With unsaved results, ask first: Discard drops them, Keep and
 * close keeps them so opening the scanner again carries on the review, and Cancel (or
 * clicking away from the question) stays in the scan.
 */
async function confirmLeaveScan(): Promise<boolean> {
  const unsaved = captureRef.value?.unsavedCount() ?? 0;
  if (!unsaved) return true;
  const choice = await ask(
    t("scanners.modal.leave.body", { n: formatInt(unsaved) }, unsaved),
    {
      title: t("scanners.modal.leave.title"),
      discardLabel: t("common.discard"),
      cancelLabel: t("common.cancel"),
      confirmLabel: t("scanners.modal.leave.keep"),
    },
  );
  if (choice === "cancel") return false;
  if (choice === "discard") captureRef.value?.discardScan();
  return true;
}

const {
  isReviewingDuplicates,
  duplicateReviewItems,
  canConfirmReview,
  resetDuplicateReview,
  handleEchoesParsed,
  handleConfirmDuplicateReview,
} = useEchoDuplicateReview({
  inventoryOnly: () => true,
  character: () => "",
  onFinalized: handleFinalized,
  updatesSkins: true,
});

const { showToast } = useToast();

function finishedText(savedCount: number, skinCount: number) {
  const parts: string[] = [];
  if (savedCount) parts.push(t("scanners.modal.saved", { n: formatInt(savedCount) }, savedCount));
  if (skinCount) parts.push(t("scanners.modal.skins", { n: formatInt(skinCount) }, skinCount));
  return parts.length ? parts.join(" ") : t("scanners.modal.noneSaved");
}

function handleFinalized(savedCount: number, skinCount: number) {
  captureRef.value?.discardScan();
  triggerCloseModal();
  showToast(
    finishedText(savedCount, skinCount),
    savedCount || skinCount ? "success" : "info",
  );
}

async function handleCancelDuplicateReview() {
  if (await confirmLeaveScan()) triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });
</script>
