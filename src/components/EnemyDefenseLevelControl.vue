<template>
  <div data-test-enemy-defense-level>
    <select
      v-if="classic"
      class="select select-bordered select-sm w-full max-w-xs"
      :value="selected"
      :aria-label="t('enemy.defenseLevel.title')"
      data-test-enemy-defense-level-select
      @change="choose(($event.target as HTMLSelectElement).value)">
      <option v-for="option in DEFENSE_LEVEL_OPTIONS" :key="option.level" :value="String(option.level)">
        {{ option.level }} ({{ option.baseDef }})
      </option>
      <option value="custom">{{ t("enemy.defenseLevel.custom") }}</option>
    </select>
    <div v-else class="join w-full" role="group" :aria-label="t('enemy.defenseLevel.title')">
      <button
        v-for="option in DEFENSE_LEVEL_OPTIONS"
        :key="option.level"
        type="button"
        class="join-item btn btn-xs flex-1"
        :class="selected === String(option.level) ? 'btn-active' : ''"
        :aria-pressed="selected === String(option.level)"
        :data-test-enemy-defense-level-option="option.level"
        @click="choose(String(option.level))">
        {{ option.level }} ({{ option.baseDef }})
      </button>
      <button
        type="button"
        class="join-item btn btn-xs flex-1"
        :class="selected === 'custom' ? 'btn-active' : ''"
        :aria-pressed="selected === 'custom'"
        data-test-enemy-defense-level-option="custom"
        @click="choose('custom')">
        {{ t("enemy.defenseLevel.custom") }}
      </button>
    </div>

    <label v-if="selected === 'custom'" class="flex items-center gap-2 mt-2 text-xs">
      {{ t("enemy.defenseLevel.baseDef") }}
      <input
        type="number"
        min="0"
        step="1"
        class="input input-bordered input-xs w-24 font-mono"
        :value="modelValue"
        data-test-enemy-defense-level-custom-input
        @change="setCustom($event.target as HTMLInputElement)" />
    </label>

    <p class="text-xs opacity-60 mt-2">
      <template v-for="(part, i) in noteParts" :key="i">
        <span v-if="part.slot === 'def'" class="font-mono font-bold" data-test-enemy-defense-value>{{ formatPlain(enemyDef) }}</span>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>
  </div>
</template>

<script setup lang="ts">
/**
 * Picks an enemy's base DEF by its in-game Defense Level (#791). Shared by the
 * calculator and Teams, in the v3 look (buttons) and classic (`classic`, a dropdown).
 */
import { computed, ref } from "vue";
import { getEnemyDefense } from "@wutheringtools/formulas";
import { DEFENSE_LEVEL_OPTIONS } from "../enemies/defenseLevel";
import { formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { messageParts } from "../i18n/ui/messageParts";

const props = defineProps<{
  /** Base DEF, before level scaling. */
  modelValue: number;
  enemyLevel: number;
  classic?: boolean;
}>();

const { t } = useUiText();
const noteParts = computed(() => messageParts((values) => t("enemy.defenseLevel.note", values), ["def"]));

const emit = defineEmits<{ "update:modelValue": [baseDef: number] }>();

// Custom was picked by hand: keeps its field open while the number matches a level.
const isCustomOpen = ref(false);

const selected = computed(() => {
  if (isCustomOpen.value) return "custom";
  const option = DEFENSE_LEVEL_OPTIONS.find(({ baseDef }) => baseDef === props.modelValue);
  return option ? String(option.level) : "custom";
});

const enemyDef = computed(() => getEnemyDefense(props.enemyLevel, props.modelValue));

function choose(value: string) {
  const option = DEFENSE_LEVEL_OPTIONS.find(({ level }) => String(level) === value);
  isCustomOpen.value = !option;
  if (option) emit("update:modelValue", option.baseDef);
}

function setCustom(input: HTMLInputElement) {
  const baseDef = Math.round(Number(input.value));
  if (input.value === "" || !Number.isFinite(baseDef) || baseDef < 0) {
    input.value = String(props.modelValue);
    return;
  }
  input.value = String(baseDef);
  emit("update:modelValue", baseDef);
}
</script>
