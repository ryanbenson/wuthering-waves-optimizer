<template>
  <div class="flex flex-col gap-2" :data-test-team-rotation-action="action.id">
    <div class="flex flex-col sm:flex-row items-stretch sm:items-start gap-2">
      <div class="flex gap-1 shrink-0 sm:mt-4" data-test-team-rotation-action-slot>
        <button
          v-for="(characterId, idx) in team.characterIds"
          :key="idx"
          type="button"
          class="size-9 rounded-full bg-cover bg-center border-2 shrink-0 transition-opacity"
          :class="
            characterId
              ? idx === action.slot
                ? 'border-primary ring-2 ring-primary ring-offset-1 ring-offset-base-100 opacity-100'
                : 'border-base-300 opacity-40 hover:opacity-80 cursor-pointer'
              : 'border-base-300 opacity-10 cursor-not-allowed'
          "
          :style="characterId ? { backgroundImage: `url(${characterImage(characterId)})` } : {}"
          :disabled="!characterId"
          :title="characterId ? displayName(characterId) : t('teamRotations.slotEmpty', { n: idx + 1 })"
          :data-test-team-rotation-action-slot-choice="idx"
          @click="chooseSlot(idx)"></button>
      </div>
      <CalculatorRotationAction
        class="flex-1"
        :id="action.id"
        :character="team.characterIds[action.slot] ?? ''"
        :character-data="(chosenChars[action.slot] as Record<string, unknown>) ?? {}"
        :action-key="action.key ?? null"
        :type="action.type ?? null"
        :order="action.order"
        :count="action.count ?? 1"
        :buffs="action.buffs ?? []"
        :is-disabled="Boolean(action.isDisabled)"
        :action-main-echo="action.mainEcho ?? null"
        :action-main-echo-rank="action.mainEchoRank ?? null"
        :rotation-main-echo="mainEchoForSlot[action.slot] ?? null"
        :rotation-main-echo-rank="mainEchoRankForSlot[action.slot] ?? null"
        :negative-status-stacks="Number(action.negativeStatusStacks ?? 1)"
        :electro-rage-stacks="Number(action.electroRageStacks ?? 0)"
        :heart-of-thunder-stacks="Number(action.heartOfThunderStacks ?? 0)"
        :show-disabled-option="false"
        :can-reorder="canReorder"
        :advanced-buff-chips="advancedBuffChips"
        :range-actions="rangeActions"
        :damage-value="damageValue"
        :damage-label="damageLabel"
        :data-test-rotation-action-by-attack-key="action.key || 'none'"
        :data-test-rotation-action-by-id="action.id"
        @action-update="onActionUpdate"
        @action-update:sequence="onSequenceUpdate"
        @remove-action="onRemove"
        @duplicate-action="onDuplicateAction"
        @toggle-manage-buffs="onToggleManageBuffs"
        @toggle-manage-enemy="onToggleManageEnemy"
        @toggle-advanced-buff="onToggleAdvancedBuff"
        @bulk-apply-action-buff="onBulkApplyActionBuff"
        @drag-reorder-start="onDragReorderStart"
        @drag-reorder-end="onDragReorderEnd">
        <template v-if="team.characterIds[action.slot] && hasFrameData" #info-badges>
          <RotationActionFramesChip
            :action-id="action.id"
            :timing="frameTiming ?? null"
            :end="actionEnd"
            :open="showEndEditor"
            @toggle="showEndEditor = !showEndEditor" />
        </template>
        <template v-if="team.characterIds[action.slot]" #extra-buttons>
          <span
            class="badge badge-xs"
            :class="syncState === 'synced' ? 'badge-ghost' : 'badge-warning'"
            :data-test-team-rotation-action-sync-status="action.id"
            v-tooltip="syncState === 'synced' ? t('rotations.action.syncedTitle') : t('rotations.action.customTitle')">
            {{ badgeText }}
          </span>
          <button
            v-if="!isLiveResultBarEnabled"
            type="button"
            class="btn btn-xs"
            :data-test-team-rotation-action-configure-buffs="action.id"
            @click.stop="showAdvancedBuffs = !showAdvancedBuffs">
            {{ showAdvancedBuffs ? t("rotations.action.hideBuffs") : t("rotations.action.configureBuffs") }}
          </button>
          <span
            v-if="enemyOverrideCount > 0"
            class="badge badge-xs badge-warning"
            :data-test-team-rotation-action-enemy-sync-status="action.id">
            {{ t("rotations.action.overridden", { n: enemyOverrideCount }, enemyOverrideCount) }}
          </span>
          <button
            v-if="!isLiveResultBarEnabled"
            type="button"
            class="btn btn-xs gap-1"
            :data-test-team-rotation-action-configure-enemy="action.id"
            @click.stop="showEnemySettings = !showEnemySettings">
            <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/enemy.png" class="size-3" alt="" />
            {{ showEnemySettings ? t("rotations.action.hideEnemySettings") : t("rotations.action.configureEnemy") }}
          </button>
        </template>
        <template
          v-if="team.characterIds[action.slot] && (showEndEditor || showAdvancedBuffs || showEnemySettings)"
          #extra-panel>
          <RotationActionEndEditor
            v-if="showEndEditor"
            :end="actionEnd"
            :frames="attackFrames ?? null"
            @update:end="onEndUpdate" />
          <div v-if="showAdvancedBuffs" class="card bg-base-100 p-3 flex flex-col gap-2" @click.stop>
            <div class="flex flex-wrap gap-2">
              <button
                v-if="previousAction"
                type="button"
                class="btn btn-xs btn-neutral self-start"
                :data-test-team-rotation-action-copy-previous="action.id"
                @click="copyPreviousSettings">
                {{ t("rotations.action.copyPrevious") }}
              </button>
              <button
                type="button"
                class="btn btn-xs btn-neutral self-start"
                :disabled="syncState === 'synced'"
                :data-test-team-rotation-action-resync="action.id"
                @click="resyncWithCharacter">
                {{ t("rotations.action.stayInSync") }}
              </button>
              <button
                type="button"
                class="btn btn-xs btn-neutral self-start"
                :disabled="syncState === 'full-custom'"
                :title="t('rotations.action.detachTitle')"
                :data-test-team-rotation-action-detach="action.id"
                @click="detachCompletely">
                {{ t("rotations.action.detach") }}
              </button>
            </div>
            <TeamRotationAdvancedBuffs
              :model-value="displayedAdvancedConfig"
              :character="team.characterIds[action.slot] ?? null"
              :overrides="action.advancedConfig ?? null"
              :buff-defs="definitionsForSlot?.[action.slot]?.buffs ?? []"
              :weapon-passive-defs="definitionsForSlot?.[action.slot]?.weaponPassives ?? []"
              :echo-set-passive-defs="echoSetPassiveDefsForSlot"
              :main-echo-def="definitionsForSlot?.[action.slot]?.mainEchoDef ?? null"
              :team-buff-defs="definitionsForSlot?.[action.slot]?.teamBuffs ?? []"
              :resonance-chain-defs="definitionsForSlot?.[action.slot]?.resonanceChains ?? []"
              :range-actions="rangeActions"
              :action-id="action.id"
              @update:model-value="onAdvancedConfigUpdate"
              @reset-field="onResetAdvancedField"
              @bulk-apply="onBulkApply" />
          </div>
          <div v-if="showEnemySettings" class="card bg-base-100 p-3 flex flex-col gap-2" @click.stop>
            <RotationEnemyStacksPanel
              :model-value="action.enemyStacksOverride ?? {}"
              :current-enemy-config="currentEnemyConfig"
              :range-actions="rangeActions"
              :action-id="action.id"
              @update:model-value="onEnemyStacksUpdate"
              @reset-field="onResetEnemyStacksField"
              @bulk-apply="onEnemyStacksBulkApply" />
          </div>
        </template>
      </CalculatorRotationAction>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { characterDisplayName } from "../i18n/displayNames";
