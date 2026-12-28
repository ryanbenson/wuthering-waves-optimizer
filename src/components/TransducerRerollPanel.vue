<template>
  <div class="flex flex-col gap-3" data-test-transducer-panel>
    <div class="flex flex-col gap-1.5">
      <div class="grid grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] gap-2 text-xs font-semibold opacity-70">
        <span>{{ t("echoes.transducer.lock") }}</span>
        <span>{{ t("echoes.transducer.now") }}</span>
        <span>{{ t("echoes.transducer.newRoll") }}</span>
      </div>
      <div
        v-for="(substat, i) in current"
        :key="i"
        class="grid grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] gap-2"
        :data-test-transducer-row="i">
        <button
          type="button"
          class="btn btn-square h-full min-h-10 w-full"
          :class="locked[i] ? 'btn-primary' : 'btn-outline border-base-300'"
          :aria-pressed="locked[i]"
          :aria-label="t('echoes.transducer.lockStat', { stat: echoStatText(substat[0]) })"
          :data-test-transducer-lock="i"
          @click="emit('toggle-lock', i)">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path :d="locked[i] ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'" />
          </svg>
        </button>
        <TransducerSubstat :substat="substat" data-test-transducer-now />
        <TransducerSubstat
          :substat="rolled?.[i] ?? null"
          :dimmed="isUnchanged(i)"
          data-test-transducer-new />
      </div>
    </div>

    <div class="flex flex-wrap justify-between gap-x-3 text-sm">
      <span class="opacity-70">{{ lockedText }}</span>
      <span class="font-semibold" data-test-transducer-cost>
        {{ cost == null ? t("echoes.transducer.allLocked") : t("echoes.transducer.cost", { n: cost }, cost) }}
      </span>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="btn btn-primary flex-1"
        :disabled="cost == null"
        data-test-transducer-reroll
        @click="emit('reroll')">
        {{ t("echoes.transducer.reroll") }}
      </button>
      <button
        type="button"
        class="btn btn-outline flex-1"
        :disabled="!rolled"
        data-test-transducer-keep
        @click="emit('keep')">
        {{ t("echoes.transducer.keep") }}
      </button>
    </div>
    <p class="text-xs opacity-70">{{ t("echoes.transducer.note") }}</p>
  </div>
</template>

<script setup lang="ts">
// The lock / Now / New roll table and its buttons (ADR 0072). It holds no
// state and saves nothing: useTransducer does, through the host.
import { computed } from "vue";
import type { EchoSubstat } from "../echoes/transducer";
import { useUiText } from "../i18n/ui";
import { echoStatText } from "../i18n/ui/labels";
import TransducerSubstat from "./TransducerSubstat.vue";

const { t } = useUiText();

defineOptions({ name: "TransducerRerollPanel" });

const props = defineProps<{
  current: EchoSubstat[];
  rolled: EchoSubstat[] | null;
  locked: boolean[];
  /** Transducers for the next reroll; null when every substat is locked. */
  cost: number | null;
}>();

const emit = defineEmits<{ "toggle-lock": [index: number]; reroll: []; keep: [] }>();

const lockedText = computed(() => {
  const n = props.locked.filter(Boolean).length;
  return n ? t("echoes.transducer.lockedCount", { n }) : t("echoes.transducer.nothingLocked");
});

function isUnchanged(i: number): boolean {
  const next = props.rolled?.[i];
  return Boolean(next) && next![0] === props.current[i][0] && next![1] === props.current[i][1];
}
</script>
