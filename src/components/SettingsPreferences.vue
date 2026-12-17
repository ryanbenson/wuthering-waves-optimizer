<template>
  <h3 v-if="variant !== 'v3'" class="text-2xl font-bold mb-4">{{ t("nav.preferences") }}</h3>

  <div class="flex flex-col gap-4">
    <div :class="variant === 'v3' ? 'bg-base-200 rounded-xl p-4' : 'card card-bordered card-compact bg-base-100 shadow'">
      <div :class="variant === 'v3' ? '' : 'card-body'">
        <label class="label cursor-pointer justify-start gap-4">
          <input
            v-model="useClassicUiPref"
            type="checkbox"
            class="toggle toggle-primary"
            data-test-use-classic-ui />
          <span>
            <span :class="variant === 'v3' ? 'font-bold text-base block' : 'label-text font-bold block'">
              {{ t("settings.prefs.classicTitle") }}
            </span>
            <span :class="variant === 'v3' ? 'text-sm opacity-70' : 'text-sm text-neutral-content'">
              {{ t("settings.prefs.classicDescription") }}
            </span>
          </span>
        </label>
      </div>
    </div>

    <div :class="variant === 'v3' ? 'bg-base-200 rounded-xl p-4' : 'card card-bordered card-compact bg-base-100 shadow'">
      <div :class="variant === 'v3' ? '' : 'card-body'">
        <label class="label cursor-pointer justify-start gap-4">
          <input
            v-model="hideWontBuildCharacters"
            type="checkbox"
            class="toggle toggle-primary"
            data-test-hide-wont-build-characters />
          <span>
            <span :class="variant === 'v3' ? 'font-bold text-base block' : 'label-text font-bold block'">
              {{ t("settings.prefs.hideWontBuildTitle") }}
            </span>
            <span :class="variant === 'v3' ? 'text-sm opacity-70' : 'text-sm text-neutral-content'">
              {{ t("settings.prefs.hideWontBuildDescription") }}
            </span>
          </span>
        </label>
      </div>
    </div>

    <div :class="variant === 'v3' ? 'bg-base-200 rounded-xl p-4' : 'card card-bordered card-compact bg-base-100 shadow'">
      <div :class="variant === 'v3' ? 'flex flex-col gap-4' : 'card-body gap-4'">
        <div v-if="languageEnabled" data-test-content-language-pref>
          <label
            for="content-language"
            :class="variant === 'v3' ? 'font-bold text-base block mb-1' : 'label-text font-bold block mb-1'">
            {{ t("common.language") }}
          </label>
          <span :class="variant === 'v3' ? 'text-sm opacity-70 block mb-3' : 'text-sm text-neutral-content block mb-3'">
            {{ t("settings.prefs.languageDescription") }}
          </span>
          <select
            id="content-language"
            v-model="language"
            class="select select-bordered select-sm w-full max-w-xs"
            data-test-content-language>
            <option v-for="option in CONTENT_LANGUAGES" :key="option.code" :value="option.code" :lang="option.code">
              {{ option.label }}
            </option>
          </select>
          <p
            v-if="language !== 'en'"
            :class="variant === 'v3' ? 'text-xs opacity-60 mt-2' : 'text-xs text-neutral-content mt-2'"
            data-test-ui-translation-note>
            {{ t("settings.prefs.machineTranslated") }}
            <a :href="DISCORD_URL" target="_blank" rel="noopener noreferrer" class="link">Discord</a>
            ·
            <a :href="GITHUB_ISSUES_URL" target="_blank" rel="noopener noreferrer" class="link">GitHub</a>
          </p>
        </div>

        <div>
          <span :class="variant === 'v3' ? 'font-bold text-base block mb-1' : 'label-text font-bold block mb-1'">
            {{ t("settings.prefs.chartMetricTitle") }}
          </span>
          <span :class="variant === 'v3' ? 'text-sm opacity-70 block mb-3' : 'text-sm text-neutral-content block mb-3'">
            {{ t("settings.prefs.chartMetricDescription") }}
          </span>
          <div class="join">
            <button
              v-for="option in CHART_DAMAGE_METRIC_OPTIONS"
              :key="option.value"
              type="button"
              class="btn btn-sm join-item"
              :class="{ 'btn-primary': chartDamageMetric === option.value }"
              :data-test-chart-damage-metric-pref="option.value"
              @click="chartDamageMetric = option.value">
              {{ option.label }}
            </button>
          </div>
        </div>

        <div>
          <span :class="variant === 'v3' ? 'font-bold text-base block mb-1' : 'label-text font-bold block mb-1'">
            {{ t("settings.prefs.chartGroupTitle") }}
          </span>
          <span :class="variant === 'v3' ? 'text-sm opacity-70 block mb-3' : 'text-sm text-neutral-content block mb-3'">
            {{ t("settings.prefs.chartGroupDescription") }}
          </span>
          <div class="join">
            <button
              v-for="option in CHART_GROUP_BY_OPTIONS"
              :key="option.value"
              type="button"
              class="btn btn-sm join-item"
              :class="{ 'btn-primary': chartGroupBy === option.value }"
              :data-test-chart-group-by-pref="option.value"
              @click="chartGroupBy = option.value">
              {{ option.label }}
            </button>
          </div>
        </div>

        <div>
          <span :class="variant === 'v3' ? 'font-bold text-base block mb-1' : 'label-text font-bold block mb-1'">
            {{ t("settings.prefs.workersTitle") }}
          </span>
          <span :class="variant === 'v3' ? 'text-sm opacity-70 block mb-3' : 'text-sm text-neutral-content block mb-3'">
            {{ t("settings.prefs.workersDescription") }}
          </span>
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useSettingsStore } from "../stores/settings";
import { useClassicUi } from "../composables/useClassicUi";
import { useContentLanguage } from "../composables/useContentLanguage";
import { CONTENT_LANGUAGES } from "../i18n/contentLanguage";
import {
  CHART_DAMAGE_METRIC_OPTIONS,
  CHART_GROUP_BY_OPTIONS,
  resolveChartDamageMetric,
  resolveChartGroupBy,
  type ChartDamageMetric,
  type ChartGroupBy,
} from "../utils/chartPreferences";
import {
  OPTIMIZER_WORKER_COUNT_OPTIONS,
  resolveOptimizerWorkerCount,
  type OptimizerWorkerCount,
} from "../utils/optimizerPreferences";

