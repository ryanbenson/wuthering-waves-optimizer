<template>
  <div
    class="card card-bordered card-compact bg-base-100 shadow mb-2 cursor-pointer transition-opacity"
    :class="{ 'opacity-50': !isEnabled }"
    @click="toggleEnabled">
    <div class="card-body">
      <h2 class="card-title">{{ displayBuffName }}</h2>
      <div v-html="shownText.details"></div>
      <KitUntranslatedNote v-if="shownText.untranslated" />
      <div class="flex gap-2 items-center">
        <div class="form-control" @click.stop>
          <label
            class="label inline-flex justify-start"
            :class="{ 'cursor-pointer': !alwaysEnabled }">
            <input
              type="checkbox"
              class="checkbox checkbox-sm"
              v-model="isEnabled"
              :disabled="alwaysEnabled" />
            <span class="label-text ml-2">Enabled?</span>
          </label>
        </div>
        <div v-if="hasStacks && effectiveBuffData.effectiveMaxStacks > 0" class="form-control" @click.stop>
          <label
            class="label cursor-pointer inline-flex justify-start"
            v-if="!alwaysEnabled">
            <input
              v-model="stacks"
              type="number"
              class="input input-bordered input-xs"
              :min="minStacks"
              :max="effectiveBuffData.effectiveMaxStacks"
              @input="ensureMaxStacks" />
            <span class="label-text ml-2">Stacks</span>
            <span class="ml-1 text-sm italic">
              (Max {{ effectiveBuffData.effectiveMaxStacks }})
            </span>
            <button
              type="button"
              class="btn btn-xs btn-ghost ml-1"
              @click.stop.prevent="setMaxStacks"
              :data-test-character-buff-stacks-max="uniqueKey"
              :title="
                effectiveBuffData.effectiveRealisticMaxStacks < effectiveBuffData.effectiveMaxStacks
                  ? `Set to a realistically achievable ${effectiveBuffData.effectiveRealisticMaxStacks} stacks instead of the raw ${effectiveBuffData.effectiveMaxStacks} cap`
                  : undefined
              ">
              Max
            </button>
          </label>
        </div>
      </div>
      <div
        v-if="false && hasStacks && isEnabled"
        class="text-xs text-gray-500 mt-2">
        <div>Base stacks: {{ stacks }}</div>
        <div>Base max stacks: {{ maxStacks }}</div>
        <div>
          Effective max stacks: {{ effectiveBuffData.effectiveMaxStacks }}
        </div>
        <div>
          Effective modifiers: {{ effectiveBuffData.effectiveModifiers.length }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import KitUntranslatedNote from "./KitUntranslatedNote.vue";
import { kitBuff } from "../i18n/kitText";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, nextTick, onMounted, watch } from "vue";
import { storeToRefs } from "pinia";
import { getEffectiveMaxStacks, getSelectedTeammateBuffs, getRealisticMaxStacks } from "../characters/effectiveBuffStacks";
import { buildBuffToggleUpdate, type MutuallyExclusiveRef } from "../characters/mutuallyExclusiveBuffs";
import { useCharacterStore } from "../stores/character";

interface StoreCharBuffEntry {
  isEnabled?: boolean;
  stacks?: number;
}

interface StoreCharacterSlice {
  buffs?: Record<string, StoreCharBuffEntry>;
  resonanceChains?: Record<string, { isEnabled?: boolean }>;
  teamBuffs?: { buffs?: Record<string, { isEnabled?: boolean }> };
}

interface EffectiveBuffData {
  effectiveMaxStacks: number;
  effectiveRealisticMaxStacks: number;
  effectiveModifiers: unknown[];
  effectiveStacks: number;
}

interface Props {
  character: string;
  uniqueKey: string;
  name?: string;
  details?: string;
  alwaysEnabled?: boolean;
  hasStacks?: boolean;
  minStacks?: number;
  maxStacks?: number;
  realisticMaxStacks?: number;
  modifiers?: unknown[];
  talentData?: Record<string, unknown>;
  energyRegen?: number;
  critRate?: number;
  mutuallyExclusiveWith?: MutuallyExclusiveRef[];
}

