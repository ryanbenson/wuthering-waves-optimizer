<template>
  <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-4" data-test-optimizer-workspace-spotlight>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <span class="badge" :class="rank === 0 ? 'badge-primary' : ''">
        {{ rank === 0 ? t("optimizer.spotlight.best", { n: rank + 1 }) : t("optimizer.spotlight.loadout", { n: rank + 1 }) }}
      </span>
      <OptimizerEquipButton
        :character="character"
        :loadout="loadout as LoadoutEcho[]"
        test-attr="data-test-optimizer-workspace-equip-btn"
        :label="t('optimizer.spotlight.equip')" />
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
      <CalculatorOptimizerResultLoadoutEcho
        v-for="echo in sortedLoadout"
        :key="String((echo as any).echoId)"
        :rank="(echo as any).rank"
        :type="(echo as any).type"
        :echo-id="(echo as any).echoId"
        :echo-set="(echo as any).echoSet"
        :stat="(echo as any).stat"
        :echo="(echo as any).echo"
        :echo-sub-stats-type-1="(echo as any).echoSubStatsType1"
        :echo-sub-stats-value-1="(echo as any).echoSubStatsValue1"
        :echo-sub-stats-type-2="(echo as any).echoSubStatsType2"
        :echo-sub-stats-value-2="(echo as any).echoSubStatsValue2"
        :echo-sub-stats-type-3="(echo as any).echoSubStatsType3"
        :echo-sub-stats-value-3="(echo as any).echoSubStatsValue3"
        :echo-sub-stats-type-4="(echo as any).echoSubStatsType4"
        :echo-sub-stats-value-4="(echo as any).echoSubStatsValue4"
        :echo-sub-stats-type-5="(echo as any).echoSubStatsType5"
        :echo-sub-stats-value-5="(echo as any).echoSubStatsValue5"
        :hide-inventory="true"
        class="w-full"></CalculatorOptimizerResultLoadoutEcho>
    </div>

    <div class="divider my-0"></div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div v-if="contextTargetType === 'Attack'" class="flex flex-col gap-2">
        <div class="text-xs font-bold uppercase tracking-wider opacity-50">
          {{ attackLabel }}
        </div>
        <CalculatorOptimizerResultDamage
          v-if="attackInfo"
          :attack-info="attackInfo"
          :attack-label="attackLabel"
          :all-damages="allDamages"
          :target-value="targetValue"></CalculatorOptimizerResultDamage>
      </div>
      <div v-if="contextTargetType === 'Rotation'" class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <div
            class="text-xs font-bold uppercase tracking-wider opacity-50"
            data-test-optimizer-workspace-rotation-name>
            {{ rotationName }}
          </div>
          <button
            type="button"
            class="btn btn-xs btn-neutral"
            @click="showRotationDetails = !showRotationDetails">
            {{ showRotationDetails ? t("optimizer.spotlight.hideDetails") : t("optimizer.spotlight.showDetails") }}
          </button>
        </div>
        <CalculatorOptimizerResultRotationDamage
          :character="character"
          :rotation="rotationPayload"
          :all-damages="allDamages"
          :rotation-id="rotationId ?? ''"
          hide-toggle
          v-model="showRotationDetails"></CalculatorOptimizerResultRotationDamage>
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-bold uppercase tracking-wider opacity-50">
            {{ t("optimizer.spotlight.highlights") }}
          </div>
          <button
            type="button"
            class="btn btn-xs btn-neutral"
            @click="showFullStats = !showFullStats">
            {{ showFullStats ? t("optimizer.spotlight.hideDetails") : t("optimizer.spotlight.showDetails") }}
          </button>
        </div>
        <OptimizerWorkspaceResultHighlights
          :final-stats="finalStats"
          :total-atk="totalAtk"
          :total-hp="totalHp"
          :total-def="totalDef"
          :total-crit-rate="totalCritRate"
          :total-crit-dmg="totalCritDmg"
          :energy-regen="energyRegen"
          :current-stat-parts="currentStatParts"></OptimizerWorkspaceResultHighlights>
        <CalculatorOptimizerResultStats
          v-if="showFullStats"
          :character-element="characterElement"
          :final-stats="finalStats"
          :total-atk="totalAtk"
          :total-hp="totalHp"
          :total-def="totalDef"
          :total-crit-rate="totalCritRate"
          :total-crit-dmg="totalCritDmg"
          :energy-regen="energyRegen"
          :current-stat-parts="currentStatParts"
          :target-value="targetValue"></CalculatorOptimizerResultStats>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
import { kitAttack } from "../../i18n/kitText";
import OptimizerEquipButton from "../OptimizerEquipButton.vue";
import type { CurrentStatParts } from "../../utils/statDeltas";
import { computed, ref } from "vue";
import CalculatorOptimizerResultLoadoutEcho from "../CalculatorOptimizerResultLoadoutEcho.vue";
import CalculatorOptimizerResultDamage from "../CalculatorOptimizerResultDamage.vue";
import CalculatorOptimizerResultRotationDamage, {
  type RotationPayload,
} from "../CalculatorOptimizerResultRotationDamage.vue";
import CalculatorOptimizerResultStats from "../CalculatorOptimizerResultStats.vue";
import OptimizerWorkspaceResultHighlights from "./OptimizerWorkspaceResultHighlights.vue";
import { sortLoadoutForDisplay } from "./optimizerLoadoutSort";
import type { LoadoutEcho } from "../../calculator/syncOptimizerBuffs";

const { t } = useUiText();

defineOptions({ name: "OptimizerWorkspaceSpotlight" });

const props = withDefaults(
  defineProps<{
    character: string;
    rank: number;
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

const showFullStats = ref(false);
const showRotationDetails = ref(false);

const sortedLoadout = computed(() => sortLoadoutForDisplay(props.loadout as any[]));

const context = computed(() => props.context ?? {});
const contextTargetType = computed(() => context.value.targetType as string | undefined);

const attackLabel = computed(() => {
  if (contextTargetType.value !== "Attack") return undefined;
  const attacks = context.value.attacks as Array<{ key?: string; label?: string }> | undefined;
  const label = attacks?.[0]?.label;
  // In the chosen language (#783).
  return label ? kitAttack(props.character, attacks?.[0]?.key, label) : label;
});

type AttackResultRow = Record<string, unknown> & { damage: Record<string, unknown> };

const attackInfo = computed((): AttackResultRow | undefined => {
  if (contextTargetType.value !== "Attack") return undefined;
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
  return r ?? { attacks: [], damageAggregation: {} };
});

const finalStats = computed(
  () => (context.value.finalStats ?? {}) as Record<string, number> & { totalCritDMG?: number },
);
</script>
