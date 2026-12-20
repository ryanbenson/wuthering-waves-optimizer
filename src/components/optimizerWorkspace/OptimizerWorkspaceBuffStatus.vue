<template>
  <div
    class="flex flex-wrap items-center gap-1.5"
    :data-test-optimizer-buff-status="resolved.status"
    :data-test-optimizer-buff-source="resolved.source">
    <span class="badge badge-sm" :class="statusClass">{{ statusLabel }}</span>
    <span
      v-if="resolved.source === 'calculator' && resolved.status !== 'always'"
      class="badge badge-sm badge-ghost"
      v-tooltip="t('optimizer.buffStatus.fromCalculatorTip')"
      data-test-optimizer-buff-from-calculator>
      {{ t("optimizer.buffStatus.fromCalculator") }}
    </span>
    <button
      v-if="resolved.canUseCalculatorSetting"
      type="button"
      class="btn btn-xs btn-link px-0 min-h-0 h-auto"
      data-test-optimizer-buff-use-calculator
      @click.stop="emit('use-calculator-setting')">
      {{ t("optimizer.buffStatus.useCalculator") }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
import { computed } from "vue";
import type { ResolvedOptimizerBuff } from "../../calculator/optimizerBuffStatus";

const { t } = useUiText();

defineOptions({ name: "OptimizerWorkspaceBuffStatus" });

const props = defineProps<{
  resolved: ResolvedOptimizerBuff;
  hasStacks: boolean;
}>();

const emit = defineEmits<{ "use-calculator-setting": [] }>();

const statusLabel = computed(() => {
  const { status, stacks } = props.resolved;
  switch (status) {
    case "always":
      return t("optimizer.buffStatus.always");
    case "unset":
      return t("optimizer.buffStatus.unset");
    case "zero-stacks":
      return t("optimizer.buffStatus.zeroStacks");
    case "off":
      return t("optimizer.buffStatus.off");
    case "on":
      return props.hasStacks ? t("optimizer.buffStatus.onStacks", { n: stacks }, stacks) : t("optimizer.buffStatus.on");
  }
  return "";
});

const statusClass = computed(() => {
  switch (props.resolved.status) {
    case "unset":
    case "zero-stacks":
      return "badge-warning";
    case "on":
      return "badge-success badge-outline";
    default:
      return "badge-ghost";
  }
});
</script>
