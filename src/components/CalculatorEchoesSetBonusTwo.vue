<template>
  <div
    class="card card-bordered card-compact bg-base-100 shadow mb-2 cursor-pointer">
    <div class="card-body">
      <label v-if="isOverrideEnabled" class="form-control mb-4">
        <div class="label pt-0">
          <span class="label-text mr-2 flex items-center gap-1">
            {{ t("echoes.sets.chooseSecond") }}
          </span>
        </div>
        <AppRichSelect
          v-model="type"
          :options="setSelectOptions"
          searchable
          :aria-label="t('echoes.sets.chooseSecond')" />
      </label>
      <h2 v-if="setName" class="card-title">{{ setName }}</h2>
      <div v-else>{{ t("echoes.sets.noSecond") }}</div>
      <template v-if="setName">
        <CalculatorEchoSetPassive
          v-for="passive in setPassives"
          :key="String(passive.key)"
          :character="character"
          :has-stacks="Boolean(passive.hasStacks)"
          :modifier="passive.modifier as string | undefined"
          :modifier-value="Number(passive.modifierValue) || 0"
          :min-stacks="Number(passive.minStacks) || 0"
          :max-stacks="Number(passive.maxStacks) || 0"
          :details="String(passive.details ?? '')"
          :always-enabled="Boolean(passive.alwaysEnabled)"
          :modifiers="(passive.modifiers ?? []) as unknown[]"
          :passive-key="String(passive.key ?? '')"
          @updated-echo-passive-stats="
            handleUpdatedEchoPassiveStats
          "></CalculatorEchoSetPassive>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { setDisplayName } from "../i18n/displayNames";
import { getEchoSetKeyFromBonusLabel } from "../echoes/sets";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useCharacterStore } from "../stores/character";
import CalculatorEchoSetPassive from "./CalculatorEchoSetPassive.vue";
import AppRichSelect, {
  type AppRichSelectOption,
} from "./AppRichSelect.vue";
import { buildEchoSetSelectOptions } from "../utils/richSelectOptions";
import { aggregateEchoSetPassiveStats } from "../echoes/echoSetPassives";
import {
  twoSetBonuses,
  threeSetBonuses,
  fiveSetBonuses,
  setBonusEffectsTwo,
} from "../echoes/sets";

const { t } = useUiText();

const props = withDefaults(
  defineProps<{
    character: string;
    isOverrideEnabled?: boolean;
  }>(),
  { isOverrideEnabled: false },
);

const emit = defineEmits<{
  "update-stats": [stats: Record<string, number | string>];
}>();

const characterStore = useCharacterStore();

type SetBonusEntry = {
  name?: string;
  passives?: Array<
    Record<string, unknown> & { key: string; alwaysEnabled?: boolean; maxStacks?: number }
  >;
};

const setBonusEffects = setBonusEffectsTwo as Record<string, SetBonusEntry>;

type PassiveBuffPayload = {
  key: string;
  stats: Record<string, unknown>;
};

const passiveData = ref<PassiveBuffPayload[]>([]);

const currentCharacter = computed(
  () => characterStore.characters?.[props.character] ?? {},
);

const isEnabled = computed({
  get() {
    const ch = currentCharacter.value as {
      echoSetBonus?: { setBonusTwoEnabled?: boolean };
    };
    return ch.echoSetBonus?.setBonusTwoEnabled ?? false;
  },
  set(value: boolean) {
    void characterStore.setCharacterData(props.character, {
      echoSetBonus: { setBonusTwoEnabled: value },
    });
  },
});

const type = computed({
  get() {
    const ch = currentCharacter.value as {
      echoSetBonus?: { setBonusTwo?: string };
    };
    return ch.echoSetBonus?.setBonusTwo ?? "";
  },
  set(value: string | number | null) {
    void characterStore.setCharacterData(props.character, {
      echoSetBonus: { setBonusTwo: value == null ? "" : String(value) },
    });
  },
});

const stacks = computed({
  get() {
    const ch = currentCharacter.value as {
      echoSetBonus?: { setBonusTwoStacks?: number };
    };
    return ch.echoSetBonus?.setBonusTwoStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      echoSetBonus: { setBonusTwoStacks: value },
    });
  },
});

const setPassivesList = computed(() => {
  const t = type.value;
  if (!t) return [];
  return setBonusEffects[t]?.passives ?? [];
});

const getMaxStacks = computed(() =>
  setPassivesList.value.reduce(
    (m, passive) => Math.max(m, passive.maxStacks ?? 0),
    0,
  ),
);

const setAlwaysEnabled = computed(() =>
  setPassivesList.value.some((p) => p.alwaysEnabled),
);

const setName = computed(() => {
  const t = type.value;
  if (!t) return "";
  const name = setBonusEffects[t]?.name ?? "";
  // In the chosen language (#783).
  return name ? setDisplayName(getEchoSetKeyFromBonusLabel(t), name) : "";
});

const setPassives = computed(() => setPassivesList.value);

const buffsFormatted = computed(
  () => aggregateEchoSetPassiveStats(passiveData.value) as Record<string, number | string>,
);

const setSelectOptions = computed((): AppRichSelectOption[] => {
  const list = [...twoSetBonuses, ...threeSetBonuses, ...fiveSetBonuses].sort();
  return buildEchoSetSelectOptions(list);
});

function updatedStats() {
  emit("update-stats", buffsFormatted.value);
}

function handleUpdatedEchoPassiveStats(data: PassiveBuffPayload) {
  const buffIndex = passiveData.value.findIndex((buff) => buff.key === data.key);
  if (buffIndex === -1) {
    passiveData.value.push(data);
  } else {
    passiveData.value[buffIndex] = data;
  }
  updatedStats();
}

watch(type, () => {
  if (stacks.value > getMaxStacks.value) {
    stacks.value = getMaxStacks.value;
  }
  if (setAlwaysEnabled.value) {
    isEnabled.value = true;
  }
  updatedStats();
}, { immediate: true });

watch(stacks, (stacksVal) => {
  if (stacksVal > getMaxStacks.value) {
    stacks.value = getMaxStacks.value;
  }
  updatedStats();
}, { immediate: true });

watch(isEnabled, () => {
  updatedStats();
}, { immediate: true });

onBeforeUnmount(() => {
  passiveData.value = [];
});
</script>

<style lang="scss" scoped></style>
