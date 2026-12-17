<template>
  <!-- Padding and scrolling come from the host (docked panel or dialog). -->
  <div class="flex flex-col gap-5" data-test-echo-tune-odds>
    <section class="flex flex-col gap-2">
      <div class="flex justify-between items-baseline">
        <h3 class="text-xs font-semibold uppercase tracking-wide opacity-60">{{ t("echoes.tuneOdds.tunedSoFar") }}</h3>
        <span class="text-xs tabular-nums opacity-60">{{ t("echoes.tuneOdds.slots", { n: tuned.length, total: ECHO_SUBSTAT_SLOTS }) }}</span>
      </div>
      <div
        v-for="row in tunedRows"
        :key="row.stat"
        class="flex items-center gap-3 rounded-lg bg-base-200 px-3 py-2"
        :data-test-echo-tune-odds-tuned="row.stat">
        <span class="flex-1 min-w-0 truncate text-sm">{{ row.label }}</span>
        <span class="text-sm font-semibold tabular-nums">{{ row.value ? substatRollText(row.stat, row.value) : "—" }}</span>
        <span
          v-if="row.percentile != null"
          class="badge badge-sm tabular-nums"
          :class="row.percentile <= 0.35 ? 'badge-info' : 'badge-ghost'"
          v-tooltip="t('echoes.tuneOdds.percentileTip')">
          {{ t("echoes.tuneOdds.topPercent", { pct: formatNumber(Math.max(1, Math.round(row.percentile * 100))) }) }}
        </span>
      </div>
      <div
        v-if="untunedSlots > 0"
        class="rounded-lg border border-dashed border-base-300 px-3 py-2 text-sm opacity-70">
        {{ t("echoes.tuneOdds.untuned", { n: untunedSlots }, untunedSlots) }} ·
        {{ t("echoes.tuneOdds.stillPossible", { n: TOTAL_SUBSTAT_TYPES - tuned.length }) }}
      </div>
    </section>

    <EchoScoreOdds
      v-if="weightsCharacter"
      :tuned="tuned"
      :character="weightsCharacter"
      @edit-weights="emit('edit-weights')" />

    <section v-if="untunedSlots > 0 && wantedSource !== 'none'" class="flex flex-col gap-2">
      <h3 class="text-xs font-semibold uppercase tracking-wide opacity-60">{{ t("echoes.tuneOdds.remaining") }}</h3>
      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-lg bg-base-200 p-2.5 flex flex-col gap-1">
          <span class="text-lg font-semibold tabular-nums" data-test-echo-tune-odds-next>{{ chanceText(draws.next) }}</span>
          <span class="text-xs opacity-70 leading-snug">{{ t("echoes.tuneOdds.nextWanted") }}</span>
        </div>
        <div class="rounded-lg bg-base-200 p-2.5 flex flex-col gap-1">
          <span class="text-lg font-semibold tabular-nums">{{ chanceText(draws.atLeastOne) }}</span>
          <span class="text-xs opacity-70 leading-snug">{{ t("echoes.tuneOdds.atLeastOne") }}</span>
        </div>
        <div class="rounded-lg bg-base-200 p-2.5 flex flex-col gap-1">
          <span class="text-lg font-semibold tabular-nums">{{ chanceText(draws.atLeastTwo) }}</span>
          <span class="text-xs opacity-70 leading-snug">{{ t("echoes.tuneOdds.atLeastTwo") }}</span>
        </div>
      </div>
      <p class="text-xs opacity-70">
        {{
          t(wantedSource === "character" ? "echoes.tuneOdds.wantedCharacter" : "echoes.tuneOdds.wantedGoal", {
            list: wantedLabels || t("echoes.tuneOdds.noneYet"),
          })
        }}
      </p>
    </section>

    <!-- No build character (the inventory): odds of a goal you pick. -->
    <section v-if="!weightsCharacter" class="rounded-xl bg-base-200 p-4 flex flex-col gap-3">
      <h3 class="text-xs font-semibold uppercase tracking-wide opacity-60">{{ t("echoes.tuneOdds.yourGoal") }}</h3>
      <TuningGoalEditor :model-value="goal" @update:model-value="setGoal" />

      <template v-if="goal.length">
        <div class="flex items-end gap-3 flex-wrap">
          <span class="text-4xl font-semibold leading-none tabular-nums" data-test-echo-tune-odds-chance>
            {{ chanceText(odds.chance) }}
          </span>
          <div class="flex flex-col gap-0.5 pb-0.5">
            <span class="text-sm font-semibold" :class="verdictClass">{{ verdictLabel }}</span>
            <span class="text-xs opacity-70">{{ oneInLabel }}</span>
          </div>
        </div>
        <progress
          class="progress w-full"
          :class="verdictProgressClass"
          :value="Math.max(odds.chance * 100, 0.5)"
          max="100"
          :aria-label="t('echoes.tuneOdds.chanceAria', { chance: chanceText(odds.chance) })"></progress>

        <div
          v-for="line in breakdown"
          :key="line.stat"
          class="grid grid-cols-2 gap-2 text-sm"
          :data-test-echo-tune-odds-line="line.stat">
          <template v-if="line.status === 'open'">
            <div class="flex flex-col gap-0.5">
              <span class="text-xs opacity-70">{{ t("echoes.tuneOdds.needsIn", { stat: echoStatText(line.stat) }) }}</span>
              <span class="tabular-nums">
                {{ t("echoes.tuneOdds.draws", { draws: line.draws, pool: line.pool, chance: chanceText(line.drawChance) }) }}
              </span>
            </div>
            <div v-if="line.min != null" class="flex flex-col gap-0.5">
              <span class="text-xs opacity-70">{{ t("echoes.tuneOdds.thenRolls", { roll: substatRollText(line.stat, line.min) }) }}</span>
              <span class="tabular-nums">{{ chanceText(line.rollChance) }}</span>
            </div>
          </template>
          <span v-else class="col-span-2" :class="line.status === 'met' ? 'text-success' : 'text-error'">
            {{ t(line.status === "met" ? "echoes.tuneOdds.metLine" : "echoes.tuneOdds.lowLine", { stat: echoStatText(line.stat) }) }}
          </span>
        </div>
      </template>
    </section>

    <section
      v-if="!weightsCharacter && advice !== 'no-goal'"
      class="alert text-sm items-start"
      :class="advice === 'keep' || advice === 'met' ? 'alert-info' : 'alert-warning'"
      :data-test-echo-tune-odds-advice="advice">
      <div class="flex flex-col gap-1">
        <span class="font-semibold">{{ adviceTitle }}</span>
        <span>{{ adviceBody }}</span>
      </div>
    </section>

    <section v-if="!weightsCharacter && (advice === 'keep' || advice === 'fresh-better')" class="flex flex-col gap-1.5 text-sm">
      <EchoResourceCostTable :rows="fromHereCostRows" />
      <div class="flex justify-between gap-3">
        <span class="opacity-70">{{ t("echoes.tuneOdds.stopWhen") }}</span>
        <span class="text-right">{{ t("echoes.tuneOdds.stopWhenBody") }}</span>
      </div>
    </section>

    <RouterLink
      :to="{ path: '/info/tuning-odds', query: plannerQuery }"
      class="btn btn-sm btn-outline mt-auto"
      data-test-echo-tune-odds-planner-link>
      {{ t("echoes.tuneOdds.planner") }}
    </RouterLink>
    <p class="text-xs opacity-60 text-center">{{ t("echoes.tuneOdds.source") }}</p>
  </div>
