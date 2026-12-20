<template>
  <div class="live-result-overview">
    <div
      v-if="buildStats"
      class="flex items-center gap-3 px-1.5 pb-1.5 text-xs text-base-content/70"
      data-test-live-result-overview-legend>
      <span class="flex items-center gap-1.5">
        <span class="w-3.5 h-1 rounded-sm bg-base-content/40"></span>{{ t("stats.yourBuild") }}
      </span>
      <span class="flex items-center gap-1.5">
        <span class="w-3.5 h-1 rounded-sm bg-accent"></span>{{ t("stats.buffs") }}
      </span>
    </div>
    <div v-for="group in groups" :key="group.label" class="stat-group">
      <div class="stat-group__label">{{ statGroupText(group.label) }}</div>
      <table class="table w-full">
        <tbody>
          <CalculatorLiveResultStatRow
            v-for="row in group.rows"
            :key="row.key"
            :stat-key="row.key"
            :icon="row.icon"
            :label="row.label"
            :value="row.value"
            :share="row.share"
            :pinned="pinnedKeys.includes(row.key)"
            @toggle-pin="(key) => emit('toggle-pin', key)"
            @stat-selected="(stat) => emit('stat-selected', stat)"></CalculatorLiveResultStatRow>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { statGroupText } from "../i18n/ui/labels";
import { computed } from "vue";
import CalculatorLiveResultStatRow from "./CalculatorLiveResultStatRow.vue";
import { STAT_GROUPS } from "../calculator/pinnedStats";
import { useLiveResultStatRows, type LiveResultStatSource } from "../composables/useLiveResultStatRows";
import type { LiveStatValues } from "../calculator/buildOnlyStats";

const { t } = useUiText();

defineOptions({ name: "CalculatorLiveResultOverview" });

const props = defineProps<
  LiveResultStatSource & {
    pinnedKeys: string[];
    /** Build-only stats for the build-vs-live bar (ADR 0051); null until
     *  computed, which hides the bars. */
    buildStats?: LiveStatValues | null;
  }
>();

const emit = defineEmits<{
  "toggle-pin": [statKey: string];
  "stat-selected": [stat: string];
}>();

const allRows = useLiveResultStatRows(
  () => props,
  () => props.buildStats ?? null,
);

// STAT_GROUPS declares keys, not row data — join against allRows so a
// character missing the elementDmgBonus row (no elementFilter resolved yet)
// just omits it rather than rendering a blank row.
const groups = computed(() => {
  const byKey = new Map(allRows.value.map((row) => [row.key, row]));
  return STAT_GROUPS.map((group) => ({
    label: group.label,
    rows: group.keys.map((key) => byKey.get(key)).filter((row) => !!row),
  })).filter((group) => group.rows.length > 0);
});
</script>

<style scoped lang="scss">
.stat-group {
  margin-bottom: 6px;

  &:last-child {
    margin-bottom: 0;
  }
}
.stat-group__label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: oklch(var(--bc) / 0.5);
  margin-bottom: 2px;
}
</style>