import {
  rotationEchoSetPassiveText,
  rotationMainEchoText,
  rotationResonanceChainText,
  rotationSelfBuffText,
  rotationTeamBuffText,
  rotationWeaponPassiveText,
  type RotationBuffLike,
} from "../i18n/rotationBuffText";
import { computed, ref } from "vue";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import CalculatorRotationAction from "./CalculatorRotationAction.vue";
import TeamRotationAdvancedBuffs from "./TeamRotationAdvancedBuffs.vue";
import RotationEnemyStacksPanel from "./RotationEnemyStacksPanel.vue";
import RotationActionEndEditor from "./RotationActionEndEditor.vue";
import RotationActionFramesChip from "./RotationActionFramesChip.vue";
import type { AttackFrames } from "../calculator/frameData";
import { normalizeActionEnd, type ActionEnd, type ActionTimingSummary } from "../calculator/rotationTiming";
import type { AdvancedBuffOverride, DurationRangeAction } from "./TeamRotationAdvancedBuffRow.vue";
import type { TeamRotationAction } from "../calculator/teamRotation";
import {
  buildAdvancedConfigSnapshot,
  mergeAdvancedConfigForDisplay,
  applyAdvancedConfigOverride,
  removeAdvancedConfigOverride,
  getAdvancedConfigSyncState,
  countOverriddenAdvancedConfigFields,
  type AdvancedConfigCategory,
  type RotationBuffOverride,
} from "../calculator/rotationAdvancedBuffs";
import {
  applyEnemyStacksOverride,
  removeEnemyStacksOverride,
  countEnemyStacksOverrides,
  type EnemyStackKey,
} from "../calculator/rotationEnemyStacksOverride";
import { resolveTeamEnemyConfig, type CharacterCalculationContext, type TeamEnemyConfig } from "../calculator/buildCharacterContext";

