<template>
  <div class="stats-breakdown-v3 flex flex-col gap-4 pt-2" data-test-stat-split>
    <h3 class="text-lg font-bold pr-10">{{ statDisplayName(stat) }}</h3>

    <div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-x-2">
      <div class="flex flex-col gap-0.5 min-w-0">
        <span class="text-[11px] uppercase tracking-wide text-base-content/70">{{ t("stats.yourBuild") }}</span>
        <span class="font-mono text-xl font-bold tabular-nums truncate" data-test-stat-split-build>{{ share.buildText }}</span>
      </div>
      <span class="text-lg text-base-content/60 pb-0.5" aria-hidden="true">+</span>
      <div class="flex flex-col gap-0.5 min-w-0">
        <span class="text-[11px] uppercase tracking-wide text-accent">{{ t("stats.buffs") }}</span>
        <span class="font-mono text-xl font-bold tabular-nums text-accent truncate" data-test-stat-split-buffs>{{ share.buffsText || "+0" }}</span>
      </div>
      <span class="text-lg text-base-content/60 pb-0.5" aria-hidden="true">=</span>
      <div class="flex flex-col gap-0.5 items-end min-w-0">
        <span class="text-[11px] uppercase tracking-wide">{{ t("stats.live") }}</span>
        <span class="font-mono text-xl font-extrabold tabular-nums text-secondary truncate" data-test-stat-split-live>{{ liveText }}</span>
      </div>
    </div>

    <div class="flex h-1.5 rounded-sm overflow-hidden bg-base-content/10" aria-hidden="true">
      <span class="bg-base-content/40" :style="{ width: `${share.build * 100}%` }"></span>
      <span class="bg-accent" :style="{ width: `${share.buffs * 100}%` }"></span>
    </div>

    <section class="flex flex-col gap-1" data-test-stat-split-build-rows>
      <h4 class="text-sm font-bold border-b border-base-300 pb-1">{{ t("stats.fromBuild") }}</h4>
      <div
        v-for="row in buildRows"
        :key="row.source + row.label"
        class="flex justify-between gap-2 py-0.5 text-sm"
        :data-test-stat-split-row="row.source">
        <span>{{ row.label }}</span>
        <span class="font-mono tabular-nums">{{ row.text }}</span>
      </div>
    </section>

    <section class="flex flex-col gap-1" data-test-stat-split-buff-rows>
      <h4 class="text-sm font-bold text-accent border-b border-base-300 pb-1">{{ t("stats.fromBuffs") }}</h4>
      <div
        v-for="row in buffRows"
        :key="row.source + row.label"
        class="flex justify-between gap-2 py-0.5 text-sm"
        :data-test-stat-split-row="row.source">
        <span>{{ row.label }}</span>
        <span class="font-mono tabular-nums">{{ row.text }}</span>
      </div>
      <p v-if="!buffRows.length" class="text-sm text-base-content/70 py-0.5">
        {{ t("stats.nothingRaising") }}
      </p>
    </section>

    <section v-if="formula" class="flex flex-col gap-1.5">
      <h4 class="text-sm font-bold">{{ t("stats.formula") }}</h4>
      <div class="bg-base-200 p-2 rounded-md font-mono text-xs leading-relaxed" data-test-stat-split-formula>
        <span class="font-bold text-secondary">{{ liveText }}</span> =
        <template v-if="formula.weaponAtk">({{ formula.base }} + {{ formula.weaponAtk }})</template>
        <template v-else>{{ formula.base }}</template>
        × (1 + {{ formula.buildPercent }} + <span class="font-bold text-accent">{{ formula.buffPercent }}</span>)
        + {{ formula.flat }}
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  formatLiveStatValue,
  formatSplitRow,
  statShare,
  type StatSplit,
} from "../calculator/statSplit";
import { formatInt, formatPercent, SCREEN_STAT_FORMAT } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { statDisplayName, statSourceText } from "../i18n/ui/labels";

const { t } = useUiText();

defineOptions({ name: "CalculatorStatsBreakdownV3" });

const props = defineProps<{
  /** The stat's English name ("ATK", "Fusion DMG Bonus"), translated here. */
  stat: string;
  split: StatSplit;
}>();

const liveText = computed(() =>
  formatLiveStatValue(props.split.statKey, props.split.live, SCREEN_STAT_FORMAT),
);

// statShare formats build and buffs from the *displayed* numbers so the
// header always reads as a sum that adds up.
const share = computed(
  () =>
    statShare(props.split.statKey, props.split.build, props.split.live, SCREEN_STAT_FORMAT) ?? {
      build: 0,
      buffs: 0,
      hasBuffs: false,
      buildText: formatLiveStatValue(props.split.statKey, props.split.build, SCREEN_STAT_FORMAT),
      buffsText: "",
    },
);

const toDisplayRows = (rows: StatSplit["buildRows"]) =>
  rows.map((row) => ({
    source: row.source,
    label: statSourceText(row, props.stat),
    text: formatSplitRow(props.split.statKey, row, SCREEN_STAT_FORMAT),
  }));

const buildRows = computed(() => toDisplayRows(props.split.buildRows));
const buffRows = computed(() => toDisplayRows(props.split.buffRows));

const formula = computed(() => {
  const f = props.split.formula;
  if (!f) return null;
  return {
    base: formatInt(f.base),
    weaponAtk: f.weaponAtk ? formatInt(f.weaponAtk) : "",
    buildPercent: formatPercent(f.buildPercent),
    buffPercent: formatPercent(f.buffPercent),
    flat: formatInt(f.flat),
  };
});
</script>
