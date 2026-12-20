<template>
  <AppModal ref="modalRef" :title="t('echoes.ratingHelp.title')" box-class="max-w-5xl" :lazy="false">
    <p class="mt-2">
      {{ t("echoes.ratingHelp.intro") }}
    </p>

    <h1 class="text-lg mt-4">{{ t("echoes.ratingHelp.pointsTitle") }}</h1>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.points1") }}
    </p>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.points2") }}
    </p>

    <h1 class="text-lg mt-4">{{ t("echoes.ratingHelp.ratingTitle") }}</h1>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.ratingBody") }}
    </p>
    <div class="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
      <div v-for="band in ECHO_RATING_GRADES" :key="band.grade" class="flex items-center gap-2">
        <span class="badge" :class="getRatingBadgeClasses(band.color)">{{ band.grade }}</span>
        <span class="opacity-70">{{ t("echoes.ratingHelp.range", { min: band.min, max: band.max }) }}</span>
      </div>
    </div>
    <p class="mt-2">
      <template v-for="(part, i) in withButton('echoes.ratingHelp.weights')" :key="i">
        <strong v-if="part.slot">{{ t("echoes.customizeWeights") }}</strong>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>

    <h1 class="text-lg mt-4">{{ t("echoes.ratingHelp.scoreTitle") }}</h1>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.score1") }}
    </p>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.score2") }}
    </p>

    <h2 class="text-base font-semibold mt-4">{{ t("echoes.ratingHelp.exampleTitle") }}</h2>
    <p class="mt-2">
      {{
        t("echoes.ratingHelp.exampleIntro", {
          critRate: echoStatText("CritRate"),
          critDmg: echoStatText("CritDMG"),
          atk: echoStatText("ATK"),
          liberation: echoStatText("ResonanceLiberationDMGBonus"),
        })
      }}
    </p>
    <table class="table table-sm mt-2 max-w-lg">
      <thead>
        <tr>
          <th>{{ t("echoes.ratingHelp.substat") }}</th>
          <th>{{ t("echoes.ratingHelp.roll") }}</th>
          <th>{{ t("echoes.ratingHelp.pointsFor") }}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>{{ echoStatText("CritDMG") }}</td>
          <td>{{ formatPlain(15) }}%</td>
          <td>{{ t("echoes.ratingHelp.decentRoll", { n: 3 }) }}</td>
        </tr>
        <tr>
          <td>{{ echoStatText("ATK") }}</td>
          <td>{{ formatPlain(8.6) }}%</td>
          <td>{{ t("echoes.ratingHelp.pointsOf8", { n: 4 }) }}</td>
        </tr>
        <tr>
          <td>{{ echoStatText("EnergyRegen") }}</td>
          <td>{{ formatPlain(10) }}%</td>
          <td>{{ t("echoes.ratingHelp.notPriority") }}</td>
        </tr>
        <tr>
          <td>{{ echoStatText("ResonanceLiberationDMGBonus") }}</td>
          <td>{{ formatPlain(10.9) }}%</td>
          <td>{{ t("echoes.ratingHelp.strongRoll", { n: 7 }) }}</td>
        </tr>
        <tr>
          <td>{{ echoStatText("ResonanceSkillDMGBonus") }}</td>
          <td>{{ formatPlain(11.6) }}%</td>
          <td>{{ t("echoes.ratingHelp.notPriority") }}</td>
        </tr>
      </tbody>
    </table>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.exampleResult", { critRate: echoStatText("CritRate"), percent: `${formatPlain(32)}%`, grade: "C" }) }}
    </p>

    <h2 class="text-base font-semibold mt-4">{{ t("echoes.ratingHelp.prioritiesTitle") }}</h2>
    <p class="mt-2">
      <template v-for="(part, i) in withButton('echoes.ratingHelp.priorities1')" :key="i">
        <strong v-if="part.slot">{{ t("echoes.customizeWeights") }}</strong>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.priorities2") }}
    </p>

    <h1 class="text-lg mt-4">{{ t("echoes.ratingHelp.asteriskTitle") }}</h1>
    <p class="mt-2">
      {{ t("echoes.ratingHelp.asteriskBody") }}
    </p>
  </AppModal>
</template>

<script setup lang="ts">
import { echoStatText } from "../i18n/ui/labels";
import { formatPlain } from "../i18n/formatNumber";
import { messageParts } from "../i18n/ui/messageParts";
import { useUiText } from "../i18n/ui";
import { ref } from "vue";
import { ECHO_RATING_GRADES } from "../echoes/rating";
import { getRatingBadgeClasses } from "../composables/useEchoRating";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

/** A message around the bold "Customize Weights" button name, in the language's own word order. */
function withButton(key: string) {
  return messageParts((values) => t(key, values), ["button"]);
}

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);

function triggerOpenModal() {
  modalRef.value?.triggerOpenModal();
}

function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });
</script>
