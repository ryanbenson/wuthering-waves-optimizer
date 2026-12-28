<template>
  <div class="flex flex-col gap-4" data-test-transducer-maker>
    <div class="flex items-center gap-3">
      <div
        class="size-14 shrink-0 rounded-full border-2 border-amber-300 bg-cover"
        :style="{ backgroundImage: `url(${echoImage})` }"></div>
      <div class="min-w-0">
        <div class="font-bold truncate" data-test-transducer-maker-name>{{ echoName }}</div>
        <div class="text-xs opacity-70">
          <template v-if="echoSet">{{ setDisplayName(echoSet, getEchoSetLabelByType(echoSet)) }} · </template>
          {{ t("echoes.costN", { cost: type ?? "—" }) }}
        </div>
      </div>
    </div>
    <div v-if="echoSets.length > 1" class="flex flex-wrap gap-1.5" role="group" :aria-label="t('echoes.set')">
      <button
        v-for="setKey in echoSets"
        :key="setKey"
        type="button"
        class="size-7 rounded-full"
        :class="{ 'ring-2 ring-primary': isSetSelected(setKey) }"
        :aria-pressed="isSetSelected(setKey)"
        :aria-label="setDisplayName(setKey, getEchoSetLabelByType(setKey))"
        @click="handleChooseEchoSet(setKey)">
        <img :src="getEchoSetIcon(setKey)" alt="" />
      </button>
    </div>
    <button type="button" class="btn btn-outline btn-sm" data-test-transducer-choose-echo @click="pickerRef?.openPicker()">
      {{ t("echoes.transducer.page.chooseDifferent") }}
    </button>

    <label class="flex flex-col gap-1.5">
      <span class="text-xs font-semibold opacity-70">{{ t("echoes.mainStat") }}</span>
      <select v-model="stat" class="select select-bordered select-sm w-full" data-test-transducer-main-stat>
        <option v-for="option in mainStats" :key="option.value" :value="option.value">{{ option.label }}</option>
      </select>
    </label>

    <div class="flex flex-col gap-1.5">
      <span class="text-xs font-semibold opacity-70">{{ t("echoes.transducer.page.startingSubstats") }}</span>
      <div v-for="(slot, i) in slots" :key="i" class="grid grid-cols-[minmax(0,1fr)_5.5rem] gap-1.5">
        <select
          class="select select-bordered select-sm w-full"
          :aria-label="t('echoes.substatType', { n: i + 1 })"
          :value="slot.type.value"
          :data-test-transducer-maker-stat="i"
          @change="setSubstat(i, ($event.target as HTMLSelectElement).value)">
          <option v-for="key in subStats" :key="key" :value="key" :disabled="isUsedElsewhere(key, i)">
            {{ shortStatText(key) }}
          </option>
        </select>
        <select
          class="select select-bordered select-sm w-full"
          :aria-label="t('echoes.substatValue', { n: i + 1 })"
          :value="String(slot.value.value)"
          :data-test-transducer-maker-value="i"
          @change="slot.value.value = Number(($event.target as HTMLSelectElement).value)">
          <option v-for="value in getSubStatRange(slot.type.value)" :key="value" :value="String(value)">
            {{ substatRollText(slot.type.value, value) }}
          </option>
        </select>
      </div>
    </div>
    <button type="button" class="btn btn-outline btn-sm" data-test-transducer-random @click="randomize">
      {{ t("echoes.transducer.page.random") }}
    </button>

    <EchoPickerDialog ref="pickerRef" :target="target" />
  </div>
</template>

<script setup lang="ts">
// "Make one up" on the Transducer page: edits a draft echo that isn't saved
// anywhere (ADR 0072). It is always a finished 5★ echo, so rank has no control.
import { computed, ref, watch } from "vue";
import { useEchoEditFields, type DraftEcho, type EchoEditTarget } from "../composables/useEchoEditFields";
import { getEchoSetLabelByType, statsTable, subStats } from "../echoes/stats";
import { randomSubstats, substatFields } from "../echoes/transducer";
import { setDisplayName } from "../i18n/displayNames";
import { formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { substatRollText } from "../i18n/ui/echoOdds";
import { shortStatText } from "../i18n/ui/labels";
import EchoPickerDialog from "./EchoPickerDialog.vue";

const { t } = useUiText();

defineOptions({ name: "TransducerEchoMaker" });

const props = defineProps<{ draft: DraftEcho }>();

const target = computed<EchoEditTarget>(() => ({ context: "draft", draft: props.draft }));
const {
  echo,
  echoSet,
  stat,
  type,
  rank,
  slots,
  echoName,
  echoImage,
  echoSets,
  mainStatOptions,
  getEchoSetIcon,
  getSubStatRange,
  handleChooseEchoSet,
  isSetSelected,
} = useEchoEditFields(() => target.value);

const pickerRef = ref<InstanceType<typeof EchoPickerDialog> | null>(null);

const mainStats = computed(() =>
  mainStatOptions.value
    .filter(({ value }) => value !== "none")
    .map(({ value, label }) => {
      const amount = (statsTable as Record<string, Record<string, Record<string, number>>>)[String(type.value)]?.[value]?.[String(rank.value)];
      return { value, label: `${label} ${formatPlain(amount)}%` };
    }),
);

// A new echo keeps its set and main stat when it can have them; otherwise it gets its first ones.
watch(
  [echo, echoSet, mainStats],
  () => {
    if (!echoSets.value.includes(echoSet.value ?? "")) echoSet.value = echoSets.value[0] ?? null;
    if (!mainStats.value.some(({ value }) => value === stat.value)) stat.value = mainStats.value[0]?.value ?? "none";
  },
  { flush: "post" },
);

function isUsedElsewhere(key: string, index: number): boolean {
  return slots.some((slot, i) => i !== index && slot.type.value === key);
}

/** Like the echo editor, a new substat starts at its middle roll. */
function setSubstat(index: number, key: string) {
  const range = getSubStatRange(key);
  slots[index].type.value = key;
  slots[index].value.value = range[Math.floor(range.length / 2)];
}

function randomize() {
  Object.assign(props.draft, substatFields(randomSubstats()));
}
</script>
