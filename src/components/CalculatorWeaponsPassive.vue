<template>
  <div
    class="weapon-passive-item card card-bordered card-compact bg-base-100 shadow mb-2 transition-opacity"
    :class="{ 'opacity-50': !isEnabled }"
    :data-test-weapon-passive="passiveKey">
    <div class="card-body">
      <div :class="{ 'weapon-passive': !alwaysEnabled }" @click="toggleEnabled">
        <div v-html="shownText.details"></div>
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
                @change="updateStats"
                :disabled="alwaysEnabled" />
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
                @change="updateStats" />
              <span class="label-text ml-2">{{ t("common.stacks") }}</span>
              <span class="ml-1 text-sm italic">{{ t("common.maxStacks", { max: maxStacks }) }}</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { weaponPassiveText } from "../i18n/passiveText";
import KitUntranslatedNote from "./KitUntranslatedNote.vue";
import { computed, onBeforeUnmount, watch } from "vue";
import { storeToRefs } from "pinia";
import { buildBuffToggleUpdate, type MutuallyExclusiveRef } from "../characters/mutuallyExclusiveBuffs";
import { useCharacterStore } from "../stores/character";
import { resolveWeaponPassiveInstance } from "../weapons/weaponPassives";

const { t } = useUiText();

const props = withDefaults(
  defineProps<{
    character: string;
    hasStacks?: boolean;
    modifier?: string;
    modifierByRefinement?: Record<string, number>;
    minStacks?: number;
    maxStacks?: number;
    details?: string;
    alwaysEnabled?: boolean;
    refinement?: string;
    passiveKey?: string;
    /** The weapon's key, for its text in another language (#783). */
    weaponKey?: string | null;
    mutuallyExclusiveWith?: MutuallyExclusiveRef[];
  }>(),
  {
    hasStacks: false,
    modifierByRefinement: () => ({}),
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
);

// The toggle's text in the chosen language (#783), English as the fallback.
const shownText = computed(() => weaponPassiveText(props.weaponKey, props.passiveKey, props.details ?? ""));

const emit = defineEmits<{
  "updated-weapon-stats": [
    payload: {
      stat?: string;
      value: number;
      key?: string;
      stacks: number;
      valueBeforeStacks: number;
    },
  ];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const { setCharacterData } = characterStore;

const currentCharacter = computed(
  () => characters.value[props.character] ?? ({} as Record<string, unknown>),
);

const passiveEntry = computed(
  () =>
    (
      currentCharacter.value as {
        weaponPassives?: Record<string, { isEnabled?: boolean; stacks?: number }>;
      }
    )?.weaponPassives?.[props.passiveKey ?? ""] ?? {},
);

const isEnabled = computed({
  get() {
    return passiveEntry.value?.isEnabled ?? false;
  },
  set(value: boolean) {
    void setCharacterData(
      props.character,
      buildBuffToggleUpdate("weaponPassives", props.passiveKey ?? "", value, props.mutuallyExclusiveWith),
    );
  },
});

const stacks = computed({
  get() {
    return passiveEntry.value?.stacks ?? 0;
  },
  set(value: number) {
    void setCharacterData(props.character, {
      weaponPassives: {
        [props.passiveKey ?? ""]: { stacks: value },
      },
    });
  },
});

const weaponPassiveStats = computed(() =>
  resolveWeaponPassiveInstance(
    {
      key: props.passiveKey ?? "",
      hasStacks: props.hasStacks,
      modifier: props.modifier,
      modifierByRefinement: props.modifierByRefinement,
      alwaysEnabled: props.alwaysEnabled,
    },
    passiveEntry.value,
    props.refinement ?? "1",
  ),
);

function updateStats() {
  emit("updated-weapon-stats", weaponPassiveStats.value);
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

watch(
  () => props.refinement,
  () => {
    void updateStats();
  },
  { immediate: true },
);

watch(isEnabled, () => void updateStats(), { immediate: true });

watch(stacks, () => void updateStats(), { immediate: true });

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
  emit("updated-weapon-stats", {
    stat: props.modifier,
    value: 0,
    key: props.passiveKey,
    stacks: 0,
    valueBeforeStacks: 0,
  });
});
</script>

<style scoped lang="scss">
.weapon-passive {
  cursor: pointer;
}
</style>
