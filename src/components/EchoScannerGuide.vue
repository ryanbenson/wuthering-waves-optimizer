<template>
  <div class="echo-scanner-guide" data-test-scanner-guide>
    <GuideContent v-if="guide" :sections="guide.sections" compact />
  </div>
</template>

<script setup lang="ts">
/**
 * The "How to scan" walkthrough on EchoScannerCapture.vue's intro screen. The copy is
 * the scan-echoes guide in src/content/guides/ (ADR 0055), so this and
 * /info/guides/scan-echoes never disagree. Text-first on purpose: screenshots of the game
 * would go stale with every game UI update. Keep in step with docs/scanner.md's "Using the
 * scanner" section. Its title and "Got it" sit in EchoScannerModal.vue's title bar.
 */
import { computed } from "vue";
import { useGuideText } from "../i18n/guides";
import GuideContent from "./guides/GuideContent.vue";

// In the chosen language (#784), from the same guide.
const { guide: localizedGuide } = useGuideText();
const guide = computed(() => localizedGuide("scan-echoes"));
</script>
