<template>
  <div
    class="optimizer-result bg-neutral rounded-xl p-4 mt-4"
    :data-test-optimizer-result-id="id"
    :data-test-optimizer-results-index="index">
    <div
      class="optimizer-result__header flex justify-between mb-2 items-center">
      <span class="badge">{{ t("optimizer.spotlight.loadout", { n: index + 1 }) }}</span>
      <OptimizerEquipButton
        :character="character"
        :loadout="loadout as LoadoutEcho[]"
        test-attr="data-test-optimizer-results-equip-btn"
        :label="t('optimizer.result.equip')" />
    </div>
    <CalculatorOptimizerResultLoadout :loadout="loadout" />
    <div class="optimizer_result_target">
      <div v-if="contextTargetType === 'Attack'">
        <h3 class="my-2 text-center">{{ t("optimizer.result.attack") }}</h3>
        <CalculatorOptimizerResultDamage
          v-if="attackInfo"
          :attack-info="attackInfo"
          :attack-label="attackLabel"
          :all-damages="allDamages"
          :target-value="targetValue" />
      </div>
      <div v-if="contextTargetType === 'Rotation'">
        <h3 class="my-2 text-center" data-test-optimizer-result-rotation-name>
          {{ rotationName }}
        </h3>
        <CalculatorOptimizerResultRotationDamage
          :character="character"
          :rotation="rotationPayload"
          :all-damages="allDamages"
          :rotation-id="rotationId ?? ''" />
      </div>
    </div>
    <div class="optimizer_result_stats">
      <h3 class="mb-2 mt-4 text-center">{{ t("optimizer.result.basicStats") }}</h3>
      <CalculatorOptimizerResultStats
        :character-element="characterElement"
        :final-stats="finalStats"
        :total-atk="totalAtk"
        :total-hp="totalHp"
        :total-def="totalDef"
        :total-crit-rate="totalCritRate"
        :total-crit-dmg="totalCritDmg"
        :energy-regen="energyRegen"
        :current-stat-parts="currentStatParts"
        :target-value="targetValue" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { kitAttack } from "../i18n/kitText";
import OptimizerEquipButton from "./OptimizerEquipButton.vue";
import type { CurrentStatParts } from "../utils/statDeltas";
import { computed } from "vue";
import CalculatorOptimizerResultStats from "./CalculatorOptimizerResultStats.vue";
import CalculatorOptimizerResultDamage from "./CalculatorOptimizerResultDamage.vue";
import CalculatorOptimizerResultLoadout from "./CalculatorOptimizerResultLoadout.vue";
import CalculatorOptimizerResultRotationDamage, {
  type RotationPayload,
} from "./CalculatorOptimizerResultRotationDamage.vue";
import type { LoadoutEcho } from "../calculator/syncOptimizerBuffs";

const { t } = useUiText();

defineOptions({ name: "CalculatorOptimizerResult" });

const props = withDefaults(
  defineProps<{
    character: string;
    id: string;
    index: number;
    targetType: string;
    targetValue: string;
    loadout?: unknown[];
    context?: Record<string, unknown>;
    characterElement: string;
    allDamages?: unknown;
    totalAtk: number;
    totalHp: number;
    totalDef: number;
    totalCritRate: number;
    totalCritDmg: number;
    energyRegen: number;
    currentStatParts?: CurrentStatParts | null;
  }>(),
  {
    loadout: () => [],
    context: () => ({}),
    allDamages: () => [],
  },
);


const context = computed(() => props.context ?? {});

const contextTargetType = computed(
  () => context.value.targetType as string | undefined,
);

const attackLabel = computed(() => {
  if (contextTargetType.value !== "Attack") {
    return undefined;
  }
  const attacks = context.value.attacks as
    | Array<{ key?: string; label?: string }>
    | undefined;
  const label = attacks?.[0]?.label;
  // In the chosen language (#783).
  return label ? kitAttack(props.character, attacks?.[0]?.key, label) : label;
});

type AttackResultRow = Record<string, unknown> & {
  damage: Record<string, unknown>;
};

const attackInfo = computed((): AttackResultRow | undefined => {
  if (contextTargetType.value !== "Attack") {
    return undefined;
  }
  const attacks = context.value.attacks as AttackResultRow[] | undefined;
  return attacks?.[0];
});

const rotationName = computed(
  () =>
    (context.value.rotation as { name?: string } | undefined)?.name ??
    (context.value.attacks as { name?: string } | undefined)?.name ??
    null,
);

const rotationId = computed(
  () =>
    (context.value.rotation as { id?: string } | undefined)?.id ??
    (context.value.attacks as { id?: string } | undefined)?.id ??
    null,
);

const rotationPayload = computed((): RotationPayload => {
  const r = context.value.rotation as RotationPayload | undefined;
  return (
    r ?? {
      attacks: [],
      damageAggregation: {},
    }
  );
});

const finalStats = computed(
  () =>
    (context.value.finalStats ?? {}) as Record<string, number> & {
      totalAtk?: number;
      totalHp?: number;
      totalDef?: number;
      totalCritRate?: number;
      totalCritDMG?: number;
      energyRegen?: number;
      basicAttackDMGBonus?: number;
      heavyAttackDMGBonus?: number;
      resonanceSkillDMGBonus?: number;
      resonanceLiberationDMGBonus?: number;
      glacio?: number;
      fusion?: number;
      electro?: number;
      aero?: number;
      spectro?: number;
      havoc?: number;
      healingBonus?: number;
    },
);
</script>

<style>
html[data-theme-style="light"] {
  .optimizer-result {
    background-color: oklch(var(--nc));
  }
}
</style>
