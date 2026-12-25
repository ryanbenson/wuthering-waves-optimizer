<template>
  <CalculatorOptimizerGuide ref="optimizerGuide"></CalculatorOptimizerGuide>
  <AppModal
    ref="pickerRef"
    :title="t('echoes.chooseEcho')"
    box-class="max-w-5xl"
    :lazy="false"
    @close="resetFilters">
    <div
      class="echo-filters__sets flex align-center gap-1 mb-6 items-center flex-wrap"
      :class="{ 'echo-filters__sets--active': echoSetFilter !== null }">
      <span class="mr-2">{{ t("echoes.classic.filter") }}</span>
      <button
        v-for="echoSet in echoSets"
        :key="echoSet"
        @click="toggleEchoSetFilter(echoSet)"
        class="rounded p-[.3rem]"
        :class="{ 'btn-active': isEchoSetFilterActive(echoSet) }">
        <img
          :src="getEchoSetImage(echoSet)"
          class="size-7 m-width-7"
          :class="echoSet" />
      </button>
      <button @click="resetFilters" class="btn btn-sm btn-ghost">
        {{ t("common.clear") }}
      </button>
    </div>
    <div class="echoes__list grid grid-cols-1 md:grid-cols-4 gap-4">
      <template v-if="!allEchoesListFiltered.length">
        <div class="echoes__list--empty py-12 text-center w-full col-span-2">
          {{ t("echoes.noEchoes") }}
        </div>
      </template>
      <template v-else>
        <div
          v-for="echoesToChoose in allEchoesListFiltered"
          :key="echoesToChoose.key"
          class="card card-bordered card-compact bg-base-100 shadow mb-2 cursor-pointer">
          <div class="card-body items-center">
            <div
              class="echo__item__image rounded-full border border-solid neutral-content size-20 mb-2 bg-cover cursor-pointer mx-auto lg:m-0"
              :style="{
                backgroundImage: `url(${echoesToChoose.image})`,
              }"></div>
            <h2 class="card-title text-center text-lg">
              {{ echoDisplayName(echoesToChoose.key, echoesToChoose.name) }}
            </h2>
            <h3 class="text-sm">{{ echoClassText(echoesToChoose.class) }}</h3>
            <div
              class="echo__item__set-selection flex gap-3 justify-center sm:justify-start flex-wrap">
              <div
                v-for="echoSetItem in echoesToChoose.sets"
                :key="echoSetItem"
                class="size-8 rounded-full cursor-pointer echo__item__set-selection--icon">
                <img
                  :src="getEchoSetIcon(echoSetItem)"
                  :class="echoSetItem" />
              </div>
            </div>
            <button
              @click="chooseMainEcho(echoesToChoose.key)"
              class="btn btn-sm btn-primary">
              {{ t("echoes.useEcho") }}
            </button>
          </div>
        </div>
      </template>
    </div>
  </AppModal>
  <div class="optimizer" v-if="!isLoading">
    <div
      class="optimizer__header flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg bg-base-200 p-1 pl-3">
      <h3 class="text-sm font-semibold">{{ t("optimizer.title") }}</h3>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-sm"
          data-test-optimizer-guide-btn
          @click="handleOpenOptimizerGuide">
          <span class="text-primary">{{ t("optimizer.guide") }}</span>
        </button>
      </div>
    </div>
    <div class="optimizer-filters flex flex-col gap-4">
      <div
        class="optimizer-filters__sets card card-compact card-bordered bg-base-100 shadow-sm">
        <div class="card-body">
          <h3 class="mb-2">{{ t("optimizer.classic.chooseSets") }}</h3>
          <div
            class="echo-filters__sets flex gap-1 flex-wrap"
            :class="{ 'echo-filters__sets--active': setFilters.length }">
            <button
              v-for="set in echoSets"
              :key="set"
              @click="toggleSetFilter(set)"
              class="rounded p-[.3rem]"
              :class="{ 'btn-active': isSetFilterActive(set) }">
              <img :src="getSetIcon(set)" :alt="set" class="size-7" />
            </button>
          </div>
          <h3 class="mt-6 mb-2">{{ t("optimizer.classic.chooseMainEchoes") }}</h3>
          <div class="optimizer-echoes-chosen flex gap-2">
            <div
              class="card card-bordered card-compact bg-base-100 shadow text-wrap w-[6rem] flex flex-col items-center">
              <div
                @click="openEchoChooser"
                class="card-body items-center justify-center cursor-pointer">
                <div class="flex flex-col gap-2 justify-center items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    fill="currentColor"
                    class="bi bi-plus-circle"
                    viewBox="0 0 16 16">
                    <path
                      d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                    <path
                      d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4" />
                  </svg>
                  <span class="text-center">{{ t("optimizer.classic.chooseEcho") }}</span>
                </div>
              </div>
            </div>
            <div
              v-for="echo in allMainEchoesData"
              :key="echo.key"
              class="card card-bordered card-compact bg-base-100 shadow text-wrap w-[6rem] flex flex-col items-center">
              <div class="card-body items-center">
                <div
                  class="echo__item__image rounded-full border border-solid neutral-content size-12 mb-2 bg-cover cursor-pointer"
                  :style="{
                    backgroundImage: `url(${echo.image})`,
                  }"></div>
                <div class="text-center text-sm grow">
                  {{ echoDisplayName(baseEchoKey(echo.key), echo.name) }}
                </div>
                <div class="card-actions">
                  <button
                    class="btn btn-xs btn-outline mt-1"
                    @click="removeMainEcho(echo.key)">
                    {{ t("optimizer.setup.remove") }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="currentSetBonuses.length"
            class="collapse collapse-arrow my-4"
            data-test-optimizer-echo-set-buffs-collapse-bar>
            <input type="checkbox" />
            <h3 class="collapse-title text-xl" data-test-optimizer-echo-set>
              {{ t("optimizer.classic.setBuffs") }}
            </h3>
            <div class="collapse-content">
              <div v-if="!currentSetBonuses.length">
                <p class="my-6 text-center">
                  {{ t("optimizer.classic.setBuffsEmpty") }}
                </p>
              </div>
              <template v-else>
                <CalculatorOptimizerEchoSet
                  v-for="setBonus in currentSetBonuses"
                  :key="setBonus.key"
                  :set-key="setBonus.key"
                  :character="character"
                  :name="setBonus.name"
                  :passives="setBonus.passives"
                  :details="setBonus.details"
                  @updated-optimizer-echo-set-stats="
                    handleUpdatedSetStats
                  "></CalculatorOptimizerEchoSet>
              </template>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-compact card-bordered bg-base-100 shadow-sm">
        <div class="card-body">
          <div
            class="collapse collapse-arrow"
            data-test-optimizer-main-echo-buffs-bar>
            <input type="checkbox" />
            <h3
              class="collapse-title text-xl"
              data-test-optimizer-main-echo-buffs>
              {{ t("optimizer.classic.mainEchoBuffs") }}
            </h3>
            <div class="collapse-content">
              <div v-if="!mainEchoes.length">
                <p class="my-6 text-center">
                  {{ t("optimizer.classic.mainEchoBuffsEmpty") }}
                </p>
              </div>
              <template v-else>
                <CalculatorOptimizerMainEcho
                  v-for="echo in allMainEchoesData"
                  :key="echo.key"
                  :character="character"
                  :echo-key="echo.key"
                  :name="echoDisplayName(baseEchoKey(echo.key), echo.name)"
                  :echo-class="echo.class"
                  :image="echo.image"
                  :sets="echo.sets"
                  :details="echo.details"
                  :modifiers="echo.modifiers"
                  :actions="echo.actions"
                  :has-stacks="echo.hasStacks"
                  :min-stacks="echo.minStacks"
                  :max-stacks="echo.maxStacks"
                  @updated-main-echo-buffs="
                    handleUpdatedMainEchoBuffs
                  "></CalculatorOptimizerMainEcho>
              </template>
            </div>
          </div>
        </div>
      </div>

      <div
        class="optimizer-filters__sets card card-compact card-bordered bg-base-100 shadow-sm">
        <div class="card-body">
          <h3 class="mb-2">{{ t("optimizer.classic.minStats") }}</h3>
          <p class="text-sm opacity-70 mb-2 max-w-2xl">
            {{ t("optimizer.classic.minStatsHint") }}
          </p>
          <CalculatorOptimizerMinStats
            :character="character"
            :key="character"
            :min-stats="minStats"
            @updated-min-stats="
              handleUpdatedMinStats
            "></CalculatorOptimizerMinStats>
        </div>
      </div>
    </div>
    <div
      class="optimizer-target card card-compact card-bordered bg-base-100 shadow-sm mt-4">
      <div class="card-body">
        <h3 class="mb-2">{{ t("optimizer.classic.target") }}</h3>
        <div class="optimizer-target-options flex gap-2">
          <CalculatorOptimizerTarget
            :character="character"
            :current-optimization-target="optimizationTarget as string | null"
            @optimizer:target-updated="
              handleUpdatedTarget
            "></CalculatorOptimizerTarget>
          <CalculatorOptimizerDamageType
            :character="character"
            :current-damage-type="damageType"
            @optimizer:damage-type-updated="
              handleUpdatedDamageType
            "></CalculatorOptimizerDamageType>
        </div>
        <p
          v-if="mainEchoBuffOverrideActionCount > 0"
          class="text-warning text-sm mt-2"
          data-test-optimizer-main-echo-buff-override-warning>
          {{ t("optimizer.overrideWarning", { n: mainEchoBuffOverrideActionCount }, mainEchoBuffOverrideActionCount) }}
        </p>
      </div>
    </div>
    <div
      class="optimizer-target card card-compact card-bordered bg-base-100 shadow-sm mt-4">
      <div class="card-body">
        <h3 class="mb-2">{{ t("optimizer.classic.settings") }}</h3>
        <div class="optimizer-target-options flex gap-2">
          <CalculatorOptimizerSettings
            :character="character"
            :current-ignore-other-resonantor-echoes="
              ignoreOtherResonantorEchoes
            "
            :current-loadout-format="loadoutFormat"
            :current-set-format="setFormat"
            @optimizer:settings-updated="
              handleUpdatedSettings
            "></CalculatorOptimizerSettings>
        </div>
      </div>
    </div>
    <div class="optimizer-actions mt-6 flex flex-col gap-2">
      <button
        class="btn btn-primary btn-block"
        @click="handleOptimize"
        :disabled="!isValid || !isBuildReady"
        data-test-optimizer-optimize-btn>
        {{ t("optimizer.classic.optimize") }}
      </button>
      <p v-if="!isValid" class="text-warning">
        <template v-if="isTargetUnavailable" class="text-warning">
          {{ t("optimizer.classic.rotationUnsupported") }}
          <br />
        </template>
        {{ t("optimizer.classic.invalid") }}
      </p>
    </div>
    <div class="optimizer-progress my-6" v-if="hasTriggeredOptimizer">
      <p
        v-if="optimizerNoPossibleLoadouts"
        class="text-warning text-center my-2"
        data-test-optimizer-empty-reason>
        {{ emptyReasonMessage }}
      </p>
      <template v-else>
        <div
          class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div
            data-test-optimizer-progress
            :data-test-optimizer-progress-done="
              (totalCombos ?? 0) > 0 &&
              (processedCombos ?? 0) >= (totalCombos ?? 0)
            ">
            <template v-for="(part, i) in processedParts" :key="i">
              <span v-if="part.slot" class="font-bold">{{
                part.slot === "processed" ? processedCombos : totalCombos === 0 ? "…" : totalCombos
              }}</span>
              <template v-else>{{ part.text }}</template>
            </template>
          </div>
          <div
            class="tabular-nums text-sm opacity-80"
            data-test-optimizer-elapsed>
            {{ t("optimizer.classic.elapsed", { time: formattedOptimizerElapsed }) }}
          </div>
        </div>
        <progress
          class="progress progress-primary"
          :value="processedCombos"
          :max="Math.max(totalCombos ?? 0, 1)"></progress>
        <p
          v-if="optimizerEmptyReason"
          class="text-warning text-center mt-4"
          data-test-optimizer-empty-reason>
          {{ emptyReasonMessage }}
        </p>
      </template>
    </div>
    <OptimizerStaleResultsAlert
      v-if="optimizerResults?.length && resultsStale"
      class="mt-4"
      @rerun="emit('optimizer:rerun')" />
    <CalculatorOptimizerResults
      v-if="optimizerResults?.length"
      :character="character"
      :character-element="characterElement"
      :results="optimizerResults"
      :all-damages="allDamages"
      :total-atk="totalAtk"
      :total-hp="totalHp"
      :total-def="totalDef"
      :total-crit-rate="totalCritRate"
      :total-crit-dmg="totalCritDMG"
      :energy-regen="energyRegen"
      :current-stat-parts="currentStatParts"
      :target-type="optimizationTargetType"
      :target-value="optimizationTargetObject" />
  </div>
</template>

<script setup lang="ts">
import { echoClassText } from "../i18n/ui/labels";
import { messageParts } from "../i18n/ui/messageParts";
import { useUiText } from "../i18n/ui";
import { useBuildReady } from "../composables/useBuildReady";
import { echoDisplayName } from "../i18n/displayNames";
import type { CurrentStatParts } from "../utils/statDeltas";
import { computed, onMounted, reactive, ref } from "vue";
import { echoSetLabelMap, getEchoSetIconByType } from "../echoes/stats";
import {
  getSetBonusEffectsFromListOfSetKeys,
  getSetLabelByKey,
} from "../echoes/sets";
import { mainEchoesData, getEchoData } from "../echoes/index";
import type { OptimizerMainEchoBuffEntry } from "../echoes/mainEchoBuffs";
import {
  baseEchoKey,
  dedupeEchoKeys,
  isSameEcho,
  optimizerMainEchoKey,
  pickableEchoes,
} from "../echoes/phantomSkins";
import { useCharacterStore } from "../stores/character";
import CalculatorOptimizerMinStats from "./CalculatorOptimizerMinStats.vue";
import type { OptimizerMinStatRow } from "./CalculatorOptimizerMinStats.vue";
import CalculatorOptimizerEchoSet from "./CalculatorOptimizerEchoSet.vue";
import CalculatorOptimizerMainEcho from "./CalculatorOptimizerMainEcho.vue";
import CalculatorOptimizerTarget from "./CalculatorOptimizerTarget.vue";
import CalculatorOptimizerDamageType from "./CalculatorOptimizerDamageType.vue";
import CalculatorOptimizerResults from "./CalculatorOptimizerResults.vue";
import OptimizerStaleResultsAlert from "./OptimizerStaleResultsAlert.vue";
import CalculatorOptimizerGuide from "./CalculatorOptimizerGuide.vue";
import CalculatorOptimizerSettings from "./CalculatorOptimizerSettings.vue";
import AppModal from "./AppModal.vue";
import {
  normalizeLoadoutFormat,
  normalizeSetFormat,
  type OptimizerEmptyReason,
  type OptimizerLoadoutFormat,
  type OptimizerSetFormat,
} from "../calculator/optimizer";
import {
  mainEchoBuffOverrideDiffersFromCharacter,
  type RotationBuffOverride,
} from "../calculator/rotationAdvancedBuffs";

const { t } = useUiText();
const isBuildReady = useBuildReady();

const props = defineProps<{
  character: string;
  totalCombos?: number;
  processedCombos?: number;
  optimizerElapsedMs?: number;
  optimizerNoPossibleLoadouts?: boolean;
  optimizerEmptyReason?: OptimizerEmptyReason | null;
  optimizerResults?: unknown[] | null;
  characterElement: string;
  allDamages?: unknown[];
  totalAtk: number;
  totalHp: number;
  totalDef: number;
  totalCritRate: number;
  totalCritDMG: number;
  energyRegen: number;
  currentStatParts?: CurrentStatParts | null;
  optimizationTargetType: string;
  optimizationTargetObject: string;
  resultsStale?: boolean;
}>();

const emit = defineEmits<{
  "optimizer:rerun": [];
  "optimizer:optimize": [
    setFilters: string[],
    mainEchoes: string[],
    minStats: unknown[],
    echoSetDataByLabel: Record<string, Record<string, number>>,
    mainEchoStats: Record<string, Record<string, number>>,
    optimizationTarget: unknown,
    damageType: string,
    ignoreOtherResonantorEchoes: boolean,
    loadoutFormat: OptimizerLoadoutFormat,
    setFormat: OptimizerSetFormat,
  ];
}>();

const characterStore = useCharacterStore();

const pickerRef = ref<InstanceType<typeof AppModal> | null>(null);
const echoSetFilter = ref<string | null>(null);
const setFilters = ref<string[]>([]);
const mainEchoes = ref<string[]>([]);
// An older setup may hold an echo and its Phantom; they're the same echo (ADR 0071).
const chosenMainEchoes = computed(() => dedupeEchoKeys(mainEchoes.value));
const minStats = ref<OptimizerMinStatRow[]>([]);
const optimizationTarget = ref<unknown>(null);
const damageType = ref("Average");
const isLoading = ref(true);
const hasTriggeredOptimizer = ref(false);
const echoSetPassiveStats = reactive<
  Record<string, Record<string, Record<string, number>>>
>({});
const mainEchoStats = reactive<Record<string, Record<string, number>>>({});
const ignoreOtherResonantorEchoes = ref(false);
const loadoutFormat = ref<OptimizerLoadoutFormat>("Any");
const setFormat = ref<OptimizerSetFormat>("Any");

const optimizerGuide = ref<{ triggerOpenModal: () => void } | null>(null);

const currentCharacter = computed(
  () => characterStore.characters?.[props.character] ?? {},
);

const isTargetUnavailable = computed(() => false);

// The Optimizer's Rotation-target scoring has no cheap way to honor a
// per-action main-echo-buff override (the fast path's mainEchoStats lookup
// only reflects the character's default main-echo config, not a per-action
// override — see optimizer.ts's computeOverrideBuffVariants doc comment).
// Every other advancedConfig category (self buffs, team buffs, weapon
// passives, echo set passives, resonance chains) is fully supported; this is
// surfaced so the gap is visible rather than a silent, unexplained number.
//
// Gated on mainEchoBuffOverrideDiffersFromCharacter rather than just
// `action.advancedConfig?.mainEchoBuff` being present — the buff panel
// snapshots the character's entire current buff state (main echo included)
// onto an action the moment any single buff is first toggled, so the key is
// present on nearly every customized action even when its value matches the
// character's own default and there's no real override to warn about.
const mainEchoBuffOverrideActionCount = computed((): number => {
  const target = optimizationTarget.value;
  if (typeof target !== "string" || !target.startsWith("Rotation:")) return 0;
  const rotationId = target.slice("Rotation:".length);
  const rotations = (currentCharacter.value.rotations ?? []) as Array<{
    id: string;
    actions?: Array<{
      isDisabled?: boolean;
      advancedConfig?: { mainEchoBuff?: RotationBuffOverride };
    }>;
  }>;
  const rotation = rotations.find((r) => r.id === rotationId);
  if (!rotation) return 0;
  const mainEchoDef =
    mainEchoesData[currentCharacter.value.mainEcho?.echo ?? ""] ?? null;
  return (rotation.actions ?? []).filter(
    (action) =>
      !action.isDisabled &&
      mainEchoBuffOverrideDiffersFromCharacter(
        action.advancedConfig?.mainEchoBuff,
        currentCharacter.value,
        mainEchoDef,
      ),
  ).length;
});

const formattedOptimizerElapsed = computed(() => {
  const ms = Math.max(0, props.optimizerElapsedMs ?? 0);
  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
});

const processedParts = computed(() =>
  messageParts((values) => t("optimizer.classic.processed", values, props.totalCombos ?? 0), ["processed", "total"]),
);

const emptyReasonMessage = computed(() => {
  const reason = props.optimizerEmptyReason;
  if (reason) {
    return t(`optimizer.empty.${reason}`);
  }
  return t("optimizer.empty.none-found");
});

const isValid = computed(() => {
  const echoSetsCount = setFilters.value.length;
  const mainEchoesCount = mainEchoes.value.length;
  let hasValidTarget = false;
  if (Array.isArray(optimizationTarget.value)) {
    hasValidTarget = optimizationTarget.value.length > 0;
  } else {
    hasValidTarget = !!optimizationTarget.value;
  }
  return hasValidTarget && echoSetsCount > 0 && mainEchoesCount > 0;
});

const echoSets = computed(() => Object.keys(echoSetLabelMap));

type EchoListEntry = {
  key: string;
  name: string;
  class: string;
  sets: string[];
  image?: string;
};

const allEchoesListFiltered = computed((): EchoListEntry[] => {
  let allEchoes = pickableEchoes() as EchoListEntry[];
  if (echoSetFilter.value) {
    allEchoes = allEchoes.filter((echo) =>
      echo.sets.includes(echoSetFilter.value!),
    );
  }
  const classOrder: Record<string, number> = {
    Calamity: 0,
    Overlord: 1,
    Elite: 2,
    Common: 3,
  };
  return [...allEchoes].sort((a, b) => {
    const classComparison = classOrder[a.class] - classOrder[b.class];
    if (classComparison === 0) {
      return a.name.localeCompare(b.name);
    }
    return classComparison;
  });
});

const currentSetBonuses = computed(() =>
  getSetBonusEffectsFromListOfSetKeys(setFilters.value),
);

const echoSetPassiveStatsByLabel = computed(() => {
  const result: Record<string, Record<string, Record<string, number>>> = {};
  Object.keys(echoSetPassiveStats).forEach((setKey) => {
    const label = getSetLabelByKey(setKey);
    result[label ?? setKey] = echoSetPassiveStats[setKey];
  });
  return result;
});

const echoSetDataByLabel = computed(() => {
  const result: Record<string, Record<string, number>> = {};
  Object.entries(echoSetPassiveStatsByLabel.value).forEach(
    ([label, passives]) => {
      const mergedStats: Record<string, number> = {};
      Object.values(passives).forEach((passiveStats) => {
        Object.entries(passiveStats).forEach(([stat, value]) => {
          if (!mergedStats[stat]) {
            mergedStats[stat] = 0;
          }
          mergedStats[stat] += value;
        });
      });
      result[label] = mergedStats;
    },
  );
  return result;
});

const allMainEchoesData = computed(() => {
  const echoData: ReturnType<typeof getEchoData>[] = [];
  chosenMainEchoes.value.forEach((echoKey) => {
    if (mainEchoesData[echoKey as keyof typeof mainEchoesData]) {
      // Settings stay under the saved key; it's shown as the regular echo.
      const { name, image } = getEchoData(baseEchoKey(echoKey));
      echoData.push({ ...getEchoData(echoKey), name, image });
    }
  });
  return echoData;
});

function handleOptimize() {
  hasTriggeredOptimizer.value = true;
  emit(
    "optimizer:optimize",
    setFilters.value,
    chosenMainEchoes.value,
    minStats.value,
    echoSetDataByLabel.value,
    { ...mainEchoStats },
    optimizationTarget.value,
    damageType.value,
    ignoreOtherResonantorEchoes.value,
    loadoutFormat.value,
    setFormat.value,
  );
}

function currentMainEchoBuffs() {
  return (currentCharacter.value as { optimizer?: { mainEchoBuffs?: Record<string, OptimizerMainEchoBuffEntry> } })
    .optimizer?.mainEchoBuffs;
}

function chooseMainEcho(echoKey: string) {
  if (!mainEchoes.value.some((key) => isSameEcho(key, echoKey))) {
    mainEchoes.value.push(optimizerMainEchoKey(echoKey, currentMainEchoBuffs()));
  }
  void syncOptimizerConfig();
  closeEchoChooser();
}

function toggleSetFilter(set: string) {
  const index = setFilters.value.findIndex((setFilter) => setFilter === set);
  if (index >= 0) {
    setFilters.value.splice(index, 1);
  } else {
    setFilters.value.push(set);
  }
  void syncOptimizerConfig();
}

function handleUpdatedTarget(target: unknown) {
  optimizationTarget.value = target;
  void syncOptimizerConfig();
}

function handleUpdatedDamageType(dt: string) {
  damageType.value = dt;
  void syncOptimizerConfig();
}

async function syncOptimizerConfig() {
  await characterStore.setCharacterData(props.character, {
    optimizer: {
      mainEchoes: JSON.parse(JSON.stringify(mainEchoes.value)),
      echoSets: JSON.parse(JSON.stringify(setFilters.value)),
      minStats: JSON.parse(JSON.stringify(minStats.value)),
      optimizationTarget: optimizationTarget.value,
      damageType: damageType.value,
      ignoreOtherResonantorEchoes: ignoreOtherResonantorEchoes.value,
      loadoutFormat: loadoutFormat.value,
      setFormat: setFormat.value,
    },
  });
}

function isSetFilterActive(set: string) {
  return !!setFilters.value.find((setFilter) => setFilter === set);
}

function getSetIcon(set: string) {
  return getEchoSetIconByType(set);
}

function openEchoChooser() {
  pickerRef.value?.triggerOpenModal();
}

function closeEchoChooser() {
  echoSetFilter.value = null;
  pickerRef.value?.triggerCloseModal();
}

function toggleEchoSetFilter(echoSet: string) {
  if (echoSetFilter.value === echoSet) {
    echoSetFilter.value = null;
  } else {
    echoSetFilter.value = echoSet;
  }
}

function isEchoSetFilterActive(echoSet: string) {
  return echoSetFilter.value === echoSet;
}

function resetFilters() {
  echoSetFilter.value = null;
}

function getEchoSetImage(echoSet: string) {
  return getEchoSetIconByType(echoSet);
}

function getEchoSetIcon(type: string) {
  return getEchoSetIconByType(type);
}

function handleUpdatedMinStats(stats: OptimizerMinStatRow[]) {
  minStats.value = JSON.parse(JSON.stringify(stats)) as OptimizerMinStatRow[];
  void syncOptimizerConfig();
}

function removeMainEcho(echoKey: string) {
  // Both versions, for setups saved when pickers listed them separately.
  let removed = false;
  for (let index = mainEchoes.value.length - 1; index >= 0; index -= 1) {
    if (!isSameEcho(mainEchoes.value[index], echoKey)) continue;
    mainEchoes.value.splice(index, 1);
    removed = true;
  }
  if (removed) void syncOptimizerConfig();
}

function handleUpdatedSetStats(payload: {
  setKey: string;
  stats: Record<string, unknown>;
  key: string;
}) {
  const { setKey, stats, key } = payload;
  if (!Object.prototype.hasOwnProperty.call(echoSetPassiveStats, setKey)) {
    echoSetPassiveStats[setKey] = {};
  }
  echoSetPassiveStats[setKey][key] = stats as Record<string, number>;
}

function handleUpdatedMainEchoBuffs(payload: {
  key: string;
  stats: Record<string, unknown>;
}) {
  const { key, stats } = payload;
  mainEchoStats[key] = stats as Record<string, number>;
}

function handleOpenOptimizerGuide() {
  optimizerGuide.value?.triggerOpenModal();
}

function handleUpdatedSettings(settings: {
  ignoreOtherResonantorEchoes?: boolean;
  loadoutFormat?: OptimizerLoadoutFormat;
  setFormat?: OptimizerSetFormat;
}) {
  ignoreOtherResonantorEchoes.value =
    settings.ignoreOtherResonantorEchoes ?? false;
  loadoutFormat.value = settings.loadoutFormat ?? "Any";
  setFormat.value = settings.setFormat ?? "Any";
  void syncOptimizerConfig();
}

onMounted(() => {
  isLoading.value = true;
  const ch = currentCharacter.value as {
    optimizer?: {
      mainEchoes?: string[];
      echoSets?: string[];
      minStats?: unknown[];
      optimizationTarget?: unknown;
      ignoreOtherResonantorEchoes?: boolean;
      damageType?: string;
      loadoutFormat?: OptimizerLoadoutFormat | string;
      setFormat?: OptimizerSetFormat | string;
    };
  };
  mainEchoes.value = ch.optimizer?.mainEchoes ?? [];
  setFilters.value = ch.optimizer?.echoSets ?? [];
  minStats.value = (ch.optimizer?.minStats ?? []) as OptimizerMinStatRow[];
  optimizationTarget.value = ch.optimizer?.optimizationTarget ?? null;
  ignoreOtherResonantorEchoes.value =
    ch.optimizer?.ignoreOtherResonantorEchoes ?? false;
  loadoutFormat.value = normalizeLoadoutFormat(ch.optimizer?.loadoutFormat);
  setFormat.value = normalizeSetFormat(ch.optimizer?.setFormat);
  if (ch.optimizer?.damageType) {
    damageType.value = ch.optimizer.damageType;
  }
  isLoading.value = false;
});
</script>

<style lang="scss" scoped>
.echo-filters__sets--active {
  button {
    opacity: 0.6;
  }
  button.btn-active {
    opacity: 1;
  }
}
</style>
