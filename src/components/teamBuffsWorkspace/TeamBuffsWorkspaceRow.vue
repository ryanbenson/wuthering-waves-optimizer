<template>
  <div
    class="flex items-start gap-2 rounded-lg px-2 py-1.5 transition-colors cursor-pointer"
    :class="enabled ? 'bg-primary/10' : 'hover:bg-base-100'"
    :data-test-team-buffs-buff-row="def.key"
    @click="!def.alwaysEnabled && emit('toggle')">
    <input
      type="checkbox"
      class="toggle toggle-primary toggle-sm mt-0.5 shrink-0"
      :checked="enabled"
      :disabled="def.alwaysEnabled"
      @click.stop
      @change="emit('toggle')"
      :data-test-team-buffs-buff-enabled="def.key" />
    <div class="flex-1 min-w-0 text-xs leading-relaxed">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-semibold text-[.8rem]">{{ shownText.name }}</span>
        <img
          v-if="def.imageUrl"
          :src="def.imageUrl"
          :alt="def.name"
          class="w-4 h-4 object-contain rounded-full"
          loading="lazy" />
        <span v-if="sequenceNodeRequirement" class="text-[.6rem] font-bold uppercase opacity-50">{{
          sequenceNodeRequirement
        }}</span>
      </div>
      <div class="opacity-70 mt-0.5" v-html="shownText.details"></div>
      <KitUntranslatedNote v-if="shownText.untranslated" />
      <div v-if="def.hasStacks || def.hasRefinements || def.inputBase" class="flex flex-wrap items-center gap-2 mt-1.5" @click.stop>
        <template v-if="def.hasStacks">
          <span class="text-[.6rem] font-bold uppercase opacity-40">{{ t("common.stacks") }}</span>
          <input
            type="number"
            class="input input-xs input-bordered w-14 text-right font-mono"
            min="0"
            :max="def.maxStacks"
            :value="stacks"
            @input="emit('set-stacks', ($event.target as HTMLInputElement).value)"
            :data-test-team-buffs-buff-stacks="def.key" />
          <button
            type="button"
            class="btn btn-xs btn-ghost"
            @click="emit('set-max-stacks')"
            :data-test-team-buffs-buff-stacks-max="def.key"
            :title="
              hasLowerRealisticMax
                ? t('common.realisticMaxTitle', { realistic: def.realisticMaxStacks, max: def.maxStacks })
                : undefined
            ">
            {{ t("teamBuffs.maxCount", { n: hasLowerRealisticMax ? def.realisticMaxStacks : def.maxStacks }) }}
          </button>
        </template>
        <template v-if="def.hasRefinements">
          <span class="text-[.6rem] font-bold uppercase opacity-40">{{ t("teamBuffs.refinement") }}</span>
          <select
            class="select select-xs select-bordered"
            :value="refinement"
            @change="emit('set-refinement', ($event.target as HTMLSelectElement).value)"
            :data-test-team-buffs-buff-refinement="def.key">
            <option v-for="r in ['1', '2', '3', '4', '5']" :key="r" :value="r">R{{ r }}</option>
          </select>
        </template>
        <template v-if="def.inputBase">
          <span class="text-[.6rem] font-bold uppercase opacity-40">{{ modifierBasedOnText(def.modifierBasedOn ?? "") }}</span>
          <input
            type="number"
            class="input input-xs input-bordered w-16 text-right font-mono"
            :value="baseAttrValue"
            @input="emit('set-base-attr-value', ($event.target as HTMLInputElement).value)"
            :data-test-team-buffs-buff-input-base="def.key" />
          <button
            v-if="def.realisticBaseAttrValue !== undefined"
            type="button"
            class="btn btn-xs btn-ghost"
            @click="emit('set-base-attr-value', String(def.realisticBaseAttrValue))"
            :data-test-team-buffs-buff-input-base-suggested="def.key"
            :title="t('teamBuffs.suggestedTitle', { stat: modifierBasedOnText(def.modifierBasedOn ?? ''), value: def.realisticBaseAttrValue })">
            {{ t("teamBuffs.suggested", { value: def.realisticBaseAttrValue }) }}
          </button>
        </template>
      </div>
    </div>
    <span class="font-mono text-xs shrink-0 pt-0.5" :class="enabled ? 'text-accent' : 'opacity-40'">{{
      contribution
    }}</span>
  </div>
</template>

<script setup lang="ts">
import { modifierBasedOnText, sequenceRequirementText } from "../../i18n/ui/teamBuffLabels";
import { useUiText } from "../../i18n/ui";
import { computed } from "vue";
import type { PartyBuffDef } from "../CalculatorTeamBuffsWorkspace.vue";
import { teamBuffText, type TeamBuffSource } from "../../i18n/teamBuffText";
import KitUntranslatedNote from "../KitUntranslatedNote.vue";

const { t } = useUiText();

const props = defineProps<{
  /** Where the buff comes from, to show its text in the chosen language (#783). Display only. */
  textSource?: TeamBuffSource;
  def: PartyBuffDef;
  enabled: boolean;
  stacks: number;
  refinement: string;
  baseAttrValue: number;
  contribution: string;
}>();

// In the chosen language (#783 PR 3e); keys and state never change.
const shownText = computed(() =>
  props.textSource ? teamBuffText(props.textSource, props.def) : { name: props.def.name, details: props.def.details, untranslated: false },
);

const emit = defineEmits<{
  toggle: [];
  "set-stacks": [value: string];
  "set-max-stacks": [];
  "set-refinement": [value: string];
  "set-base-attr-value": [value: string];
}>();

const sequenceNodeRequirement = computed(() => sequenceRequirementText(props.def.name));

const hasLowerRealisticMax = computed(
  () => props.def.realisticMaxStacks !== undefined && props.def.realisticMaxStacks < props.def.maxStacks,
);
</script>
