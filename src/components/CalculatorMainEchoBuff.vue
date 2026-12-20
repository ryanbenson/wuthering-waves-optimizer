<template>
  <div
    class="main-echo-buff card card-bordered card-compact bg-base-100 shadow mb-2 cursor-pointer relative z-10"
    :class="{
      'cursor-default': alwaysEnabled,
      'border-l-4 border-warning': showStatus && needsAttention(resolved.status),
    }"
    @click="toggleEnabled">
    <div class="card-body">
      <OptimizerWorkspaceBuffStatus
        v-if="showStatus"
        :resolved="resolved"
        :has-stacks="hasStacks"
        @use-calculator-setting="useCalculatorSetting"></OptimizerWorkspaceBuffStatus>
      <div class="main-echo__details" v-html="shownText.details"></div>
      <KitUntranslatedNote v-if="shownText.untranslated" />

      <div class="flex gap-2 items-center">
        <div class="form-control" @click.stop>
          <label
            class="label inline-flex justify-start pl-0"
            :class="{ 'cursor-pointer': !alwaysEnabled }">
            <input
              type="checkbox"
              class="checkbox checkbox-sm"
              v-model="isEnabled"
              @change="emitStats"
              :disabled="alwaysEnabled"
              :data-test-main-echo-enabled="testKey"
              :data-test-optimizer-main-echo-passive-enabled="
                storageMode === 'optimizer' ? testKey : undefined
              " />
            <span class="label-text ml-2">{{ t("common.enabledQuestion") }}</span>
          </label>
        </div>
        <div v-if="hasStacks" class="form-control" @click.stop>
          <label
            class="label cursor-pointer inline-flex justify-start"
            v-if="!alwaysEnabled">
            <input
              v-model="stacks"
              type="number"
              class="input input-bordered input-xs"
              :min="minStacks"
              :max="maxStacks"
              @input="ensureMaxStacks"
              @change="emitStats"
              :data-test-main-echo-stacks="testKey" />
            <span class="label-text ml-2">{{ t("common.stacks") }}</span>
            <span v-if="storageMode === 'optimizer'" class="ml-1 text-sm italic"
              >{{ t("common.maxStacks", { max: maxStacks }) }}</span
            >
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { mainEchoBuffText } from "../i18n/passiveText";
import { getEchoData } from "../echoes/index";
import KitUntranslatedNote from "./KitUntranslatedNote.vue";
import { computed, onBeforeUnmount, watch } from "vue";
import { storeToRefs } from "pinia";
import { useCharacterStore } from "../stores/character";
import {
  getMainEchoBuffStacks,
  isMainEchoBuffEnabled,
  type EchoBuffEffect,
  type MainEchoState,
  type OptimizerMainEchoBuffEntry,
} from "../echoes/mainEchoBuffs";
import { applyMainEchoBuffEffects } from "../echoes/applyMainEchoBuffEffects";
import OptimizerWorkspaceBuffStatus from "./optimizerWorkspace/OptimizerWorkspaceBuffStatus.vue";
import {
  getCalculatorMainEchoBuffEntry,
  getMainEchoBuffEntry,
  needsAttention,
  resolveOptimizerBuff,
  type OptimizerBuffEntry,
} from "../calculator/optimizerBuffStatus";

const { t } = useUiText();

const props = withDefaults(
  defineProps<{
    character: string;
    buffKey: string;
    details: string;
    effects: EchoBuffEffect[];
    hasStacks?: boolean;
    minStacks?: number;
    maxStacks?: number;
    alwaysEnabled?: boolean;
    /** calculator → mainEcho.buffs; optimizer → optimizer.mainEchoBuffs[echoKey].buffs */
    storageMode?: "calculator" | "optimizer";
    /** Required when storageMode is optimizer */
    echoKey?: string;
    /** The echo's key for its text in another language only (#783); never used for saved settings. */
    textEchoKey?: string | null;
    /** v3 optimizer (storageMode optimizer only): fall back to the calculator's
     *  setting for this buff and show its status
     *  (src/calculator/optimizerBuffStatus.ts). */
    calculatorFallback?: boolean;
  }>(),
  {
    calculatorFallback: false,
    hasStacks: false,
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
    storageMode: "calculator",
  },
);

