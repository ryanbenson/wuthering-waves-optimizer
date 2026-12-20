<template>
  <div class="flex flex-col gap-4" data-test-tuning-planner>
    <div class="flex flex-wrap justify-between items-end gap-3">
      <div class="flex flex-col gap-1">
        <h1 class="text-2xl font-bold">{{ t("info.tuning.title") }}</h1>
        <p class="text-sm opacity-70 max-w-xl">
          {{ t("info.tuning.intro") }}

        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="(preset, key) in TUNING_GOAL_PRESETS"
          :key="key"
          type="button"
          class="btn btn-sm"
          :data-test-tuning-planner-preset="key"
          @click="setGoal(preset.goal)">
          {{ tuningGoalPresetText(String(key), preset.label) }}

        </button>
        <button type="button" class="btn btn-sm btn-ghost" data-test-tuning-planner-clear @click="setGoal([])">
          {{ t("common.clear") }}
        </button>
      </div>
    </div>

    <!-- Info's content column is ~600-900px wide, too narrow for a side
         column, so picks stack above a two-up grid of results. -->
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-4">
        <section class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
          <div class="flex justify-between items-baseline">
            <h2 class="text-xs font-bold uppercase tracking-wider opacity-60">{{ t("info.tuning.wanted") }}</h2>
            <span class="text-xs tabular-nums opacity-60">{{ t("info.tuning.picked", { n: goal.length, total: ECHO_SUBSTAT_SLOTS }) }}</span>
          </div>
          <div class="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2">
            <button
              v-for="stat in subStats"
              :key="stat"
              type="button"
              class="btn btn-sm justify-start"
              :class="isPicked(stat) ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="isPicked(stat)"
              :disabled="!isPicked(stat) && goal.length >= ECHO_SUBSTAT_SLOTS"
              :data-test-tuning-planner-stat="stat"
              @click="toggleStat(stat)">
              {{ echoStatText(stat) }}

            </button>
          </div>
          <p class="text-xs opacity-60">
            {{ t("info.tuning.pool", { slots: ECHO_SUBSTAT_SLOTS, total: subStats.length }) }}

          </p>
        </section>

        <section class="bg-base-200 rounded-xl p-4 flex flex-col gap-4">
          <h2 class="text-xs font-bold uppercase tracking-wider opacity-60">{{ t("info.tuning.lowest") }}</h2>
          <p v-if="!goal.length" class="text-sm opacity-70">{{ t("info.tuning.pickOne") }}</p>
          <div v-for="line in goal" :key="line.stat" class="flex flex-col gap-2">
            <div class="flex justify-between items-baseline gap-2">
              <span class="font-semibold">{{ echoStatText(line.stat) }}</span>
              <span class="text-xs opacity-70">
                {{
                  line.min == null
                    ? t("info.tuning.anyRollFine")
                    : t("info.tuning.qualify", { chance: chanceText(rollChanceAtLeast(line.stat, line.min)) })
                }}
              </span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="option in getMinOptions(line.stat)"
                :key="String(option.value)"
                type="button"
                class="btn btn-sm h-auto min-h-11 py-1 flex-col gap-0 font-mono"
                :class="line.min === option.value ? 'btn-primary' : 'btn-ghost bg-base-100'"
                :aria-pressed="line.min === option.value"
                :data-test-tuning-planner-min="`${line.stat}:${option.value ?? 'any'}`"
                @click="setMin(line.stat, option.value)">
                <span class="text-xs font-semibold">{{ option.label }}</span>
                <span class="text-[.65rem] opacity-80">{{ option.chance }}</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      <div class="grid gap-4 md:grid-cols-2 items-start">
        <section class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
          <h2 class="text-xs font-bold uppercase tracking-wider opacity-60">{{ t("info.tuning.chancePerEcho") }}</h2>
          <div class="flex items-end gap-3 flex-wrap">
            <span class="text-5xl font-semibold leading-none tabular-nums" data-test-tuning-planner-chance>
              {{ chanceText(odds.chance) }}

            </span>
            <div class="flex flex-col gap-0.5 pb-1">
              <span class="text-sm font-semibold">{{ verdictLabel }}</span>
              <span class="text-xs opacity-70">{{ oneInLabel }}</span>
            </div>
          </div>
          <progress
            class="progress progress-primary w-full"
            :value="Math.max(odds.chance * 100, 0.5)"
            max="100"
            :aria-label="t('info.tuning.chanceAria', { chance: chanceText(odds.chance) })"></progress>
          <div class="grid grid-cols-2 gap-2">
            <div class="bg-base-100 rounded-lg p-3 flex flex-col">
              <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.coinFlip") }}</span>
              <span class="text-lg font-semibold tabular-nums">{{ echoCountLabel(0.5) }}</span>
            </div>
            <div class="bg-base-100 rounded-lg p-3 flex flex-col">
              <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.sure90") }}</span>
              <span class="text-lg font-semibold tabular-nums">{{ echoCountLabel(0.9) }}</span>
            </div>
          </div>
        </section>

        <section class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
          <h2 class="text-xs font-bold uppercase tracking-wider opacity-60">{{ t("info.tuning.budget") }}</h2>
          <div class="join">
            <button
              v-for="n in BUDGETS"
              :key="n"
              type="button"
              class="btn btn-sm join-item font-mono"
              :class="budget === n ? 'btn-primary' : 'btn-ghost bg-base-100'"
              :aria-pressed="budget === n"
              @click="budget = n">
              {{ n }}
            </button>
          </div>
          <div class="flex justify-between items-baseline">
            <span class="text-sm opacity-80">{{ t("info.tuning.atLeastOne") }}</span>
            <span class="text-xl font-semibold tabular-nums" data-test-tuning-planner-within>
              {{ chanceText(chanceWithinEchoes(odds.chance, budget)) }}

            </span>
          </div>
        </section>

        <section class="bg-base-200 rounded-xl p-4 flex flex-col gap-2 text-sm">
          <h2 class="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{{ t("info.tuning.resourceCost") }}</h2>
          <EchoResourceCostTable :rows="costRows" />
          <p class="text-xs opacity-60 mt-1">
            {{
              t("info.tuning.costNote", {
                tuners: TUNERS_PER_TUNE,
                credits: formatNumber(SHELL_CREDITS_PER_TUNE),
                expCredits: SHELL_CREDITS_PER_EXP,
                exp: Math.round(FEED_EXP_REFUND * 100),
                tunerRefund: Math.round(FEED_TUNER_REFUND * 100),
              })
            }}
          </p>
        </section>

        <section v-if="levers.length" class="bg-base-200 rounded-xl p-4 flex flex-col gap-2" data-test-tuning-planner-levers>
          <h2 class="text-xs font-bold uppercase tracking-wider opacity-60 mb-1">{{ t("info.tuning.levers") }}</h2>
          <div v-for="lever in levers" :key="`${lever.kind}-${lever.stat}`" class="flex justify-between gap-3 text-sm">
            <span class="opacity-80">{{ leverLabel(lever) }}</span>
            <span class="tabular-nums font-semibold whitespace-nowrap">{{ chanceText(lever.chance) }}</span>
          </div>
        </section>
      </div>
    </div>

    <p class="text-xs opacity-60">
      {{ t("info.tuning.source") }}

    </p>
  </div>