</template>

<script setup lang="ts">
import { echoStatText, listText } from "../i18n/ui/labels";
import { formatNumber } from "../i18n/formatNumber";
import { chanceText, oneInText, substatRollText, tuningVerdictText } from "../i18n/ui/echoOdds";
import { useUiText } from "../i18n/ui";
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { echoResources } from "../echoes/levelingCost";
import EchoResourceCostTable, { type EchoResourceCostRow } from "./EchoResourceCostTable.vue";
import {
  ECHO_SUBSTAT_SLOTS,
  TOTAL_SUBSTAT_TYPES,
  getTuningVerdict,
} from "../echoes/tuningOdds";
import type { EchoEditTarget } from "../composables/useEchoEditFields";
import { useEchoTuneOdds } from "../composables/useEchoTuneOdds";
import { encodeTuningGoalQuery } from "../utils/tuningGoalQuery";
import TuningGoalEditor from "./TuningGoalEditor.vue";
import EchoScoreOdds from "./EchoScoreOdds.vue";

const { t } = useUiText();

defineOptions({ name: "EchoTuneOddsTab" });

const props = defineProps<{ target: EchoEditTarget }>();
const emit = defineEmits<{ "edit-weights": [] }>();

const {
  goal,
  setGoal,
  tuned,
  tunedRows,
  untunedSlots,
  wantedSource,
  wantedStats,
  draws,
  odds,
  freshOdds,
  advice,
  breakdown,
  finalLine,
  freshLineOdds,
  timesFreshLine,
  weightsCharacter,
} = useEchoTuneOdds(() => props.target);