const { t } = useUiText();

/** Rotation Flow (Labs) — mirrors CalculatorRotationActionEditor.vue's
 * identical type; kept separate since Team's advancedConfig plumbing is a
 * parallel (not shared) wrapper around the same CalculatorRotationAction leaf. */
type AdvancedBuffChip = { category: string; key: string; label: string };

const props = defineProps<{
  action: TeamRotationAction & Record<string, unknown>;
  team: { characterIds: Array<string | null> };
  chosenChars: Record<number, unknown>;
  mainEchoForSlot: Record<number, string | null>;
  mainEchoRankForSlot: Record<number, number | null>;
  definitionsForSlot?: Record<number, CharacterCalculationContext["definitions"] | null>;
  characterDataForSlot?: Record<number, Record<string, unknown>>;
  /** The team's rotation-wide enemy config — used as the un-overridden
   * display value for the per-action enemy-stacks panel. */
  teamEnemyConfig: TeamEnemyConfig;
  previousAction?: (TeamRotationAction & Record<string, unknown>) | null;
  rangeActions?: DurationRangeAction[];
  canReorder?: boolean;
  /** Rotation Flow (Labs) — this action's real computed damage, threaded
   * down from TeamRotationTeamEditor.vue, if available. */
  damageValue?: number | null;
  damageLabel?: string | null;
  /** Frame data (ADR 0047): whether the team has any, this action's frames,
   * and its computed length in the rotation. */
  hasFrameData?: boolean;
  attackFrames?: AttackFrames | null;
  frameTiming?: ActionTimingSummary | null;
}>();

const emit = defineEmits<{
  update: [payload: Record<string, unknown>];
  "update:sequence": [payload: Record<string, unknown>];
  remove: [id: string];
  duplicate: [id: string];
  "bulk-apply": [payload: { category: AdvancedConfigCategory; key: string | null; override: AdvancedBuffOverride; actionIds: string[] }];
  "bulk-apply-enemy-stacks": [payload: { key: EnemyStackKey; override: AdvancedBuffOverride; actionIds: string[] }];
  "bulk-apply-action-buff": [payload: { modifier: string; modifierValue: unknown; actionIds: string[] }];
  "drag-reorder-start": [event: DragEvent];
  "drag-reorder-end": [];
}>();

const settingsStore = useSettingsStore();
const isLiveResultBarEnabled = computed(
  () => isV3UiEnabled(settingsStore),
);

const showAdvancedBuffs = ref(false);
const showEnemySettings = ref(false);
const showEndEditor = ref(false);

const actionEnd = computed(() => normalizeActionEnd(props.action.end));

function onEndUpdate(end: ActionEnd | null) {
  // Explicit `undefined` clears it: handleActionUpdate merges { ...existing, ...payload }.
  emit("update", { ...props.action, end: end ?? undefined });
}

const currentEnemyConfig = computed(() => resolveTeamEnemyConfig(props.teamEnemyConfig));
const enemyOverrideCount = computed(() => countEnemyStacksOverrides(props.action.enemyStacksOverride));

const echoSetPassiveDefsForSlot = computed(() => {
  const defs = props.definitionsForSlot?.[props.action.slot];
  if (!defs) return [];
  return [
    ...(defs.echoSetPassivesOnePiece ?? []),
    ...(defs.echoSetPassivesOne ?? []),
    ...(defs.echoSetPassivesTwo ?? []),
  ];
});

