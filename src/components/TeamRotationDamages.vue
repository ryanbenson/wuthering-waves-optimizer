<template>
  <div class="card bg-base-100 shadow p-4" data-test-team-rotation-damages>
    <h3 class="font-semibold text-lg mb-2">{{ t("teamRotations.damages.title") }}</h3>
    <div v-if="!hasActions" class="opacity-70 text-sm">
      {{ t("teamRotations.damages.empty") }}
    </div>
    <template v-else>
      <h4 class="text">
        <span class="font-bold">{{ t("teamRotations.totalDmg") }}</span>
        {{ t("teamRotations.damageLine", { normal: displayDamage(result.total.normalDamage ?? 0), avg: displayDamage(result.total.avgDamage ?? 0), crit: displayDamage(result.total.critDamage ?? 0) }) }}
      </h4>
      <h4
        v-for="reading in dpsReadings"
        :key="reading.source"
        class="text"
        :data-test-team-rotation-dps="reading.source === 'typed' ? '' : reading.source">
        <span class="font-bold">{{ dpsReadingText(reading) }}</span>
        {{ t("teamRotations.damageLine", { normal: displayDamage(reading.dps.normal), avg: displayDamage(reading.dps.avg), crit: displayDamage(reading.dps.crit) }) }}
      </h4>
      <FrameDataNote v-if="frameLength && frameLength.gameFrames > 0" :missing="frameLength.missing" />
      <h4 v-if="result.total.healing" class="text calculation__damage__item--healing">
        <span class="font-bold">{{ t("results.totalHealing") }}</span>
        {{ displayDamage(result.total.healing) }}
      </h4>
      <h4 v-if="result.total.shield" class="text calculation__damage__item--shield">
        <span class="font-bold">{{ t("results.totalShield") }}</span>
        {{ displayDamage(result.total.shield) }}
      </h4>

      <div class="flex items-center justify-between gap-2 mt-4 mb-2 flex-wrap">
        <h4 class="font-semibold">{{ t("teamRotations.summary.damageByCharacter") }}</h4>
        <div class="join">
          <button
            v-for="option in CHART_DAMAGE_METRIC_OPTIONS"
            :key="option.value"
            type="button"
            class="btn btn-xs join-item"
            :class="{ 'btn-primary': damageMetric === option.value }"
            :data-test-team-rotation-damages-chart-metric="option.value"
            @click="damageMetric = option.value">
            {{ option.label }}
          </button>
        </div>
      </div>
      <TeamRotationDamageChart :per-character="result.perCharacter" :metric="damageMetric" />

      <table class="calculator__damages table table-zebra table-sm mt-4" data-test-team-rotation-actions-damage>
        <thead>
          <tr>
            <th>&nbsp;</th>
            <th class="w-20">{{ t("common.damage.normal") }}</th>
            <th class="w-20">{{ t("common.damage.average") }}</th>
            <th class="w-20">{{ t("common.damage.crit") }}</th>
          </tr>
        </thead>
        <tbody>
          <CalculatorDamage
            v-for="actionResult in result.actionResults"
            :key="`${actionResult.characterId}-${actionResult.attack.id}`"
            :attack-key="actionResult.attack.key"
            :character="actionResult.characterId"
            :character-avatar-url="characterImage(actionResult.characterId)"
            :type="actionResult.attack.type"
            :label="kitAttack(actionResult.characterId, actionResult.attack.key, actionResult.attack.label)"
            :english-label="actionResult.attack.label"
            :damage="actionResult.attack.damage"
            :count="actionResult.attack.count ?? 1"
            :is-enabled="actionResult.attack.isEnabled"
            :main-echo="actionResult.attack.mainEcho"
            :main-echo-rank="actionResult.attack.mainEchoRank"
            :original-is-enabled="actionResult.attack.originalIsEnabled"
            :always-crit="actionResult.attack.alwaysCrit"
            :data-test-team-rotation-action-damage="actionResult.attack.label"
            @selected-attack="
              (attackKey, damage, label) =>
                onSelectedAttack(attackKey, damage, label, actionResult.characterId)
            "></CalculatorDamage>
        </tbody>
      </table>
    </template>
  </div>
</template>

<script setup lang="ts">
import { dpsReadingText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { kitAttack } from "../i18n/kitText";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { displayDamage } from "../utils/numbers";
import { useSettingsStore } from "../stores/settings";
import {
  CHART_DAMAGE_METRIC_OPTIONS,
  resolveChartDamageMetric,
  type ChartDamageMetric,
} from "../utils/chartPreferences";
import CalculatorDamage from "./CalculatorDamage.vue";
import TeamRotationDamageChart from "./TeamRotationDamageChart.vue";
import FrameDataNote from "./FrameDataNote.vue";
import {
  rotationDpsReadings,
  type DamageAggregation,
  type RotationDps,
  type TeamRotationActionResult,
  type TeamRotationCharacterResult,
} from "../calculator/teamRotation";
import type { RotationLength } from "../calculator/rotationTiming";

const { t } = useUiText();

const props = defineProps<{
  result: {
    perCharacter: Record<string, TeamRotationCharacterResult>;
    actionResults: TeamRotationActionResult[];
    total: DamageAggregation;
    dps: RotationDps;
  };
  duration: number | string | null;
  /** Length from frame data, or null without any. */
  frameLength?: RotationLength | null;
}>();

// Frame data first, then the typed duration (ADR 0048).
const dpsReadings = computed(() =>
  rotationDpsReadings(props.result.total, props.duration, props.frameLength ?? null),
);

const emit = defineEmits<{
  "selected-attack": [attackKey: string, damage: Record<string, any>, label: string, characterId: string];
}>();

const hasActions = computed(() => Object.keys(props.result.perCharacter).length > 0);

const settingsStore = useSettingsStore();
const { config } = storeToRefs(settingsStore);
const damageMetric = ref<ChartDamageMetric>(
  resolveChartDamageMetric((config.value as { chartDamageMetric?: ChartDamageMetric })?.chartDamageMetric),
);

function characterImage(characterId: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${characterId}.png`;
}

function onSelectedAttack(
  attackKey: string,
  damage: Record<string, any>,
  label: string,
  characterId: string,
) {
  emit("selected-attack", attackKey, damage, label, characterId);
}
</script>
