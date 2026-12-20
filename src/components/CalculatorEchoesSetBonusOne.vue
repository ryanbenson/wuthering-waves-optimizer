<template>
  <div class="card card-bordered card-compact bg-base-100 shadow mb-2">
    <div class="card-body">
      <label v-if="isOverrideEnabled" class="form-control mb-4">
        <div class="label pt-0">
          <span class="label-text mr-2 flex items-center gap-1">
            {{ t("echoes.sets.chooseFirst") }}
          </span>
        </div>
        <AppRichSelect
          v-model="type"
          :options="setSelectOptions"
          searchable
          :aria-label="t('echoes.sets.chooseFirst')" />
      </label>
      <h2 v-if="setName" class="card-title">{{ setName }}</h2>
      <div v-else>{{ t("echoes.sets.noFirst") }}</div>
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
import { twoSetBonuses, setBonusEffectsOne } from "../echoes/sets";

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
  details?: string;
  passives?: Array<Record<string, unknown> & { key: string }>;
};

const setBonusEffects = setBonusEffectsOne as Record<string, SetBonusEntry>;

type PassiveBuffPayload = {
  key: string;
  stats: Record<string, unknown>;
};

const passiveData = ref<PassiveBuffPayload[]>([]);

const currentCharacter = computed(
  () => characterStore.characters?.[props.character] ?? {},
);

const type = computed({
  get() {
    const ch = currentCharacter.value as {
      echoSetBonus?: { setBonusOne?: string };
    };
    return ch.echoSetBonus?.setBonusOne ?? "";
  },
  set(value: string | number | null) {
    void characterStore.setCharacterData(props.character, {
      echoSetBonus: { setBonusOne: value == null ? "" : String(value) },
    });
  },
});

const setName = computed(() => {
  const t = type.value;
  if (!t) return "";
  const name = setBonusEffects[t]?.name ?? "";
  // In the chosen language (#783).
  return name ? setDisplayName(getEchoSetKeyFromBonusLabel(t), name) : "";
});

const setPassives = computed(
  () => setBonusEffects[type.value]?.passives ?? [],
);

const buffsFormatted = computed(
  () => aggregateEchoSetPassiveStats(passiveData.value) as Record<string, number | string>,
);

const setSelectOptions = computed((): AppRichSelectOption[] => {
  const list = [...twoSetBonuses].sort();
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
  updatedStats();
}, { immediate: true });

onBeforeUnmount(() => {
  passiveData.value = [];
});
</script>

<style lang="scss" scoped>
.mb-1 {
  margin-bottom: 1rem;
}
.mt-1 {
  margin-top: 1rem;
}
</style>