// Display-only fallback so the panel shows this slot's character's real
// current buff state instead of misleadingly-blank checkboxes before this
// action has its own persisted override — merely opening the panel doesn't
// write anything; only a real toggle (onAdvancedConfigUpdate) persists a
// config. Mirrors CalculatorRotationActionEditor.vue's identical pattern.
const currentSnapshot = computed(() =>
  buildAdvancedConfigSnapshot(
    props.characterDataForSlot?.[props.action.slot] ?? {},
    props.definitionsForSlot?.[props.action.slot] ?? null,
    "current",
  ),
);
const displayedAdvancedConfig = computed(() =>
  mergeAdvancedConfigForDisplay(currentSnapshot.value, props.action.advancedConfig),
);
const syncState = computed(() =>
  getAdvancedConfigSyncState(props.action.advancedConfig, props.definitionsForSlot?.[props.action.slot] ?? null),
);
const isCustomized = computed(() => syncState.value !== "synced");
const badgeText = computed(() => {
  if (syncState.value === "synced") return t("rotations.action.synced");
  if (syncState.value === "full-custom") return t("rotations.action.fullCustom");
  return t("rotations.action.partial", { n: countOverriddenAdvancedConfigFields(props.action.advancedConfig) });
});

// Rotation Flow (Labs) — mirrors CalculatorRotationActionEditor.vue's
// identical logic (see that file for the fuller comment); duplicated rather
// than shared since the two wrappers' `definitions` plumbing already isn't
// shared (per-slot here vs. single here).
function collectCategoryChips(
  category: Exclude<AdvancedConfigCategory, "mainEchoBuff">,
  overrides: Record<string, { isEnabled?: boolean }> | undefined,
  defs: RotationBuffLike[] | undefined,
  resolveTitle: (def: RotationBuffLike) => string,
): AdvancedBuffChip[] {
  if (!overrides) return [];
  const defsByKey = new Map((defs ?? []).map((d) => [d.key, d]));
  return Object.entries(overrides)
    .filter(([, override]) => override?.isEnabled)
    .map(([key]) => {
      const def = defsByKey.get(key);
      return {
        category,
        key,
        label: def ? resolveTitle(def) : key,
      };
    });
}

const advancedBuffChips = computed<AdvancedBuffChip[]>(() => {
  // Only surface these once the action actually diverges from the
  // character's live buff state — see CalculatorRotationActionEditor.vue's
  // identical comment.
  const defs = props.definitionsForSlot?.[props.action.slot];
  if (!defs || !isCustomized.value) return [];
  const slotCharacter = props.team.characterIds[props.action.slot] ?? null;
  const config = displayedAdvancedConfig.value;
  const chips: AdvancedBuffChip[] = [
    ...collectCategoryChips("buffs", config.buffs, defs.buffs, (def) =>
      rotationSelfBuffText(slotCharacter, def).title,
    ),
    ...collectCategoryChips("weaponPassives", config.weaponPassives, defs.weaponPassives, (def) =>
      rotationWeaponPassiveText(def).title,
    ),
    ...collectCategoryChips("echoSetPassives", config.echoSetPassives, echoSetPassiveDefsForSlot.value, (def) =>
      rotationEchoSetPassiveText(def).title,
    ),
    ...collectCategoryChips("teamBuffs", config.teamBuffs, defs.teamBuffs, (def) =>
      rotationTeamBuffText(def).title,
    ),
    ...collectCategoryChips("resonanceChains", config.resonanceChains, defs.resonanceChains, (def) =>
      rotationResonanceChainText(slotCharacter, def).title,
    ),
  ];
  if (config.mainEchoBuff?.isEnabled) {
    chips.push({
      category: "mainEchoBuff",
      key: "mainEchoBuff",
      label: defs.mainEchoDef
        ? rotationMainEchoText(defs.mainEchoDef, t("rotations.action.mainEchoBuff")).title
        : t("rotations.action.mainEchoBuff"),
    });
  }
  return chips;
});

