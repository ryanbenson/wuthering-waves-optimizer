<template>
  <article
    class="rounded-lg border border-base-300 bg-base-100 p-3 cursor-pointer transition-opacity"
    :class="{ 'opacity-50': !isEnabled }"
    :data-test-workspace-buff-card="uniqueKey"
    @click="toggleEnabled">
    <div class="flex items-start gap-2.5">
      <div class="min-w-0 flex-1">
        <h4 class="text-sm font-semibold leading-tight">{{ displayName }}</h4>
        <span
          v-if="scalesWithLabel"
          class="inline-block mt-1 text-[.62rem] font-bold uppercase tracking-wide text-primary bg-primary/10 rounded px-1.5 py-0.5">
          {{ t("character.scalesWith", { name: scalesWithLabel }) }}
        </span>
      </div>
      <input
        type="checkbox"
        class="toggle toggle-primary toggle-sm shrink-0"
        :checked="isEnabled"
        :disabled="alwaysEnabled"
        @click.stop
        @change="isEnabled = ($event.target as HTMLInputElement).checked" />
    </div>
    <div class="text-xs opacity-70 mt-2 leading-relaxed" v-html="shownText.details"></div>
    <KitUntranslatedNote v-if="shownText.untranslated" />
    <div
      v-if="hasStacks && effectiveMaxStacks > 0 && !alwaysEnabled"
      class="flex items-center gap-2 mt-2.5 pt-2.5 border-t border-base-300"
      @click.stop>
      <span class="text-[.65rem] font-bold uppercase tracking-wide opacity-60">{{ t("common.stacks") }}</span>
      <input
        v-model.number="stacks"
        type="range"
        :min="minStacks"
        :max="effectiveMaxStacks"
        class="range range-xs range-primary flex-1"
        @input="ensureMaxStacks" />
      <span class="font-mono text-xs text-primary shrink-0">{{ stacks }} / {{ effectiveMaxStacks }}</span>
      <button
        type="button"
        class="btn btn-xs btn-ghost"
        @click="setMaxStacks"
        :data-test-workspace-buff-stacks-max="uniqueKey"
        :title="
          effectiveRealisticMaxStacks < effectiveMaxStacks
            ? t('common.realisticMaxTitle', { realistic: effectiveRealisticMaxStacks, max: effectiveMaxStacks })
            : undefined
        ">
        {{ t("common.max") }}
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { FORTE_BRANCHES, forteBranchText, type ForteBranch } from "../../i18n/ui/labels";
import { useUiText } from "../../i18n/ui";
import KitUntranslatedNote from "../KitUntranslatedNote.vue";
import { kitBuff } from "../../i18n/kitText";
import { characterDisplayName } from "../../i18n/displayNames";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { getEffectiveMaxStacks, getSelectedTeammateBuffs, getRealisticMaxStacks } from "../../characters/effectiveBuffStacks";
import {
  buildBuffToggleUpdate,
  type MutuallyExclusiveRef,
} from "../../characters/mutuallyExclusiveBuffs";
import { useCharacterStore } from "../../stores/character";

const { t } = useUiText();

interface BuffModifier {
  modifierValueTalentRef?: string;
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
  modifiers?: BuffModifier[];
  mutuallyExclusiveWith?: MutuallyExclusiveRef[];
}

const props = withDefaults(defineProps<Props>(), {
  alwaysEnabled: false,
  hasStacks: false,
  minStacks: 0,
  maxStacks: 0,
  modifiers: () => [],
});

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);

// Inherent skills in the chosen language (#783); other buffs are hand-written and stay English.
const shownText = computed(() =>
  kitBuff(props.character, { key: props.uniqueKey, name: props.name ?? "", details: props.details ?? "" }),
);
const displayName = computed(() =>
  shownText.value.name !== (props.name ?? "") ? shownText.value.name : characterDisplayName(props.name ?? ""),
);

const scalesWithLabel = computed(() => {
  const ref = props.modifiers.find((m) => m.modifierValueTalentRef)?.modifierValueTalentRef;
  return ref && (FORTE_BRANCHES as readonly string[]).includes(ref) ? forteBranchText(ref as ForteBranch) : null;
});

const currentCharacter = computed(
  () =>
    (characters.value[props.character] ?? {}) as {
      buffs?: Record<string, { isEnabled?: boolean; stacks?: number }>;
      resonanceChains?: Record<string, { isEnabled?: boolean }>;
      teamBuffs?: { buffs?: Record<string, { isEnabled?: boolean }> };
    },
);

const isEnabled = computed({
  get: (): boolean => currentCharacter.value.buffs?.[props.uniqueKey]?.isEnabled ?? false,
  set: (value: boolean) => {
    characterStore.setCharacterData(
      props.character,
      buildBuffToggleUpdate("buffs", props.uniqueKey, value, props.mutuallyExclusiveWith),
    );
  },
});

const stacks = computed({
  get: (): number => currentCharacter.value.buffs?.[props.uniqueKey]?.stacks ?? 0,
  set: (value: number) => {
    characterStore.setCharacterData(props.character, {
      buffs: { [props.uniqueKey]: { stacks: value } },
    });
  },
});

const effectiveMaxStacks = computed(() =>
  getEffectiveMaxStacks(
    props.character,
    props.uniqueKey,
    props.maxStacks,
    currentCharacter.value.resonanceChains,
    currentCharacter.value.buffs,
    getSelectedTeammateBuffs(currentCharacter.value.teamBuffs),
  ),
);

const effectiveRealisticMaxStacks = computed(() =>
  getRealisticMaxStacks(effectiveMaxStacks.value, props.realisticMaxStacks),
);

function ensureMaxStacks() {
  if (stacks.value > effectiveMaxStacks.value) {
    stacks.value = effectiveMaxStacks.value;
  }
}

function setMaxStacks() {
  stacks.value = effectiveRealisticMaxStacks.value;
}

function toggleEnabled() {
  if (props.alwaysEnabled) {
    return;
  }
  isEnabled.value = !isEnabled.value;
}
</script>
