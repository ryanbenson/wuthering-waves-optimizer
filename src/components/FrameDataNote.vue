<template>
  <span class="text-xs opacity-70" data-test-frame-data-note>
    <span v-if="missing > 0" class="text-warning" data-test-frame-data-note-missing>
      {{ t("results.framesMissing", { count: missing }, missing) }}
    </span>
    {{ t("results.frameData") }}
    <a href="https://wuwalab.com" target="_blank" rel="noopener noreferrer" class="link">wuwalab</a>
  </span>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";

const { t } = useUiText();

// The credit wuwalab asked for wherever frame-based numbers show (ADR 0047),
// plus how many actions the length leaves out.
withDefaults(defineProps<{ missing?: number }>(), { missing: 0 });
</script>