function onToggleAdvancedBuff(payload: { category: string; key: string }) {
  const category = payload.category as AdvancedConfigCategory;
  // Read the CURRENT (merged/live) value only to preserve e.g. a stacks
  // count the user is looking at — but write it as a single explicit
  // override into the REAL persisted advancedConfig, not the merged one.
  const currentValue =
    category === "mainEchoBuff"
      ? displayedAdvancedConfig.value.mainEchoBuff
      : displayedAdvancedConfig.value[category]?.[payload.key];
  const nextConfig = applyAdvancedConfigOverride(
    props.action.advancedConfig,
    category,
    category === "mainEchoBuff" ? null : payload.key,
    { ...(currentValue ?? {}), isEnabled: false },
  );
  emit("update", { ...props.action, advancedConfig: nextConfig });
}

function onToggleManageBuffs(payload: { open: boolean }) {
  showAdvancedBuffs.value = payload.open;
}

function onToggleManageEnemy(payload: { open: boolean }) {
  showEnemySettings.value = payload.open;
}

function onDuplicateAction(payload: { id: string }) {
  emit("duplicate", payload.id);
}

function displayName(characterId: string) {
  return characterDisplayName(characterId);
}

function characterImage(characterId: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${characterId}.png`;
}

function chooseSlot(idx: number) {
  if (!props.team.characterIds[idx]) {
    return;
  }
  emit("update", { ...props.action, slot: idx });
}

function onActionUpdate(payload: Record<string, unknown>) {
  emit("update", { ...payload, slot: props.action.slot });
}

function onSequenceUpdate(payload: Record<string, unknown>) {
  emit("update:sequence", { ...payload, slot: props.action.slot });
}

function onAdvancedConfigUpdate(patch: { category: AdvancedConfigCategory; key: string | null; value: RotationBuffOverride }) {
  const nextConfig = applyAdvancedConfigOverride(props.action.advancedConfig, patch.category, patch.key, patch.value);
  emit("update", { ...props.action, advancedConfig: nextConfig });
}

function onResetAdvancedField(payload: { category: AdvancedConfigCategory; key: string | null }) {
  const nextConfig = removeAdvancedConfigOverride(props.action.advancedConfig, payload.category, payload.key);
  // Explicit `undefined` (not omitted) — same reasoning as resyncWithCharacter:
  // handleActionUpdate merges `{ ...existing, ...payload }`, so an omitted
  // key would leave the old advancedConfig in place untouched.
  emit("update", { ...props.action, advancedConfig: nextConfig });
}

function detachCompletely() {
  const snapshot = buildAdvancedConfigSnapshot(
    props.characterDataForSlot?.[props.action.slot] ?? {},
    props.definitionsForSlot?.[props.action.slot] ?? null,
    "current",
  );
  emit("update", { ...props.action, advancedConfig: snapshot });
}

function onBulkApply(payload: {
  category: AdvancedConfigCategory;
  key: string | null;
  override: AdvancedBuffOverride;
  actionIds: string[];
}) {
  emit("bulk-apply", payload);
}

function onEnemyStacksUpdate(patch: { key: EnemyStackKey; value: RotationBuffOverride }) {
  const next = applyEnemyStacksOverride(props.action.enemyStacksOverride, patch.key, patch.value);
  emit("update", { ...props.action, enemyStacksOverride: next });
}

function onResetEnemyStacksField(payload: { key: EnemyStackKey }) {
  const next = removeEnemyStacksOverride(props.action.enemyStacksOverride, payload.key);
  emit("update", { ...props.action, enemyStacksOverride: next });
}

function onBulkApplyActionBuff(payload: { modifier: string; modifierValue: unknown; actionIds: string[] }) {
  emit("bulk-apply-action-buff", payload);
}

function onEnemyStacksBulkApply(payload: { key: EnemyStackKey; override: AdvancedBuffOverride; actionIds: string[] }) {
  emit("bulk-apply-enemy-stacks", payload);
}

function copyPreviousSettings() {
  if (!props.previousAction) return;
  const copied = JSON.parse(JSON.stringify(props.previousAction.advancedConfig ?? {}));
  emit("update", { ...props.action, advancedConfig: copied });
}

function resyncWithCharacter() {
  // Explicitly set (not omit) — handleActionUpdate merges `{ ...existing, ...payload }`,
  // so an omitted key would leave the old advancedConfig in place untouched.
  emit("update", { ...props.action, advancedConfig: undefined });
}

function onRemove() {
  emit("remove", props.action.id);
}

function onDragReorderStart(event: DragEvent) {
  emit("drag-reorder-start", event);
}

function onDragReorderEnd() {
  emit("drag-reorder-end");
}
</script>
