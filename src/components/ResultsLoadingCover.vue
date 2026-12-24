<template>
  <div class="relative" :aria-busy="!areResultsReady">
    <div :class="{ invisible: !areResultsReady }" data-test-results-content>
      <slot />
    </div>
    <div
      v-if="!areResultsReady"
      class="results-spinner absolute inset-x-0 top-8 flex justify-center"
      role="status"
      :aria-label="t('results.loading')"
      data-test-results-spinner>
      <span class="loading loading-spinner loading-md" aria-hidden="true"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
// Hides results until the open build's numbers are final (#836). The content
// keeps its space, so nothing jumps or loses its scroll position.
import { useUiText } from "../i18n/ui";
import { useResultsReady } from "../composables/useBuildReady";

defineOptions({ name: "ResultsLoadingCover" });

const { t } = useUiText();
const areResultsReady = useResultsReady();
</script>

<style scoped>
/* Fades in after 150ms so short waits don't flash it. The delay is in CSS
   because rendering a build blocks the main thread: a timer fires too late. */
.results-spinner {
  animation: results-spinner-in 100ms linear 150ms both;
}
@keyframes results-spinner-in {
  from {
    opacity: 0;
  }
}
</style>