</template>

<script setup lang="ts">
import { formatNumber } from "../../i18n/formatNumber";
import { echoStatText } from "../../i18n/ui/labels";
import { chanceText, oneInText, substatRollText, tuningGoalPresetText, tuningVerdictText } from "../../i18n/ui/echoOdds";
import { useUiText } from "../../i18n/ui";
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDocumentTitle } from "../../composables/useDocumentTitle";
import { subStats, subStatsTable } from "../../echoes/stats";
import {
  ECHO_SUBSTAT_SLOTS,
  TUNERS_PER_TUNE,
  TUNING_GOAL_PRESETS,
  chanceWithinEchoes,
  echoesForConfidence,
  getTuningGoalKey,
  getTuningVerdict,
  goalLevers,
  goalOdds,
  rollChanceAtLeast,
  type GoalLever,
  type TuningGoal,
} from "../../echoes/tuningOdds";
import {
  FEED_EXP_REFUND,
  FEED_TUNER_REFUND,
  SHELL_CREDITS_PER_EXP,
  SHELL_CREDITS_PER_TUNE,
  echoResources,
  fullTuneResourcesPerSuccess,
  resourcesPerSuccess,
} from "../../echoes/levelingCost";
import EchoResourceCostTable, { type EchoResourceCostRow } from "../EchoResourceCostTable.vue";
import {
  decodeTuningGoalQuery,
  encodeTuningGoalQuery,
} from "../../utils/tuningGoalQuery";

