<template>
  <div class="flex flex-col gap-4" data-test-optimizer-workspace-results>
    <OptimizerStaleResultsAlert v-if="resultsStale" @rerun="emit('rerun')" />
    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="text-xs font-bold uppercase tracking-wider opacity-50">
          {{ t("optimizer.results.top", { n: resultList.length }, resultList.length) }}
        </div>
        <div class="flex items-center gap-3">
          <div class="text-xs opacity-60">
            <template v-for="(part, i) in evaluatedParts" :key="i">
              <span v-if="part.slot" class="font-mono font-bold text-base-content">{{
                part.slot === "count" ? formatInt(totalCombos) : formattedElapsed
              }}</span>
              <template v-else>{{ part.text }}</template>
            </template>
          </div>
          <button
            type="button"
            class="btn btn-outline btn-xs"
            data-test-optimizer-workspace-edit-setup-btn
            @click="emit('edit-setup')">
            {{ t("optimizer.results.editRerun") }}
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <button
          v-for="(row, i) in resultList"
          :key="row.id"
          type="button"
          class="flex items-center gap-3 p-2.5 rounded-lg border text-left bg-base-100"
          :class="i === selectedIndex ? 'border-primary bg-primary/10' : 'border-transparent'"
          :data-test-optimizer-workspace-leaderboard-row="i"
          @click="selectedIndex = i">
          <span
            class="badge shrink-0"
            :class="i === 0 ? 'badge-primary' : ''">
            {{ i + 1 }}
          </span>
          <OptimizerWorkspaceEchoAvatarStack
            class="shrink-0"
            :loadout="row.loadout"></OptimizerWorkspaceEchoAvatarStack>
          <div class="flex-1 min-w-0 text-sm font-semibold truncate">
            {{ targetLabel }}
          </div>
          <div class="font-mono font-bold text-sm shrink-0">{{ formatValue(row.targetValue) }}</div>
          <AppDeltaPercent
            v-if="rowDelta(row) !== null"
            :value="rowDelta(row)!"
            class="font-mono text-xs font-bold shrink-0 w-16 text-right" />
        </button>
      </div>
    </div>

    <OptimizerWorkspaceSpotlight
      v-if="selectedResult"
      :key="selectedResult.id"
      :character="character"
      :rank="selectedIndex"
      :loadout="selectedResult.loadout"
      :context="selectedResult.context"
      :character-element="characterElement"
      :all-damages="allDamages"
      :total-atk="totalAtk"
      :total-hp="totalHp"
      :total-def="totalDef"
      :total-crit-rate="totalCritRate"
      :total-crit-dmg="totalCritDmg"
      :energy-regen="energyRegen"
      :current-stat-parts="currentStatParts"
      :target-type="targetType"
      :target-value="targetValue"></OptimizerWorkspaceSpotlight>
  </div>
</template>

<script setup lang="ts">
import { messageParts } from "../../i18n/ui/messageParts";
import { formatInt } from "../../i18n/formatNumber";
import { useUiText } from "../../i18n/ui";
import type { CurrentStatParts } from "../../utils/statDeltas";
import AppDeltaPercent from "../AppDeltaPercent.vue";
import OptimizerStaleResultsAlert from "../OptimizerStaleResultsAlert.vue";
import { computed, ref, watch } from "vue";
import OptimizerWorkspaceSpotlight from "./OptimizerWorkspaceSpotlight.vue";
import OptimizerWorkspaceEchoAvatarStack from "./OptimizerWorkspaceEchoAvatarStack.vue";
import { formatOptimizerElapsed } from "./formatElapsed";
import { formatTargetValue, getTargetLabel } from "./optimizerTargetDisplay";
import { getResultDeltaPercent, type OptimizerResultRow as DeltaRow } from "./optimizerResultDelta";

const { t } = useUiText();

defineOptions({ name: "OptimizerWorkspaceResults" });

const props = withDefaults(
  defineProps<{
    character: string;
    results?: unknown[];
    characterElement: string;
    targetType: string;
    targetValue: string;
    allDamages?: unknown;
    totalAtk: number;
    totalHp: number;
    totalDef: number;
    totalCritRate: number;
    totalCritDmg: number;
    energyRegen: number;
    currentStatParts?: CurrentStatParts | null;
    totalCombos: number;
    optimizerElapsedMs: number;
    resultsStale?: boolean;
  }>(),
  { results: () => [] },
);

const emit = defineEmits<{ "edit-setup": []; rerun: [] }>();

type OptimizerResultRow = {
  id: string;
  targetValue: number;
  loadout: unknown[];
  context: Record<string, unknown>;
};

const selectedIndex = ref(0);

const resultList = computed(
  () => JSON.parse(JSON.stringify(props.results)) as OptimizerResultRow[],
);

// A fresh run can shrink the list below the previously-selected index.
watch(resultList, (list) => {
  if (selectedIndex.value >= list.length) selectedIndex.value = 0;
});

const selectedResult = computed(() => resultList.value[selectedIndex.value]);

const formattedElapsed = computed(() => formatOptimizerElapsed(props.optimizerElapsedMs));

const evaluatedParts = computed(() =>
  messageParts((values) => t("optimizer.results.evaluated", values, props.totalCombos), ["count", "time"]),
);

const targetLabel = computed(() =>
  getTargetLabel(props.targetType, props.targetValue, resultList.value[0]?.context, props.character),
);

function formatValue(value: number): string {
  return formatTargetValue(props.targetType, props.targetValue, value);
}

const statBaselines = computed<Record<string, number>>(() => ({
  totalHp: props.totalHp,
  totalAtk: props.totalAtk,
  totalDef: props.totalDef,
  totalCritRate: props.totalCritRate,
  totalCritDMG: props.totalCritDmg,
  energyRegen: props.energyRegen,
}));

function rowDelta(row: DeltaRow): number | null {
  return getResultDeltaPercent(
    props.targetType,
    props.targetValue,
    row,
    props.allDamages,
    statBaselines.value,
  );
}
</script>
