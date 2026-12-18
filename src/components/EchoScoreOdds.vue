<template>
  <!-- A finished echo: how likely a fresh one is to beat it. -->
  <section
    v-if="isFinished"
    class="rounded-xl bg-base-200 p-4 flex flex-col gap-3"
    data-test-echo-better-odds>
    <h3 class="text-xs font-semibold uppercase tracking-wide opacity-60">{{ t("echoes.scoreOdds.betterTitle") }}</h3>
    <p class="text-sm" data-test-echo-score-percentile>
      <template v-for="(part, i) in finishedParts" :key="i">
        <span v-if="part.slot === 'badge'" class="badge badge-sm border tabular-nums" :class="gradeBadge(score.grade)">
          {{ score.grade }} {{ formatNumber(Math.round(score.percent)) }}%</span
        >
        <span v-else-if="part.slot === 'share'" class="font-semibold tabular-nums">{{ formatShare(percentile) }}</span>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>

    <div class="flex flex-col gap-1.5">
      <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.betterMeans") }}</span>
      <div class="flex flex-wrap gap-1.5" role="group" :aria-label="t('echoes.scoreOdds.betterMeansAria')">
        <button
          v-for="option in targetOptions"
          :key="option.key"
          type="button"
          class="btn btn-xs"
          :class="option.key === targetKey ? 'btn-primary' : 'btn-ghost border-base-300'"
          :aria-pressed="option.key === targetKey"
          :data-test-echo-score-target="option.key"
          @click="selectTarget(option.key)">
          {{ option.label }}
        </button>
      </div>
    </div>

    <p class="text-sm">{{ t("echoes.scoreOdds.freshGetsTo", { target: targetLabel }) }}</p>
    <div class="flex items-end gap-3 flex-wrap">
      <span class="text-4xl font-semibold leading-none tabular-nums" data-test-echo-better-odds-chance>
        {{ chanceText(freshOdds.chance) }}
      </span>
      <div class="flex flex-col gap-0.5 pb-0.5">
        <span class="text-sm font-semibold" :class="betterVerdictClass">{{ betterVerdictLabel }}</span>
        <span class="text-xs opacity-70">{{ oneInLabel(freshOdds.chance, "fresh") }}</span>
      </div>
    </div>
    <div v-if="freshOdds.chance > 0" class="grid grid-cols-2 gap-2 text-sm">
      <div class="flex flex-col gap-0.5">
        <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.coinFlip") }}</span>
        <span class="tabular-nums">{{ formatEchoCount(echoesForConfidence(freshOdds.chance, 0.5)) }}</span>
      </div>
      <div class="flex flex-col gap-0.5">
        <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.sure90") }}</span>
        <span class="tabular-nums">{{ formatEchoCount(echoesForConfidence(freshOdds.chance, 0.9)) }}</span>
      </div>
    </div>
    <div v-if="freshOdds.chance > 0" class="flex flex-col gap-1" data-test-echo-better-odds-cost>
      <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.resourcesToFind") }}</span>
      <EchoResourceCostTable :rows="betterCostRows" />
      <span class="text-xs opacity-60">
        {{ t("echoes.scoreOdds.feedNote", { target: targetLabel, exp: FEED_EXP_PERCENT, tuners: FEED_TUNER_PERCENT }) }}
      </span>
    </div>
    <p class="text-xs opacity-70" data-test-echo-score-explainer>
      {{ explainer }}
      <button
        type="button"
        class="link link-primary"
        data-test-echo-tune-odds-edit-weights
        @click="emit('edit-weights')">
        {{ t("echoes.scoreOdds.editWeights") }}
      </button>
    </p>
  </section>

  <!-- A partly tuned echo: where it can finish, against a fresh one. -->
  <template v-else>
    <section class="rounded-xl bg-base-200 p-4 flex flex-col gap-3" data-test-echo-score-odds>
      <h3 class="text-xs font-semibold uppercase tracking-wide opacity-60">{{ t("echoes.scoreOdds.whereFinish") }}</h3>
      <p class="text-sm">
        <template v-for="(part, i) in soFarParts" :key="i">
          <span v-if="part.slot === 'badge'" class="badge badge-sm border tabular-nums" :class="gradeBadge(score.grade)">
            {{ score.grade }} {{ formatNumber(Math.round(score.percent)) }}%</span
          >
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
      <table class="w-full text-sm">
        <thead>
          <tr class="text-xs opacity-60">
            <th class="text-left font-normal pb-1">{{ t("echoes.scoreOdds.finishesAt") }}</th>
            <th class="text-right font-normal pb-1 pl-2">{{ t("echoes.scoreOdds.thisEcho") }}</th>
            <th class="text-right font-normal pb-1 pl-2">{{ t("echoes.scoreOdds.freshEcho") }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="option in targetOptions"
            :key="option.key"
            class="cursor-pointer hover:bg-base-300"
            :class="{ 'bg-base-300 font-semibold': option.key === targetKey }"
            :data-test-echo-score-grade-row="option.key"
            @click="selectTarget(option.key)">
            <td class="py-1 pl-1">
              <button type="button" class="flex items-center gap-1.5" :aria-pressed="option.key === targetKey">
                <span class="badge badge-sm border" :class="gradeBadge(option.key)">{{ option.key }}</span>
                <span class="opacity-80">{{ t("echoes.scoreOdds.orHigher") }}</span>
              </button>
            </td>
            <td class="text-right tabular-nums pl-2">{{ chanceText(option.echoChance ?? 0) }}</td>
            <td class="text-right tabular-nums pl-2 pr-1">{{ chanceText(option.freshChance) }}</td>
          </tr>
        </tbody>
      </table>
      <div v-if="echoOdds" class="flex items-end gap-3 flex-wrap">
        <span class="text-4xl font-semibold leading-none tabular-nums" data-test-echo-score-chance>
          {{ chanceText(echoOdds.chance) }}
        </span>
        <div class="flex flex-col gap-0.5 pb-0.5">
          <span class="text-sm font-semibold" :class="verdictClass">{{ verdictLabel }}</span>
          <span class="text-xs opacity-70">{{ t("echoes.scoreOdds.toReach", { target: targetLabel, oneIn: oneInLabel(echoOdds.chance, "likeThis") }) }}</span>
        </div>
      </div>
    </section>

    <section
      v-if="advice"
      class="alert text-sm items-start"
      :class="advice === 'keep' || advice === 'met' ? 'alert-info' : 'alert-warning'"
      :data-test-echo-score-advice="advice">
      <div class="flex flex-col gap-1">
        <span class="font-semibold">{{ adviceTitle }}</span>
        <span>{{ adviceBody }}</span>
      </div>
    </section>

    <section v-if="echoOdds && echoOdds.chance > 0" class="flex flex-col gap-1.5" data-test-echo-score-cost>
      <EchoResourceCostTable :rows="unfinishedCostRows" />
      <span class="text-xs opacity-60">
        {{ t("echoes.scoreOdds.unfinishedNote", { target: targetLabel, exp: FEED_EXP_PERCENT, tuners: FEED_TUNER_PERCENT }) }}
      </span>
    </section>

    <p class="text-xs opacity-70" data-test-echo-score-explainer>
      {{ explainer }}
      <button
        type="button"
        class="link link-primary"
        data-test-echo-tune-odds-edit-weights
        @click="emit('edit-weights')">
        {{ t("echoes.scoreOdds.editWeights") }}
      </button>
    </p>
  </template>
</template>

<script setup lang="ts">
import { formatNumber } from "../i18n/formatNumber";
import { messageParts } from "../i18n/ui/messageParts";
import { chanceText, oneInText, tuningVerdictText } from "../i18n/ui/echoOdds";
import { useUiText } from "../i18n/ui";
// The build's Odds (EchoTuneOddsTab, build context): the echo judged by
// the build character's Substat Score, by grade. "Better" is a grade the
// user can pick — by default the next one up. See useEchoScoreOdds and
// docs/adr/0044-echo-tuning-odds.md.
import { computed } from "vue";
import { FEED_EXP_REFUND, FEED_TUNER_REFUND } from "../echoes/levelingCost";
import {
  ECHO_SUBSTAT_SLOTS,
  echoesForConfidence,
  getTuningVerdict,
  type TunedSubstats,
} from "../echoes/tuningOdds";
import { getRatingBadgeClasses } from "../composables/useEchoRating";
import { SCORE_GRADE_COLORS, useEchoScoreOdds } from "../composables/useEchoScoreOdds";
import EchoResourceCostTable, { type EchoResourceCostRow } from "./EchoResourceCostTable.vue";

const { t } = useUiText();

defineOptions({ name: "EchoScoreOdds" });

const props = defineProps<{ tuned: TunedSubstats; character: string }>();
const emit = defineEmits<{ "edit-weights": [] }>();

const {
  characterName,
  tuned,
  isFinished,
  score,
  percentile,
  targetOptions,
  targetKey,
  targetLabel,
  selectTarget,
  freshOdds,
  echoOdds,
  freshResources,
  echoResourcesFromHere,
  advice,
} = useEchoScoreOdds(
  () => props.tuned,
  () => props.character,
);

const FEED_EXP_PERCENT = Math.round(FEED_EXP_REFUND * 100);
const FEED_TUNER_PERCENT = Math.round(FEED_TUNER_REFUND * 100);

function gradeBadge(grade: string): string[] {
  return getRatingBadgeClasses(SCORE_GRADE_COLORS[grade] ?? "white");
}

const explainer = computed(() => t("echoes.scoreOdds.explainer", { name: characterName.value }));

// The two sentences around the styled score badge (and share), in each language's word order.
const finishedParts = computed(() =>
  messageParts((values) => t("echoes.scoreOdds.finished", values), ["badge", "share"], {
    name: characterName.value,
  }),
);
const soFarParts = computed(() =>
  messageParts((values) => t("echoes.scoreOdds.soFar", values), ["badge"], {
    name: characterName.value,
    n: tuned.value.length,
    total: ECHO_SUBSTAT_SLOTS,
  }),
);

function formatShare(share: number): string {
  const pct = share * 100;
  if (pct >= 99.95) return `${formatNumber(99.9)}%`;
  return pct >= 10
    ? `${formatNumber(Math.floor(pct))}%`
    : `${formatNumber(pct, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

function oneInLabel(chance: number, kind: "fresh" | "likeThis"): string {
  if (chance >= 1) return kind === "fresh" ? t("echoes.scoreOdds.everyFresh") : t("echoes.tuneOdds.everyEcho");
  if (chance <= 0) return t("echoes.scoreOdds.noRolls");
  const n = oneInText(chance);
  return kind === "fresh" ? t("echoes.scoreOdds.aboutFresh", { n }) : t("echoes.tuneOdds.aboutOneIn", { n });
}

function formatEchoCount(count: number): string {
  if (!Number.isFinite(count)) return t("echoes.scoreOdds.never");
  return t("echoes.scoreOdds.echoCount", { n: formatNumber(count) }, count);
}

// A finished echo that's hard to beat is good news, so rare reads green.
const betterVerdictLabel = computed(() =>
  freshOdds.value.chance <= 0
    ? t("echoes.scoreOdds.cantBeBeaten")
    : tuningVerdictText(getTuningVerdict(freshOdds.value.chance)),
);
const betterVerdictClass = computed(() => {
  if (freshOdds.value.chance <= 0) return "text-success";
  return {
    likely: "text-warning",
    "worth-a-shot": "text-warning",
    "long-grind": "text-info",
    "very-rare": "text-success",
  }[getTuningVerdict(freshOdds.value.chance)];
});

const verdictLabel = computed(() => {
  const chance = echoOdds.value?.chance ?? 0;
  if (chance >= 1) return t("echoes.scoreOdds.alreadyThere");
  if (chance <= 0) return t("echoes.tuneOdds.notPossible");
  return tuningVerdictText(getTuningVerdict(chance));
});
const verdictClass = computed(() => {
  const chance = echoOdds.value?.chance ?? 0;
  if (chance >= 1) return "text-success";
  if (chance <= 0) return "text-error";
  return {
    likely: "text-info",
    "worth-a-shot": "text-warning",
    "long-grind": "text-warning",
    "very-rare": "text-error",
  }[getTuningVerdict(chance)];
});

const betterCostRows = computed<EchoResourceCostRow[]>(() => [
  { key: "each", label: t("echoes.scoreOdds.costEach"), resources: freshResources.value.perAttempt },
  { key: "per-better", label: t("echoes.scoreOdds.costPerBetter"), resources: freshResources.value.perSuccess },
  {
    key: "per-better-fed",
    label: t("echoes.scoreOdds.costFed"),
    resources: freshResources.value.perSuccessFed,
    emphasis: true,
  },
]);

const unfinishedCostRows = computed<EchoResourceCostRow[]>(() => [
  { key: "from-here", label: t("echoes.scoreOdds.costThisFromHere"), resources: echoResourcesFromHere.value },
  {
    key: "fresh-per-success",
    label: t("echoes.scoreOdds.costFreshPerSuccess"),
    resources: freshResources.value.perSuccessFed,
  },
]);

const adviceTitle = computed(
  () =>
    ({
      met: t("echoes.scoreOdds.advice.already", { target: targetLabel.value }),
      impossible: t("echoes.scoreOdds.advice.cantReach", { target: targetLabel.value }),
      keep: t("echoes.tuneOdds.advice.keep"),
      "fresh-better": t("echoes.tuneOdds.advice.freshBetter"),
    })[advice.value ?? "keep"],
);
const adviceBody = computed(() => {
  const fresh = chanceText(freshOdds.value.chance);
  const mine = chanceText(echoOdds.value?.chance ?? 0);
  switch (advice.value) {
    case "met":
      return t("echoes.scoreOdds.adviceBody.met");
    case "impossible":
      return t("echoes.scoreOdds.adviceBody.impossible", { fresh });
    case "keep":
      return t("echoes.scoreOdds.adviceBody.keep", { target: targetLabel.value, mine, fresh });
    case "fresh-better":
      return t("echoes.scoreOdds.adviceBody.freshBetter", { target: targetLabel.value, mine, fresh });
    default:
      return "";
  }
});
</script>
