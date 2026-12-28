<template>
  <div class="flex flex-col gap-4" data-test-transducer-goal>
    <div class="flex flex-col gap-2">
      <h3 class="font-semibold">{{ t("echoes.transducer.goalTitle") }}</h3>
      <TuningGoalEditor :model-value="goal" :met="odds?.met" @update:model-value="setGoal" />
    </div>

    <div class="rounded-xl bg-base-200 p-4 flex flex-col gap-3" aria-live="polite">
      <p v-if="!odds" class="text-sm opacity-70" data-test-transducer-goal-empty>
        {{ t("echoes.transducer.goalEmpty") }}
      </p>
      <p v-else-if="odds.average === 0" class="font-semibold text-success" data-test-transducer-goal-met>
        {{ t("echoes.transducer.goalMet") }}
      </p>
      <template v-else>
        <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <span class="text-4xl font-semibold leading-none tabular-nums" data-test-transducer-goal-average>
            {{ averageText }}
          </span>
          <span>{{ t("echoes.transducer.average") }}</span>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div v-for="mark in marks" :key="mark.chance" class="rounded-lg bg-base-100 p-3">
            <div class="text-xl font-bold tabular-nums" :data-test-transducer-goal-mark="mark.chance">
              {{ formatNumber(mark.spent) }}
            </div>
            <div class="text-xs opacity-70">{{ t("echoes.transducer.forChance", { chance: mark.chance }) }}</div>
          </div>
        </div>
        <div class="border-t border-base-300 pt-3 text-sm" data-test-transducer-goal-next>
          <div>
            <span class="font-semibold">{{ t("echoes.transducer.nextStep") }}</span>
            {{ nextStepText }}
          </div>
          <div class="opacity-70">{{ t("echoes.transducer.cost", { n: odds.cost }, odds.cost) }}</div>
        </div>
      </template>
    </div>
    <p class="text-xs opacity-70">{{ t("echoes.transducer.goalNote") }}</p>
  </div>
</template>

<script setup lang="ts">
// "Set a goal": how many Transducers the wanted substats take from the echo's
// current ones (ADR 0072). The goal is the one the Odds dialog uses.
import { computed } from "vue";
import { useTuningGoal } from "../composables/useTuningGoal";
import type { EchoSubstat } from "../echoes/transducer";
import { transducerGoalOdds } from "../echoes/transducerOdds";
import { formatNumber } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { echoStatText, listText } from "../i18n/ui/labels";
import TuningGoalEditor from "./TuningGoalEditor.vue";

const { t } = useUiText();

defineOptions({ name: "TransducerGoalPanel" });

const props = defineProps<{ current: EchoSubstat[] }>();

const { goal, setGoal } = useTuningGoal();

const odds = computed(() => transducerGoalOdds(props.current, goal.value));

const averageText = computed(() => {
  const average = odds.value?.average ?? 0;
  return formatNumber(average, { maximumFractionDigits: average < 100 ? 1 : 0 });
});

const marks = computed(() => [
  { chance: 50, spent: odds.value?.half ?? 0 },
  { chance: 90, spent: odds.value?.ninety ?? 0 },
]);

const nextStepText = computed(() => {
  const lock = odds.value?.lock ?? [];
  return lock.length
    ? t("echoes.transducer.lockThese", { stats: listText(lock.map((stat) => echoStatText(stat))) })
    : t("echoes.transducer.lockNothing");
});
</script>
