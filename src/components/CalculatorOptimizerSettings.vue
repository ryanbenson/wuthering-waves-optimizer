<template>
  <div class="optimizer-settings-list">
    <div class="form-control">
      <label class="label cursor-pointer flex gap-4 justify-start">
        <input
          v-model="ignoreOtherResonantorEchoes"
          type="checkbox"
          class="toggle toggle-primary toggle-sm" />
        <span class="label-text">
          {{ t("optimizer.settings.ignoreEquipped") }}
        </span>
      </label>
    </div>
    <div class="form-control mt-2">
      <label class="label">
        <h3>{{ t("optimizer.settings.loadoutFormat") }}</h3>
      </label>
      <div class="join">
        <input
          v-model="loadoutFormat"
          value="Any"
          class="join-item btn btn-sm"
          type="radio"
          name="loadout-format"
          :aria-label="t('optimizer.settings.any')"
          data-test-optimizer-loadout-format-any />
        <input
          v-model="loadoutFormat"
          value="43311"
          class="join-item btn btn-sm"
          type="radio"
          name="loadout-format"
          aria-label="43311"
          data-test-optimizer-loadout-format-43311 />
        <input
          v-model="loadoutFormat"
          value="44111"
          class="join-item btn btn-sm"
          type="radio"
          name="loadout-format"
          aria-label="44111"
          data-test-optimizer-loadout-format-44111 />
      </div>
    </div>
    <div class="form-control mt-2">
      <label class="label flex-col items-start gap-1">
        <h3>{{ t("optimizer.settings.setFormat") }}</h3>
        <span class="text-sm opacity-70">
          {{ t("optimizer.settings.setFormatHint") }}
        </span>
      </label>
      <div class="join">
        <input
          v-model="setFormat"
          value="Any"
          class="join-item btn btn-sm"
          type="radio"
          name="set-format"
          :aria-label="t('optimizer.settings.any')"
          data-test-optimizer-set-format-any />
        <input
          v-model="setFormat"
          value="5"
          class="join-item btn btn-sm"
          type="radio"
          name="set-format"
          aria-label="5"
          data-test-optimizer-set-format-5 />
        <input
          v-model="setFormat"
          value="2/3"
          class="join-item btn btn-sm"
          type="radio"
          name="set-format"
          aria-label="2/3"
          data-test-optimizer-set-format-2-3 />
        <input
          v-model="setFormat"
          value="2/2/1"
          class="join-item btn btn-sm"
          type="radio"
          name="set-format"
          aria-label="2/2/1"
          data-test-optimizer-set-format-2-2-1 />
      </div>
    </div>
    <div class="form-control mt-2">
      <label class="label flex-col items-start gap-1">
        <h3>{{ t("optimizer.settings.workers") }}</h3>
        <span class="text-sm text-neutral-content">
          {{ t("optimizer.settings.workersHint") }}
        </span>
      </label>
      <div class="join">
        <button
          v-for="option in OPTIMIZER_WORKER_COUNT_OPTIONS"
          :key="option.value"
          type="button"
          class="btn btn-sm join-item"
          :class="{ 'btn-primary': optimizerWorkerCount === option.value }"
          :data-test-optimizer-worker-count-pref="option.value"
          @click="optimizerWorkerCount = option.value">
          {{ option.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { ref, computed, watch, onMounted } from "vue";
import { storeToRefs } from "pinia";
import {
  normalizeLoadoutFormat,
  normalizeSetFormat,
  type OptimizerLoadoutFormat,
  type OptimizerSetFormat,
} from "../calculator/optimizer";
import { useSettingsStore } from "../stores/settings";
import {
  OPTIMIZER_WORKER_COUNT_OPTIONS,
  resolveOptimizerWorkerCount,
  type OptimizerWorkerCount,
} from "../utils/optimizerPreferences";

const { t } = useUiText();

defineOptions({ name: "CalculatorOptimizerSettings" });

const props = defineProps<{
  character: string;
  currentIgnoreOtherResonantorEchoes?: boolean | string;
  currentLoadoutFormat?: OptimizerLoadoutFormat | string | null;
  currentSetFormat?: OptimizerSetFormat | string | null;
}>();

const emit = defineEmits<{
  "optimizer:settings-updated": [
    payload: {
      ignoreOtherResonantorEchoes: boolean;
      loadoutFormat: OptimizerLoadoutFormat;
      setFormat: OptimizerSetFormat;
    },
  ];
}>();

const ignoreOtherResonantorEchoes = ref(false);
const loadoutFormat = ref<OptimizerLoadoutFormat>("Any");
const setFormat = ref<OptimizerSetFormat>("Any");

// Worker count is a global device preference (not per-character), so it reads/writes
// the same settings store field as Settings → Preferences directly — no props/emit
// round-trip through character.optimizer.* like the settings above.
const settingsStore = useSettingsStore();
const { config } = storeToRefs(settingsStore);

const optimizerWorkerCount = computed({
  get: (): OptimizerWorkerCount =>
    resolveOptimizerWorkerCount(
      (config.value as { optimizerWorkerCount?: unknown })
        ?.optimizerWorkerCount,
    ),
  set: (value: OptimizerWorkerCount) => {
    void settingsStore.addToConfig({ optimizerWorkerCount: value });
  },
});

function updatedSettings() {
  emit("optimizer:settings-updated", {
    ignoreOtherResonantorEchoes: ignoreOtherResonantorEchoes.value,
    loadoutFormat: loadoutFormat.value,
    setFormat: setFormat.value,
  });
}

watch(ignoreOtherResonantorEchoes, () => {
  updatedSettings();
});

watch(loadoutFormat, () => {
  updatedSettings();
});

watch(setFormat, () => {
  updatedSettings();
});

onMounted(() => {
  const v = props.currentIgnoreOtherResonantorEchoes;
  ignoreOtherResonantorEchoes.value = typeof v === "boolean" ? v : false;
  loadoutFormat.value = normalizeLoadoutFormat(props.currentLoadoutFormat);
  setFormat.value = normalizeSetFormat(props.currentSetFormat);
});
</script>