const { t } = useUiText();

withDefaults(defineProps<{ variant?: "legacy" | "v3" }>(), {
  variant: "legacy",
});

const DISCORD_URL = "https://discord.gg/pDKjxNjJWW";
const GITHUB_ISSUES_URL = "https://github.com/ryanbenson/wuthering-waves-optimizer/issues";

const settingsStore = useSettingsStore();
const { config } = storeToRefs(settingsStore);

type ChartPrefsConfig = {
  hideWontBuildCharacters?: boolean;
  chartDamageMetric?: ChartDamageMetric;
  chartGroupBy?: ChartGroupBy;
  optimizerWorkerCount?: OptimizerWorkerCount;
};

const { enabled: languageEnabled, language } = useContentLanguage();

const { isClassicUi, setClassicUi } = useClassicUi();
const useClassicUiPref = computed({
  get: () => isClassicUi.value,
  set: (value: boolean) => setClassicUi(value, "settings"),
});

const hideWontBuildCharacters = computed({
  get: () =>
    Boolean((config.value as ChartPrefsConfig)?.hideWontBuildCharacters),
  set: (value: boolean) => {
    void settingsStore.addToConfig({ hideWontBuildCharacters: value });
  },
});

const chartDamageMetric = computed({
  get: (): ChartDamageMetric =>
    resolveChartDamageMetric(
      (config.value as ChartPrefsConfig)?.chartDamageMetric,
    ),
  set: (value: ChartDamageMetric) => {
    void settingsStore.addToConfig({ chartDamageMetric: value });
  },
});

const chartGroupBy = computed({
  get: (): ChartGroupBy =>
    resolveChartGroupBy((config.value as ChartPrefsConfig)?.chartGroupBy),
  set: (value: ChartGroupBy) => {
    void settingsStore.addToConfig({ chartGroupBy: value });
  },
});

const optimizerWorkerCount = computed({
  get: (): OptimizerWorkerCount =>
    resolveOptimizerWorkerCount(
      (config.value as ChartPrefsConfig)?.optimizerWorkerCount,
    ),
  set: (value: OptimizerWorkerCount) => {
    void settingsStore.addToConfig({ optimizerWorkerCount: value });
  },
});
</script>
