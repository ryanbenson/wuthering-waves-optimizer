<template>
  <div class="flex flex-col gap-8" data-test-info-cv>
    <header class="flex flex-col gap-2 max-w-3xl">
      <h1 class="text-3xl sm:text-4xl leading-tight font-extrabold text-base-content">
        {{ t("info.cv.title") }}

      </h1>
      <p class="text-lg leading-relaxed">
        {{ t("info.cv.intro") }}

      </p>
    </header>

    <section class="bg-base-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-5" data-test-cv-scorer>
      <h2 class="text-2xl font-bold">{{ t("info.cv.tryIt") }}</h2>
      <div class="flex flex-col gap-2">
        <div
          v-for="(substat, index) in SAMPLE_ECHO_SUBSTATS"
          :key="substat.stat"
          class="grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[13rem_minmax(0,1fr)_4.5rem] gap-x-3 gap-y-1 items-center">
          <span class="font-medium text-base-content">{{ echoStatText(substat.stat) }}</span>
          <div class="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto grid grid-cols-8 gap-1">
            <button
              v-for="(roll, rollIndex) in getSampleEchoRolls(index)"
              :key="roll"
              type="button"
              class="h-11 rounded"
              :class="rollIndex < tiers[index] ? 'bg-primary' : 'bg-base-300 hover:bg-base-100'"
              :aria-label="t('info.cv.rollAria', { stat: echoStatText(substat.stat), roll: formatNumber(roll), points: rollIndex + 1 })"
              :aria-pressed="tiers[index] === rollIndex + 1"
              :data-test-cv-roll="`${substat.stat}:${rollIndex + 1}`"
              @click="setTier(index, rollIndex + 1)"></button>
          </div>
          <span class="font-mono tabular-nums text-right text-base-content">{{ formatPlain(getSampleEchoRolls(index)[tiers[index] - 1]) }}%</span>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-3 pt-4 border-t border-base-300">
        <div class="flex flex-col gap-1">
          <span class="font-semibold">{{ t("info.cv.points") }}</span>
          <span class="font-mono tabular-nums text-4xl leading-none text-base-content" data-test-cv-points>
            {{ score.points }}<span class="text-lg">{{ t("info.cv.ofMax", { max: 40 }) }}</span>
          </span>
          <span class="text-sm leading-snug">
            {{ t("info.cv.pointsBody") }}

          </span>
        </div>
        <div class="flex flex-col gap-1">
          <span class="font-semibold">{{ t("info.cv.echoRating") }}</span>
          <span class="flex items-center gap-2">
            <span class="badge badge-lg font-bold" :class="getRatingBadgeClasses(score.color)" data-test-cv-grade>
              {{ score.grade }}
            </span>
            <span class="font-mono tabular-nums text-4xl leading-none text-base-content" data-test-cv-percent>{{ formatPlain(score.percent) }}%</span>
          </span>
          <span class="text-sm leading-snug">
            {{ t("info.cv.echoRatingBody") }}

          </span>
        </div>
        <div class="flex flex-col gap-1">
          <span class="font-semibold">{{ t("info.cv.critValue") }}</span>
          <span class="font-mono tabular-nums text-4xl leading-none text-base-content" data-test-cv-value>{{ formatPlain(formattedCv) }}%</span>
          <span class="text-sm leading-snug">
            {{ t("info.cv.critValueBody") }}

            <span class="font-mono">{{ formatPlain(score.critRate) }} × 2 + {{ formatPlain(score.critDamage) }}</span>
          </span>
        </div>
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="relative">
          <div class="flex gap-0.5 rounded-lg overflow-hidden" aria-hidden="true">
            <span
              v-for="band in ECHO_RATING_SCALE"
              :key="band.grade"
              class="flex items-center justify-center h-11 min-w-0 text-sm font-bold rounded-none"
              :class="getRatingBadgeClasses(band.color)"
              :style="{ flex: band.width }">
              {{ band.grade }}
            </span>
          </div>
          <span
            class="absolute -top-1.5 -bottom-1.5 w-1 -ml-0.5 rounded bg-base-content ring-2 ring-base-200"
            :style="{ left: `${score.scalePosition}%` }"
            aria-hidden="true"
            data-test-cv-marker></span>
        </div>
        <div class="flex gap-0.5" data-test-cv-echo-bands>
          <span
            v-for="band in ECHO_RATING_SCALE"
            :key="band.grade"
            class="min-w-0 text-xs text-center"
            :style="{ flex: band.width }">
            {{ band.min }}–{{ band.max }}
          </span>
        </div>
      </div>
    </section>

    <section class="bg-base-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-5">
      <div class="flex flex-col gap-2 max-w-3xl">
        <h2 class="text-2xl font-bold">{{ t("info.cv.twoGrades") }}</h2>
        <p class="leading-relaxed">
          <template v-for="(part, i) in twoGradesParts" :key="i">
            <strong v-if="part.slot === 'echoRating'" class="text-base-content">{{ t("info.cv.echoRating") }}</strong>
            <strong v-else-if="part.slot === 'substatScore'" class="text-base-content">{{ t("info.cv.substatScore") }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
      </div>
      <div class="grid gap-5 md:grid-cols-2">
        <GuideScreenshot :image="GUIDE_IMAGES.echoInventoryTile">
          <strong class="text-base-content">{{ t("info.cv.inventoryCaption") }}</strong>
          {{ t("info.cv.inventoryCaptionBody") }}
        </GuideScreenshot>
        <GuideScreenshot :image="GUIDE_IMAGES.echoEquippedTile">
          <strong class="text-base-content">{{ t("info.cv.equippedCaption", { name: lupa }) }}</strong>
          {{ t("info.cv.equippedCaptionBody", { name: lupa }) }}
        </GuideScreenshot>
      </div>
      <div class="flex flex-col gap-1.5">
        <h3 class="font-semibold text-base-content">{{ t("info.cv.bands") }}</h3>
        <div class="flex gap-0.5 rounded-lg overflow-hidden" aria-hidden="true">
          <span
            v-for="band in SUBSTAT_SCORE_GRADES"
            :key="band.grade"
            class="flex-1 flex items-center justify-center h-11 min-w-0 text-sm font-bold rounded-none"
            :class="getRatingBadgeClasses(band.color)">
            {{ band.grade }}
          </span>
        </div>
        <div class="flex gap-0.5" data-test-cv-substat-bands>
          <span v-for="band in SUBSTAT_SCORE_GRADES" :key="band.grade" class="flex-1 min-w-0 text-xs text-center">
            {{ band.min }}–{{ band.max }}%
          </span>
        </div>
        <p class="leading-relaxed pt-1.5">
          <template v-for="(part, i) in weightsParts" :key="i">
            <strong v-if="part.slot === 'button'" class="text-base-content">{{ t("info.cv.customizeWeights") }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
      </div>
    </section>

    <section class="flex flex-wrap gap-x-8 gap-y-3 leading-relaxed">
      <p class="flex-[1_1_26rem]">
        {{ t("info.cv.asterisk") }}
      </p>
      <p class="flex-[1_1_18rem]">
        <template v-for="(part, i) in nextParts" :key="i">
          <RouterLink v-if="part.slot === 'link'" to="/info/tuning-odds" class="link link-primary">{{ t("info.cv.nextLink") }}</RouterLink>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { characterDisplayName, echoDisplayName } from "../../i18n/displayNames";
import { formatNumber, formatPlain } from "../../i18n/formatNumber";
import { messageParts } from "../../i18n/ui/messageParts";
import { echoStatText } from "../../i18n/ui/labels";
import { useUiText } from "../../i18n/ui";
import { computed, ref } from "vue";
import { useDocumentTitle } from "../../composables/useDocumentTitle";
import { SUBSTAT_SCORE_GRADES } from "../../echoes/rating";
import { getRatingBadgeClasses } from "../../composables/useEchoRating";
import { GUIDE_IMAGES } from "../../content/guides/images";
import {
  ECHO_RATING_SCALE,
  SAMPLE_ECHO_SUBSTATS,
  getSampleEchoRolls,
  scoreSampleEcho,
} from "../../utils/echoScoreExplainer";
import GuideScreenshot from "../guides/GuideScreenshot.vue";

const { t } = useUiText();

useDocumentTitle(
  "CV & Echo Rating — Wuthering Waves Calculator & Optimizer",
  "What CV (Crit Value), Echo Rating, and Substat Score mean for Wuthering Waves echo substats.",
);

const tiers = ref([4, 6, 5, 3, 4]);
// The screenshots show Lupa; her name follows the language showing.
const lupa = computed(() => characterDisplayName("Lupa", "Lupa"));
const twoGradesParts = computed(() =>
  messageParts((values) => t("info.cv.twoGradesBody", values), ["echoRating", "substatScore"], {
    name: lupa.value,
    echo: echoDisplayName("LionessofGlory", "Lioness of Glory"),
  }),
);
const weightsParts = computed(() => messageParts((values) => t("info.cv.weightsBody", values), ["button"]));
const nextParts = computed(() => messageParts((values) => t("info.cv.next", values), ["link"]));
const score = computed(() => scoreSampleEcho(tiers.value));
const formattedCv = computed(() => Number(score.value.critValue.toFixed(1)));

function setTier(index: number, tier: number) {
  tiers.value = tiers.value.map((current, i) => (i === index ? tier : current));
}
</script>