const props = withDefaults(defineProps<Props>(), {
  alwaysEnabled: false,
  hasStacks: false,
  minStacks: 0,
  maxStacks: 0,
  modifiers: () => [],
  talentData: () => ({}),
  energyRegen: 0,
  critRate: 0,
});

const emit = defineEmits<{
  "updated-character-buff": [payload: { key: string }];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);

// Inherent skills in the chosen language (#783); other buffs are hand-written and stay English.
const shownText = computed(() =>
  kitBuff(props.character, { key: props.uniqueKey, name: props.name ?? "", details: props.details ?? "" }),
);
const displayBuffName = computed(() =>
  shownText.value.name !== (props.name ?? "") ? shownText.value.name : characterDisplayName(props.name ?? ""),
);

const currentCharacter = computed((): StoreCharacterSlice => {
  const raw = characters.value[props.character];
  return (raw as StoreCharacterSlice | undefined) ?? {};
});

const isEnabled = computed({
  get(): boolean {
    return (
      currentCharacter.value?.buffs?.[props.uniqueKey]?.isEnabled ?? false
    );
  },
  async set(value: boolean) {
    await characterStore.setCharacterData(
      props.character,
      buildBuffToggleUpdate("buffs", props.uniqueKey, value, props.mutuallyExclusiveWith),
    );
  },
});

const stacks = computed({
  get(): number {
    return currentCharacter.value?.buffs?.[props.uniqueKey]?.stacks ?? 0;
  },
  async set(value: number) {
    await characterStore.setCharacterData(props.character, {
      buffs: {
        [props.uniqueKey]: { stacks: value },
      },
    });
  },
});

const effectiveBuffData = computed((): EffectiveBuffData => {
  const effectiveMaxStacks = getEffectiveMaxStacks(
    props.character,
    props.uniqueKey,
    props.maxStacks,
    currentCharacter.value?.resonanceChains,
    currentCharacter.value?.buffs,
    getSelectedTeammateBuffs(currentCharacter.value?.teamBuffs),
  );
  let effectiveStacks = stacks.value || 0;

  if (
    props.character === "Aemeath" &&
    (props.uniqueKey === "InherentSkillBetweentheStarsTuneRupture" ||
      props.uniqueKey === "InherentSkillBetweentheStarsFusionBurst") &&
    currentCharacter.value?.resonanceChains
      ?.SequenceNode3FervorSightlyBurnsBrightasNew?.isEnabled
  ) {
    effectiveStacks = 0;
    stacks.value = 0;
  }

  return {
    effectiveMaxStacks,
    effectiveRealisticMaxStacks: getRealisticMaxStacks(effectiveMaxStacks, props.realisticMaxStacks),
    effectiveModifiers: [...props.modifiers],
    effectiveStacks,
  };
});

function updatedStats() {
  emit("updated-character-buff", {
    key: props.uniqueKey,
  });
}

function ensureMaxStacks() {
  if (stacks.value > effectiveBuffData.value.effectiveMaxStacks) {
    stacks.value = effectiveBuffData.value.effectiveMaxStacks;
  }
}

function setMaxStacks() {
  stacks.value = effectiveBuffData.value.effectiveRealisticMaxStacks;
}

function toggleEnabled() {
  isEnabled.value = !isEnabled.value;
}

watch(
  isEnabled,
  () => {
    updatedStats();
  },
  { immediate: true },
);

watch(stacks, () => {
  nextTick(() => {
    updatedStats();
  });
}, { immediate: true });

watch(
  () =>
    currentCharacter.value?.resonanceChains
      ?.SequenceNode1StainedinScorchedEarth?.isEnabled,
  () => {
    updatedStats();
  },
  { immediate: true },
);

watch(
  () =>
    currentCharacter.value?.resonanceChains
      ?.SequenceNode6EngravedinRadiantLight?.isEnabled,
  () => {
    updatedStats();
  },
  { immediate: true },
);

watch(
  () =>
    currentCharacter.value?.resonanceChains
      ?.SequenceNode3FervorSightlyBurnsBrightasNew?.isEnabled,
  () => {
    updatedStats();
  },
  { immediate: true },
);

onMounted(() => {
  if (props.alwaysEnabled === true) {
    isEnabled.value = true;
  }
});
</script>

<style scoped lang="scss">
.shadow {
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 0.1),
    0 4px 6px -4px rgb(0 0 0 / 0.1);
}
</style>
