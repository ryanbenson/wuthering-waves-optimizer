<template>
  <div
    v-if="points.length"
    class="team-rotation-cumulative-damage-chart h-72 relative"
    data-test-team-rotation-cumulative-damage-chart>
    <canvas :id="chartId" ref="chartCanvas"></canvas>
  </div>
  <div v-else class="opacity-70 text-sm" data-test-team-rotation-cumulative-damage-chart-empty>
    {{ t("teamRotations.charts.emptyCumulative") }}
  </div>
</template>

<script setup lang="ts">
import { formatInt, formatNumber } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Chart from "chart.js/auto";
import { displayDamage } from "../utils/numbers";
import { palette } from "../utils/chartColors";
import type { TimelinePoint } from "../calculator/teamRotation";
import { CHART_DAMAGE_METRIC_OPTIONS, type ChartDamageMetric } from "../utils/chartPreferences";

const { t } = useUiText();

const props = withDefaults(
  defineProps<{
    points: TimelinePoint[];
    metric?: ChartDamageMetric;
  }>(),
  { metric: "average" },
);

function metricValue(p: TimelinePoint) {
  if (props.metric === "normal") return p.normalDamage;
  if (props.metric === "crit") return p.critDamage;
  return p.avgDamage;
}

const metricLabel = computed(
  () => CHART_DAMAGE_METRIC_OPTIONS.find((o) => o.value === props.metric)?.label ?? t("common.damage.average"),
);

const chartId = `team-rotation-cumulative-damage-chart-${Math.random().toString(36).slice(2)}`;
const chartCanvas = ref<HTMLCanvasElement | null>(null);

function toFillColor(borderColor: string) {
  return borderColor.replace("rgb(", "rgba(").replace(")", ", 0.4)");
}

// Running per-character total at each action's timestamp (in the same
// chronological order calcRotationTimeline already produced), so each
// dataset shows that character's contribution stacking up toward the
// team's total over the course of the rotation — complements the two
// "damage at this instant" timeline charts with a "damage so far" view.
// Which metric is summed is controlled by the `metric` prop.
const cumulativeRows = computed(() => {
  const characterIds = Array.from(new Set(props.points.map((p) => p.characterId)));
  const running: Record<string, number> = {};
  for (const id of characterIds) running[id] = 0;

  return props.points.map((point) => {
    running[point.characterId] = (running[point.characterId] ?? 0) + metricValue(point);
    return { time: point.time, totals: { ...running } };
  });
});

const characterIds = computed(() => Array.from(new Set(props.points.map((p) => p.characterId))));

function initChart() {
  if (!chartCanvas.value) return;
  const ctx = chartCanvas.value.getContext("2d");
  if (!ctx) return;
  Chart.getChart(chartCanvas.value)?.destroy();

  if (!props.points.length) return;

  const rows = cumulativeRows.value;

  new Chart(ctx, {
    type: "line",
    data: {
      datasets: characterIds.value.map((characterId, index) => {
        const color = palette[index % palette.length];
        return {
          label: characterDisplayName(characterId),
          data: rows.map((row) => ({ x: row.time, y: row.totals[characterId] ?? 0 })),
          borderColor: color,
          backgroundColor: toFillColor(color),
          fill: true,
          stepped: true,
          tension: 0,
        };
      }),
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "linear",
          min: 0,
          title: { display: true, text: t("teamRotations.chart.time") },
        },
        y: {
          stacked: true,
          title: { display: true, text: t("teamRotations.chart.cumulative", { metric: metricLabel.value }) },
          ticks: {
            callback: (value) => formatInt(displayDamage(Number(value))),
          },
        },
      },
      plugins: {
        // chartjs-plugin-datalabels is registered globally (see
        // TeamRotationDamageChart.vue) and must be opted out per-chart.
        datalabels: { display: false },
        legend: { display: true },
        tooltip: {
          callbacks: {
            label: (context) => {
              const parsed = context.parsed as { x: number; y: number };
              return t("teamRotations.chart.by", { label: context.dataset.label ?? "", amount: formatInt(displayDamage(parsed.y)), t: formatNumber(parsed.x, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) });
            },
          },
        },
      },
    },
  });
}

// flush: "post" matters here — see TeamRotationTimelineChart.vue for why.
watch(() => [props.points, props.metric], initChart, { deep: true, flush: "post" });
onMounted(() => initChart());
onBeforeUnmount(() => {
  if (chartCanvas.value) {
    Chart.getChart(chartCanvas.value)?.destroy();
  }
});
</script>
