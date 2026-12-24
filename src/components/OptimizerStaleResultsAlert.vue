<template>
  <div
    role="alert"
    class="alert alert-warning py-2 text-sm flex flex-wrap items-center gap-2"
    data-test-optimizer-stale-alert>
    <span class="flex-1 min-w-48">
      {{ t("optimizer.stale.message") }}
    </span>
    <button type="button" class="btn btn-sm" :disabled="!isBuildReady" data-test-optimizer-rerun @click="emit('rerun')">{{ t("optimizer.stale.rerun") }}</button>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { useBuildReady } from "../composables/useBuildReady";

const { t } = useUiText();
const isBuildReady = useBuildReady();
// Issue #706: optimizer results keep comparing against the build they were
// run on; this says when that build has since changed and offers a rerun.
defineOptions({ name: "OptimizerStaleResultsAlert" });

const emit = defineEmits<{ rerun: [] }>();
</script>
