<template>
  <div
    v-if="points.length"
    class="team-rotation-timeline-chart h-72 relative"
    data-test-team-rotation-timeline-chart>
    <canvas :id="chartId" ref="chartCanvas"></canvas>
  </div>
  <div v-else class="opacity-70 text-sm" data-test-team-rotation-timeline-chart-empty>
    {{ t("teamRotations.charts.emptyTime") }}
  </div>
</template>

<script setup lang="ts">
import { formatInt, formatNumber } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Chart from "chart.js/auto";
import { displayDamage } from "../utils/numbers";
import type { TimelinePoint } from "../calculator/teamRotation";

const { t } = useUiText();

const props = defineProps<{
  points: TimelinePoint[];
  duration: number | string | null;
}>();

const chartId = `team-rotation-timeline-chart-${Math.random().toString(36).slice(2)}`;
const chartCanvas = ref<HTMLCanvasElement | null>(null);

const durationNum = computed(() => Number(props.duration) || undefined);

function initChart() {
  if (!chartCanvas.value) return;
  const ctx = chartCanvas.value.getContext("2d");
  if (!ctx) return;
  Chart.getChart(chartCanvas.value)?.destroy();

  if (!props.points.length) return;

  new Chart(ctx, {
    type: "line",
    data: {
      datasets: [
        {
          label: t("common.damage.normal"),
          data: props.points.map((p) => ({ x: p.time, y: p.normalDamage })),
          borderColor: "rgb(54, 162, 235)",
          backgroundColor: "rgb(54, 162, 235)",
          tension: 0.1,
        },
        {
          label: t("common.damage.average"),
          data: props.points.map((p) => ({ x: p.time, y: p.avgDamage })),
          borderColor: "rgb(75, 192, 192)",
          backgroundColor: "rgb(75, 192, 192)",
          tension: 0.1,
        },
        {
          label: t("common.damage.crit"),
          data: props.points.map((p) => ({ x: p.time, y: p.critDamage })),
          borderColor: "rgb(255, 99, 132)",
          backgroundColor: "rgb(255, 99, 132)",
          tension: 0.1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          type: "linear",
          min: 0,
          max: durationNum.value,
          title: { display: true, text: t("teamRotations.chart.time") },
        },
        y: {
          title: { display: true, text: t("teamRotations.chart.damage") },
          ticks: {
            callback: (value) => formatInt(displayDamage(Number(value))),
          },
        },
      },
      plugins: {
        // chartjs-plugin-datalabels is registered globally (see
        // TeamRotationDamageChart.vue's Chart.register call — it applies to
        // every chart in the app, not just the one that registered it)
        // unless a chart opts out here; its default formatter stringifies
        // this chart's {x,y} data points directly onto the line, which is
        // illegible clutter for a line chart.
        datalabels: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const parsed = context.parsed as { x: number; y: number };
              return t("teamRotations.chart.at", { label: context.dataset.label ?? "", amount: formatInt(displayDamage(parsed.y)), t: formatNumber(parsed.x, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) });
            },
          },
        },
      },
    },
  });
}

// flush: "post" matters here — this chart mounts before its data is ready
// (props.points starts empty while the parent page's damage calc is still
// running), so `v-if="points.length"` only creates the <canvas> once real
// data arrives. The default "pre" flush timing would run this callback
// *before* Vue patches that DOM change, finding chartCanvas.value still
// null and silently no-op'ing forever.
watch(() => props.points, initChart, { deep: true, flush: "post" });
onMounted(() => initChart());
onBeforeUnmount(() => {
  if (chartCanvas.value) {
    Chart.getChart(chartCanvas.value)?.destroy();
  }
});
</script>