const fromHereCostRows = computed<EchoResourceCostRow[]>(() => [
  {
    key: "from-here",
    label: t("echoes.tuneOdds.costFromHere"),
    resources: echoResources(odds.value.expectedExp, odds.value.expectedTuners),
  },
]);

const wantedLabels = computed(() =>
  listText(wantedStats.value.map((stat) => echoStatText(stat))),
);

const verdict = computed(() => getTuningVerdict(odds.value.chance));
const verdictLabel = computed(() => {
  if (odds.value.chance >= 1) return t("echoes.tuneOdds.goalMet");
  if (odds.value.chance <= 0) return t("echoes.tuneOdds.notPossible");
  return tuningVerdictText(verdict.value);
});
const verdictClass = computed(() => {
  if (odds.value.chance >= 1) return "text-success";
  if (odds.value.chance <= 0) return "text-error";
  return {
    likely: "text-info",
    "worth-a-shot": "text-warning",
    "long-grind": "text-warning",
    "very-rare": "text-error",
  }[verdict.value];
});
const verdictProgressClass = computed(() =>
  verdictClass.value.replace("text-", "progress-"),
);
const oneInLabel = computed(() => {
  const p = odds.value.chance;
  if (p >= 1) return t("echoes.tuneOdds.everyEcho");
  if (p <= 0) return t("echoes.tuneOdds.noTunes");
  return t("echoes.tuneOdds.aboutOneIn", { n: oneInText(p) });
});

const adviceTitle = computed(
  () =>
    ({
      met: t("echoes.tuneOdds.goalMet"),
      impossible: t("echoes.tuneOdds.advice.impossible"),
      keep: t("echoes.tuneOdds.advice.keep"),
      "fresh-better": t("echoes.tuneOdds.advice.freshBetter"),
      "no-goal": "",
    })[advice.value],
);
const adviceBody = computed(() => {
  const fresh = chanceText(freshOdds.value.chance);
  switch (advice.value) {
    case "met":
      return t("echoes.tuneOdds.adviceBody.met");
    case "impossible":
      return t("echoes.tuneOdds.adviceBody.impossible", { fresh });
    case "keep": {
      const line = listText(
        finalLine.value.map(({ stat, min }) =>
          min == null ? echoStatText(stat) : `${echoStatText(stat)} ≥ ${substatRollText(stat, min)}`,
        ),
      );
      const lineChance = freshLineOdds.value.chance;
      const chance = chanceText(lineChance);
      const sentence =
        lineChance > 0
          ? t("echoes.tuneOdds.adviceBody.keepOneIn", { line, chance, n: oneInText(lineChance) })
          : t("echoes.tuneOdds.adviceBody.keep", { line, chance });
      const times = timesFreshLine.value;
      const closer =
        times && times >= 1.05 ? ` ${t("echoes.tuneOdds.adviceBody.closer", { times: formatTimes(times) })}` : "";
      return `${sentence}${closer}`;
    }
    case "fresh-better":
      return t("echoes.tuneOdds.adviceBody.freshBetter", { fresh, mine: chanceText(odds.value.chance) });
    default:
      return "";
  }
});

function formatTimes(times: number): string {
  return times >= 10
    ? formatNumber(Math.round(times))
    : formatNumber(times, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const plannerQuery = computed(() => encodeTuningGoalQuery(goal.value));
</script>