const { t } = useUiText();

defineOptions({ name: "InfoTuningOdds" });

useDocumentTitle(
  "Tuning planner — Wuthering Waves Calculator & Optimizer",
  "How likely a fresh Wuthering Waves echo is to tune into the substats you want, and how many tuners it costs.",
);

const BUDGETS = [10, 25, 50, 100];

const route = useRoute();
const router = useRouter();

// The goal lives in the URL so a plan can be shared; nothing is persisted.
const goal = ref<TuningGoal>(
  route.query.goal != null
    ? decodeTuningGoalQuery(route.query.goal)
    : TUNING_GOAL_PRESETS["double-crit"].goal.map((l) => ({ ...l })),
);
const budget = ref(25);

watch(
  () => getTuningGoalKey(goal.value),
  () => {
    void router.replace({ query: { ...route.query, goal: encodeTuningGoalQuery(goal.value).goal ?? "" } });
  },
);

function setGoal(next: TuningGoal) {
  goal.value = next.map((line) => ({ ...line }));
}

function isPicked(stat: string) {
  return goal.value.some((line) => line.stat === stat);
}

function toggleStat(stat: string) {
  if (isPicked(stat)) {
    goal.value = goal.value.filter((line) => line.stat !== stat);
  } else if (goal.value.length < ECHO_SUBSTAT_SLOTS) {
    goal.value = [...goal.value, { stat, min: null }];
  }
}

function setMin(stat: string, min: number | null) {
  goal.value = goal.value.map((line) => (line.stat === stat ? { ...line, min } : line));
}

function getMinOptions(stat: string) {
  return [
    { value: null as number | null, label: t("info.tuning.any"), chance: chanceText(1) },
    ...(subStatsTable[stat] ?? []).slice(1).map((value) => ({
      value: value as number | null,
      label: `≥ ${substatRollText(stat, value)}`,
      chance: chanceText(rollChanceAtLeast(stat, value)),
    })),
  ];
}

const odds = computed(() => goalOdds([], goal.value));
const levers = computed(() => goalLevers(goal.value));

const verdictLabel = computed(() =>
  odds.value.chance >= 1 ? t("info.tuning.everyEcho") : tuningVerdictText(getTuningVerdict(odds.value.chance)),
);
const oneInLabel = computed(() => {
  const p = odds.value.chance;
  if (p >= 1) return t("info.tuning.noGoal");
  if (p <= 0) return t("info.tuning.notPossible");
  return t("info.tuning.aboutOneIn", { n: oneInText(p) });
});

function echoCountLabel(confidence: number) {
  const n = echoesForConfidence(odds.value.chance, confidence);
  if (n === Infinity) return t("echoes.scoreOdds.never");
  return t("echoes.scoreOdds.echoCount", { n: formatNumber(n) }, n);
}

const costRows = computed<EchoResourceCostRow[]>(() => {
  const { chance, expectedExp, expectedTuners, successExp, successTuners } = odds.value;
  const perAttempt = echoResources(expectedExp, expectedTuners);
  const onSuccess = echoResources(successExp, successTuners);
  return [
    { key: "per-echo", label: t("info.tuning.cost.perEcho"), resources: perAttempt },
    { key: "per-success", label: t("info.tuning.cost.perSuccess"), resources: resourcesPerSuccess(perAttempt, onSuccess, chance, false) },
    {
      key: "per-success-fed",
      label: t("info.tuning.cost.fed"),
      resources: resourcesPerSuccess(perAttempt, onSuccess, chance, true),
      emphasis: true,
    },
    { key: "full", label: t("info.tuning.cost.full"), resources: fullTuneResourcesPerSuccess(chance, false) },
  ];
});

function leverLabel(lever: GoalLever) {
  const stat = echoStatText(lever.stat);
  if (lever.kind === "drop") return t("info.tuning.lever.drop", { stat });
  return lever.min == null
    ? t("info.tuning.lever.any", { stat })
    : t("info.tuning.lever.min", { stat, roll: substatRollText(lever.stat, lever.min) });
}
</script>