// The buff's text in the chosen language (#783), English as the fallback.
const shownText = computed(() => {
  const key = props.textEchoKey ?? props.echoKey ?? null;
  return mainEchoBuffText(key, props.buffKey, props.details, key ? getEchoData(key)?.details : null);
});

const emit = defineEmits<{
  "updated-buff-stats": [
    payload: { stats: Record<string, unknown>; key: string },
  ];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);

const currentCharacter = computed(
  () => (characters.value[props.character] ?? {}) as Record<string, unknown>,
);

const talentData = computed(
  () =>
    (currentCharacter.value.talents ?? {}) as Record<
      string,
      string | number | undefined
    >,
);

const mainEchoState = computed(
  () => (currentCharacter.value.mainEcho ?? {}) as MainEchoState,
);

const optimizerEchoState = computed(() => {
  const optimizer = (currentCharacter.value.optimizer ?? {}) as {
    mainEchoBuffs?: Record<string, OptimizerMainEchoBuffEntry>;
  };
  return optimizer.mainEchoBuffs?.[props.echoKey ?? ""] ?? {};
});

const buffStateSource = computed(() =>
  props.storageMode === "optimizer"
    ? optimizerEchoState.value
    : mainEchoState.value,
);

const testKey = computed(() => props.buffKey);

const showStatus = computed(
  () => props.storageMode === "optimizer" && props.calculatorFallback,
);

const resolved = computed(() =>
  resolveOptimizerBuff({
    optimizerEntry: getMainEchoBuffEntry(optimizerEchoState.value, props.buffKey),
    calculatorEntry: getCalculatorMainEchoBuffEntry(
      mainEchoState.value,
      props.echoKey ?? "",
      props.buffKey,
    ),
    hasStacks: props.hasStacks,
    alwaysEnabled: props.alwaysEnabled,
    calculatorFallback: showStatus.value,
  }),
);

async function saveSetting(patch: OptimizerBuffEntry) {
  if (props.storageMode === "optimizer") {
    // The first change to a buff that's following the calculator saves the
    // whole setting, so e.g. unticking then reticking keeps its stacks.
    const seed =
      showStatus.value && resolved.value.source === "calculator"
        ? { isEnabled: resolved.value.isEnabled, stacks: resolved.value.stacks }
        : {};
    await characterStore.setCharacterData(props.character, {
      optimizer: {
        mainEchoBuffs: {
          [props.echoKey ?? ""]: {
            buffs: {
              [props.buffKey]: { ...seed, ...patch },
            },
          },
        },
      },
    });
    return;
  }
  await characterStore.setCharacterData(props.character, {
    mainEcho: {
      buffs: {
        [props.buffKey]: patch,
      },
    },
  });
}

function useCalculatorSetting() {
  characterStore.clearOptimizerMainEchoBuff(
    props.character,
    props.echoKey ?? "",
    props.buffKey,
  );
}

const isEnabled = computed({
  get() {
    if (showStatus.value) return resolved.value.isEnabled;
    return isMainEchoBuffEnabled(buffStateSource.value, props.buffKey);
  },
  async set(value: boolean) {
    await saveSetting({ isEnabled: value });
  },
});

const stacks = computed({
  get() {
    if (showStatus.value) return resolved.value.stacks;
    return getMainEchoBuffStacks(buffStateSource.value, props.buffKey);
  },
  async set(value: number) {
    await saveSetting({ stacks: value });
  },
});

const buffStats = computed(() => {
  if (!isEnabled.value) {
    return {};
  }
  return applyMainEchoBuffEffects({
    effects: props.effects,
    character: props.character,
    hasStacks: props.hasStacks,
    stacks: stacks.value,
    talentData: talentData.value,
  });
});

function emitStats() {
  emit("updated-buff-stats", {
    stats: buffStats.value,
    key: props.buffKey,
  });
}

function ensureMaxStacks() {
  if (stacks.value > props.maxStacks) {
    stacks.value = props.maxStacks;
  }
}

function toggleEnabled() {
  if (props.alwaysEnabled) {
    return;
  }
  isEnabled.value = !isEnabled.value;
}

watch(isEnabled, () => emitStats(), { immediate: true });
watch(stacks, () => emitStats(), { immediate: true });
watch(
  () => props.alwaysEnabled,
  (val) => {
    if (val === true) {
      isEnabled.value = true;
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  emit("updated-buff-stats", {
    stats: {},
    key: props.buffKey,
  });
});
</script>
