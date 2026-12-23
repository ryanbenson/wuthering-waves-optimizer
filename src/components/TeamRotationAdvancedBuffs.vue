<template>
  <div class="advanced-buffs flex flex-col gap-3" data-test-team-rotation-advanced-buffs>
    <div v-if="buffDefs.length">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("rotations.category.buffs") }}</div>
      <TeamRotationAdvancedBuffRow
        v-for="row in localizedBuffDefs"
        :key="row.def.key"
        :data-test-key="`buffs.${row.def.key}`"
        :title="row.title"
        :details="row.details"
        :has-stacks="row.def.hasStacks"
        :min-stacks="row.def.minStacks"
        :max-stacks="row.def.maxStacks"
        :always-enabled="row.def.alwaysEnabled"
        :model-value="modelValue.buffs?.[row.def.key]"
        :is-overridden="Boolean(overrides?.buffs?.[row.def.key])"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="(v) => updateCategory('buffs', row.def.key, v)"
        @reset="onResetField('buffs', row.def.key)"
        @bulk-apply="(payload) => onBulkApply('buffs', row.def.key, payload)" />
    </div>

    <div v-if="weaponPassiveDefs.length">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("rotations.category.weaponPassives") }}</div>
      <TeamRotationAdvancedBuffRow
        v-for="row in localizedWeaponPassiveDefs"
        :key="row.def.key"
        :data-test-key="`weaponPassives.${row.def.key}`"
        :title="row.title"
        :details="row.details"
        :has-stacks="row.def.hasStacks"
        :min-stacks="row.def.minStacks"
        :max-stacks="row.def.maxStacks"
        :always-enabled="row.def.alwaysEnabled"
        :model-value="modelValue.weaponPassives?.[row.def.key]"
        :is-overridden="Boolean(overrides?.weaponPassives?.[row.def.key])"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="(v) => updateCategory('weaponPassives', row.def.key, v)"
        @reset="onResetField('weaponPassives', row.def.key)"
        @bulk-apply="(payload) => onBulkApply('weaponPassives', row.def.key, payload)" />
    </div>

    <div v-if="echoSetPassiveDefs.length">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("rotations.category.echoSetPassives") }}</div>
      <TeamRotationAdvancedBuffRow
        v-for="row in localizedEchoSetPassiveDefs"
        :key="row.def.key"
        :data-test-key="`echoSetPassives.${row.def.key}`"
        :title="row.title"
        :details="row.details"
        :has-stacks="row.def.hasStacks"
        :min-stacks="row.def.minStacks"
        :max-stacks="row.def.maxStacks"
        :always-enabled="row.def.alwaysEnabled"
        :model-value="modelValue.echoSetPassives?.[row.def.key]"
        :is-overridden="Boolean(overrides?.echoSetPassives?.[row.def.key])"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="(v) => updateCategory('echoSetPassives', row.def.key, v)"
        @reset="onResetField('echoSetPassives', row.def.key)"
        @bulk-apply="(payload) => onBulkApply('echoSetPassives', row.def.key, payload)" />
    </div>

    <div v-if="localizedMainEchoDef">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("rotations.category.mainEchoBuff") }}</div>
      <TeamRotationAdvancedBuffRow
        data-test-key="mainEchoBuff"
        :title="localizedMainEchoDef.title"
        :details="localizedMainEchoDef.details"
        :has-stacks="localizedMainEchoDef.def.hasStacks"
        :min-stacks="localizedMainEchoDef.def.minStacks"
        :max-stacks="localizedMainEchoDef.def.maxStacks"
        :always-enabled="localizedMainEchoDef.def.alwaysEnabled"
        :model-value="modelValue.mainEchoBuff"
        :is-overridden="Boolean(overrides?.mainEchoBuff)"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="updateMainEchoBuff"
        @reset="onResetField('mainEchoBuff', null)"
        @bulk-apply="(payload) => onBulkApply('mainEchoBuff', null, payload)" />
    </div>

    <div v-if="teamBuffDefs.length">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("teamBuffs.title") }}</div>
      <TeamRotationAdvancedBuffRow
        v-for="row in localizedTeamBuffDefs"
        :key="row.def.key"
        :data-test-key="`teamBuffs.${row.def.key}`"
        :title="row.title"
        :details="row.details"
        :has-stacks="row.def.hasStacks"
        :min-stacks="row.def.minStacks"
        :max-stacks="row.def.maxStacks"
        :always-enabled="row.def.alwaysEnabled"
        :model-value="modelValue.teamBuffs?.[row.def.key]"
        :is-overridden="Boolean(overrides?.teamBuffs?.[row.def.key])"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="(v) => updateCategory('teamBuffs', row.def.key, v)"
        @reset="onResetField('teamBuffs', row.def.key)"
        @bulk-apply="(payload) => onBulkApply('teamBuffs', row.def.key, payload)" />
    </div>

    <div v-if="resonanceChainDefs.length">
      <div class="text-xs font-semibold uppercase opacity-60 mb-1">{{ t("rotations.category.resonanceChains") }}</div>
      <TeamRotationAdvancedBuffRow
        v-for="row in localizedResonanceChainDefs"
        :key="row.def.key"
        :data-test-key="`resonanceChains.${row.def.key}`"
        :title="row.title"
        :details="row.details"
        :has-stacks="row.def.hasStacks"
        :min-stacks="row.def.minStacks"
        :max-stacks="row.def.maxStacks"
        :always-enabled="row.def.alwaysEnabled"
        :model-value="modelValue.resonanceChains?.[row.def.key]"
        :is-overridden="Boolean(overrides?.resonanceChains?.[row.def.key])"
        :range-actions="rangeActions"
        :action-id="actionId"
        @update:model-value="(v) => updateCategory('resonanceChains', row.def.key, v)"
        @reset="onResetField('resonanceChains', row.def.key)"
        @bulk-apply="(payload) => onBulkApply('resonanceChains', row.def.key, payload)" />
    </div>

    <p v-if="isEmpty" class="text-xs opacity-60">
      {{ t("teamRotations.buffs.none") }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import {
  rotationEchoSetPassiveText,
  rotationMainEchoText,
  rotationResonanceChainText,
  rotationSelfBuffText,
  rotationTeamBuffText,
  rotationWeaponPassiveText,
} from "../i18n/rotationBuffText";
import { computed } from "vue";
import TeamRotationAdvancedBuffRow, {
  type AdvancedBuffOverride,
  type DurationRangeAction,
} from "./TeamRotationAdvancedBuffRow.vue";
import type { AdvancedConfigCategory, RotationAdvancedConfig } from "../calculator/rotationAdvancedBuffs";

const { t } = useUiText();

type BuffCategory = "buffs" | "weaponPassives" | "echoSetPassives" | "teamBuffs" | "resonanceChains";

const props = withDefaults(
  defineProps<{
    modelValue: RotationAdvancedConfig;
    /** Character key for translating self-buffs and resonance chains (#826). Display only. */
    character?: string | null;
    /** The action's REAL persisted overrides (not the merged display value)
     * — used only to tell each row whether ITS key is actually overridden,
     * so the per-row "revert to sync" control knows when to appear. */
    overrides?: RotationAdvancedConfig | null;
    buffDefs?: any[];
    weaponPassiveDefs?: any[];
    echoSetPassiveDefs?: any[];
    mainEchoDef?: any | null;
    teamBuffDefs?: any[];
    resonanceChainDefs?: any[];
    rangeActions?: DurationRangeAction[];
    actionId?: string;
  }>(),
  {
    character: null,
    overrides: null,
    buffDefs: () => [],
    weaponPassiveDefs: () => [],
    echoSetPassiveDefs: () => [],
    mainEchoDef: null,
    teamBuffDefs: () => [],
    resonanceChainDefs: () => [],
    rangeActions: () => [],
    actionId: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [payload: { category: AdvancedConfigCategory; key: string | null; value: AdvancedBuffOverride }];
  "reset-field": [payload: { category: AdvancedConfigCategory; key: string | null }];
  "bulk-apply": [payload: { category: AdvancedConfigCategory; key: string | null; override: AdvancedBuffOverride; actionIds: string[] }];
}>();

const localizedBuffDefs = computed(() =>
  props.buffDefs.map((def) => ({ def, ...rotationSelfBuffText(props.character, def) })),
);
const localizedWeaponPassiveDefs = computed(() =>
  props.weaponPassiveDefs.map((def) => ({ def, ...rotationWeaponPassiveText(def) })),
);
const localizedEchoSetPassiveDefs = computed(() =>
  props.echoSetPassiveDefs.map((def) => ({ def, ...rotationEchoSetPassiveText(def) })),
);
const localizedMainEchoDef = computed(() =>
  props.mainEchoDef
    ? { def: props.mainEchoDef, ...rotationMainEchoText(props.mainEchoDef, t("rotations.action.mainEchoBuff")) }
    : null,
);
const localizedTeamBuffDefs = computed(() =>
  props.teamBuffDefs.map((def) => ({ def, ...rotationTeamBuffText(def) })),
);
const localizedResonanceChainDefs = computed(() =>
  props.resonanceChainDefs.map((def) => ({ def, ...rotationResonanceChainText(props.character, def) })),
);

const isEmpty = computed(
  () =>
    !props.buffDefs.length &&
    !props.weaponPassiveDefs.length &&
    !props.echoSetPassiveDefs.length &&
    !props.mainEchoDef &&
    !props.teamBuffDefs.length &&
    !props.resonanceChainDefs.length,
);

// Emits only the one field that changed — never the whole modelValue — so
// the parent can write a sparse patch into the action's real advancedConfig
// instead of re-baking every other field's currently-displayed value.
function updateCategory(category: BuffCategory, key: string, value: AdvancedBuffOverride) {
  emit("update:modelValue", { category, key, value });
}

function updateMainEchoBuff(value: AdvancedBuffOverride) {
  emit("update:modelValue", { category: "mainEchoBuff", key: null, value });
}

function onResetField(category: AdvancedConfigCategory, key: string | null) {
  emit("reset-field", { category, key });
}

function onBulkApply(
  category: AdvancedConfigCategory,
  key: string | null,
  payload: { override: AdvancedBuffOverride; actionIds: string[] },
) {
  emit("bulk-apply", { category, key, override: payload.override, actionIds: payload.actionIds });
}
</script>
