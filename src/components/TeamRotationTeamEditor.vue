<template>
  <div v-if="team" data-test-team-rotation-editor>
    <TeamRotationSummaryHeader
      :team-name="team.name"
      :character-ids="team.characterIds"
      :action-count="team.actions.length"
      :duration="team.duration"
      :result="result"
      :frame-length="teamFrameLength"
      @view-damages="openDamages"
      @view-summary="emit('view-summary')" />

    <div class="card card-compact bg-base-200 shadow-lg min-w-0">
      <div class="card-body gap-6">
        <div class="flex flex-wrap items-end gap-3">
          <input
            class="input input-bordered input-sm text-base font-semibold max-w-xs"
            v-model="nameValue"
            data-test-team-rotation-name
            @input="renameTeam" />
          <label class="form-control w-32">
            <span class="label-text text-xs">{{ t("teamRotations.editor.duration") }}</span>
            <input
              type="text"
              inputmode="decimal"
              class="input input-bordered input-sm"
              v-model="durationValue"
              data-test-team-rotation-duration
              @input="updateDuration" />
          </label>
          <label class="form-control">
            <span class="label-text text-xs">{{ t("teamRotations.editor.status") }}</span>
            <TeamBuildStatus :status="teamStatus" interactive :team-id="props.teamId" />
          </label>
          <AppOverflowMenu
            class="ml-auto"
            :aria-label="t('teamRotations.editor.exportTeam')"
            data-test="team-rotation-export-menu">
            <template #trigger>{{ t("teamRotations.editor.export") }}</template>
            <li>
              <button
                type="button"
                data-test-team-rotation-export-clipboard
                @click="exportTeamToClipboard">
                {{ t("calculator.copyToClipboard") }}
              </button>
            </li>
            <li>
              <button
                type="button"
                data-test-team-rotation-export-download
                @click="exportTeamToFile">
                {{ t("calculator.downloadJson") }}
              </button>
            </li>
          </AppOverflowMenu>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            v-for="slot in [0, 1, 2]"
            :key="slot"
            class="card bg-base-100 shadow p-4 transition"
            :class="[
              slotDropIndex === slot && slotDragIndex !== null && slotDragIndex !== slot ? 'ring-2 ring-primary' : '',
              slotDragIndex === slot ? 'opacity-40' : '',
            ]"
            :data-test-team-rotation-slot="slot"
            @dragover.prevent="onSlotDragOver(slot, $event)"
            @dragenter.prevent="onSlotDragEnter(slot)"
            @drop.prevent="onSlotDrop(slot)">
            <template v-if="team.characterIds[slot]">
              <div class="flex items-center gap-3 mb-2">
                <span
                  class="inline-flex items-center justify-center w-5 h-10 -ml-1 shrink-0 rounded cursor-grab active:cursor-grabbing text-base-content/50 hover:text-base-content select-none"
                  draggable="true"
                  :aria-label="t('teamRotations.editor.dragSlot', { name: displayName(team.characterIds[slot]) })"
                  :title="t('rotations.dragToReorder')"
                  :data-test-team-rotation-slot-handle="slot"
                  @dragstart="onSlotHandleDragStart(slot, $event)"
                  @dragend="onSlotDragEnd">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="size-4 pointer-events-none" aria-hidden="true">
                    <path d="M7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
                  </svg>
                </span>
                <AppHoverZoomAvatar
                  class="size-12 border"
                  :image="characterImage(team.characterIds[slot])"
                  :title="t('teamRotations.editor.changeCharacter')"
                  :data-test-team-rotation-slot-avatar="slot"
                  @click="openCharacterPicker(slot)" />
                <div class="flex-1 min-w-0">
                  <div class="font-semibold truncate">{{ displayName(team.characterIds[slot]) }}</div>
                </div>
                <div class="flex shrink-0">
                  <button
                    type="button"
                    class="btn btn-ghost btn-xs btn-square"
                    :disabled="slot === 0"
                    :aria-label="t('teamRotations.editor.moveLeft', { name: displayName(team.characterIds[slot]) })"
                    :data-test-team-rotation-slot-move-left="slot"
                    @click="moveSlot(slot, slot - 1)">
                    <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                  </button>
                  <button
                    type="button"
                    class="btn btn-ghost btn-xs btn-square"
                    :disabled="slot === 2"
                    :aria-label="t('teamRotations.editor.moveRight', { name: displayName(team.characterIds[slot]) })"
                    :data-test-team-rotation-slot-move-right="slot"
                    @click="moveSlot(slot, slot + 1)">
                    <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
                  </button>
                </div>
              </div>
              <div v-if="slotStats[slot]" class="grid grid-cols-3 gap-x-2 gap-y-1 mb-2 text-sm">
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('HP')" data-test-team-rotation-slot-stat="hp">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png" class="size-4" />
                  <span>{{ formatInt(slotStats[slot]!.totalHp) }}</span>
                </div>
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('DEF')" data-test-team-rotation-slot-stat="def">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/def.png" class="size-4" />
                  <span>{{ formatInt(slotStats[slot]!.totalDef) }}</span>
                </div>
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('ATK')" data-test-team-rotation-slot-stat="atk">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" class="size-4" />
                  <span>{{ formatInt(slotStats[slot]!.totalAtk) }}</span>
                </div>
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('Crit Rate')" data-test-team-rotation-slot-stat="critRate">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png" class="size-4" />
                  <span>{{ formatPercent(slotStats[slot]!.critRate) }}</span>
                </div>
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('Crit DMG')" data-test-team-rotation-slot-stat="critDMG">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png" class="size-4" />
                  <span>{{ formatPercent(slotStats[slot]!.critDMG) }}</span>
                </div>
                <div class="flex items-center gap-1" v-tooltip="statDisplayName('Energy Regen')" data-test-team-rotation-slot-stat="energyRegen">
                  <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png" class="size-4" />
                  <span>{{ formatPercent(slotStats[slot]!.energyRegen) }}</span>
                </div>
              </div>
              <div v-if="team.characterIds[slot]" class="mb-2">
                <button
                  type="button"
                  class="btn btn-ghost btn-xs w-full justify-between"
                  :data-test="`team-rotation-slot-build-select-${slot}`"
                  @click="openBuildPicker(slot)">
                  <span class="truncate">{{ slotBuildLabel(slot) }}</span>
                  <span class="opacity-60 shrink-0">{{ t("teamRotations.editor.changeBuild") }}</span>
                </button>
              </div>
              <div class="join w-full">
                <button
                  class="btn btn-outline btn-primary btn-xs join-item flex-1"
                  :data-test-team-rotation-configure-character="team.characterIds[slot]"
                  @click="configureCharacter(team.characterIds[slot]!)">
                  {{ t("teamRotations.editor.configureCharacter") }}
                </button>
                <button
                  class="btn btn-outline btn-xs join-item flex-1"
                  :data-test-team-rotation-import-rotation-open="slot"
                  @click="openImportDialog(slot)">
                  {{ t("teamRotations.editor.importRotation") }}
                </button>
              </div>
            </template>
            <template v-else>
              <span class="label-text mb-2 block">{{ t("teamRotations.editor.character", { n: slot + 1 }) }}</span>
              <div class="flex flex-col items-center justify-center gap-2 py-6">
                <AppHoverZoomAvatar
                  class="size-16 border"
                  :title="t('teamRotations.editor.chooseCharacter')"
                  :data-test-team-rotation-slot-avatar="slot"
                  @click="openCharacterPicker(slot)" />
                <span class="text-xs opacity-60">{{ t("teamRotations.editor.clickToChoose") }}</span>
              </div>
            </template>
          </div>
        </div>

        <TeamRotationEnemySettings
          :model-value="team.enemyConfig"
          :character-element="primaryCharacterElement"
          :team-elements="teamElements"
          :status-relevance="teamStatusRelevance"
          @update:model-value="updateEnemyConfig" />

        <div>
          <h3 class="font-semibold mb-2">{{ t("teamRotations.editor.actions") }}</h3>
          <div
            v-if="isLiveResultBarEnabled"
            class="rotation__summary-strip flex flex-wrap gap-3 items-center mb-3 text-sm"
            data-test-team-rotation-summary-strip>
            <span><b>{{ team.actions.length }}</b> {{ t("rotations.stat.actions", team.actions.length) }}</span>
            <span class="opacity-40">·</span>
            <span><b>{{ totalHits }}</b> {{ t("rotations.stat.hits", totalHits) }}</span>
            <!-- With frame data, the timing panel below shows both lengths. -->
            <template v-if="!teamHasFrameData">
              <span class="opacity-40">·</span>
              <span><b>{{ team.duration !== null && team.duration !== "" ? t("rotations.seconds", { n: team.duration }) : "—" }}</b> {{ t("rotations.stat.duration") }}</span>
            </template>
            <span class="opacity-40">·</span>
            <span><b>{{ customizedActionsCount }}</b> {{ t("rotations.stat.customized") }}</span>
          </div>
          <RotationFrameTiming
            class="mb-3"
            is-team
            :timing="teamTiming"
            :has-frame-data="teamHasFrameData"
            :damage="result.total.avgDamage"
            :typed-duration="team.duration" />
          <!-- With frame data the charts run on game time (ADR 0049). -->
          <TeamRotationLanesChart
            v-if="isLiveResultBarEnabled && timelineStrip"
            class="mb-3"
            :strip="timelineStrip"
            :slot-names="team.characterIds.map((id: string | null) => (id ? displayName(id) : null))"
            @select="scrollToAction" />
          <div
            v-else-if="isLiveResultBarEnabled && damageStripBars.length"
            class="rotation__damage-strip mb-3"
            data-test-team-rotation-damage-strip>
            <div class="text-xs opacity-60 mb-2">
              {{ t("rotations.damageStripHint") }}
            </div>
            <div class="rotation__damage-strip__bars">
              <button
                v-for="bar in damageStripBars"
                :key="bar.id"
                type="button"
                class="rotation__damage-strip__bar"
                :style="{ height: bar.heightPct + '%' }"
                :title="formatInt(Math.round(bar.value))"
                @click="scrollToAction(bar.id)"></button>
            </div>
          </div>
          <div v-if="isLiveResultBarEnabled" class="rotation__add-actions mb-3">
            <button
              class="btn btn-primary btn-xs w-full"
              :disabled="!hasAnyCharacter"
              data-test-team-rotation-add-action
              @click="addAction">
              + {{ t("rotations.addAction") }}
            </button>
            <div v-if="hasAnyCharacter" class="mt-2">
              <div class="flex items-center gap-2 mb-1">
                <span class="text-xs opacity-70">{{ t("teamRotations.editor.addingFor") }}</span>
                <div class="flex gap-1" data-test-team-rotation-quick-add-slot>
                  <button
                    v-for="slot in [0, 1, 2]"
                    :key="slot"
                    type="button"
                    class="size-7 rounded-full bg-cover bg-center border-2 shrink-0 transition-opacity"
                    :class="
                      team.characterIds[slot]
                        ? slot === quickAddSlot
                          ? 'border-primary ring-2 ring-primary ring-offset-1 ring-offset-base-100 opacity-100'
                          : 'border-base-300 opacity-40 hover:opacity-80 cursor-pointer'
                        : 'border-base-300 opacity-10 cursor-not-allowed'
                    "
                    :style="
                      team.characterIds[slot]
                        ? { backgroundImage: `url(${characterImage(team.characterIds[slot] as string)})` }
                        : {}
                    "
                    :disabled="!team.characterIds[slot]"
                    :title="team.characterIds[slot] ? displayName(team.characterIds[slot] as string) : `Slot ${slot + 1} (empty)`"
                    :data-test-team-rotation-quick-add-slot-choice="slot"
                    @click="quickAddSlot = slot"></button>
                </div>
              </div>
              <CalculatorRotationQuickAdd :actions="quickAddActionList" @add-actions="handleQuickAddActions" />
            </div>
          </div>
          <div class="flex flex-col gap-4" data-test-team-rotation-actions>
            <div
              v-for="(action, index) in team.actions"
              :key="action.id"
              :ref="(el) => setRowEl(action.id, el as HTMLElement | null)"
              class="action-dnd-item rounded-lg"
              :class="{
                'ring-2 ring-primary ring-offset-1 ring-offset-base-100':
                  actionDropIndex === index && actionDragIndex !== null && actionDragIndex !== index,
              }"
              @dragover.prevent="onActionDragOver(Number(index), $event)"
              @dragenter.prevent="onActionDragEnter(Number(index))"
              @drop.prevent="onActionDrop(Number(index))">
              <TeamRotationActionEditor
                :action="action"
                :team="team"
                :chosen-chars="chosenChars"
                :main-echo-for-slot="mainEchoForSlot"
                :main-echo-rank-for-slot="mainEchoRankForSlot"
                :definitions-for-slot="definitionsForSlot"
                :character-data-for-slot="characterDataForSlot"
                :team-enemy-config="team.enemyConfig"
                :previous-action="previousActionByActionId[action.id] ?? null"
                :range-actions="orderedActionRangeList"
                :can-reorder="canReorderActions"
                :damage-value="actionDamageById[action.id] ?? null"
                :damage-label="t('rotations.avg')"
                :has-frame-data="teamHasFrameData"
                :attack-frames="teamFramesFor(action)"
                :frame-timing="teamTimingById[action.id] ?? null"
                @update="handleActionUpdate"
                @update:sequence="handleSequenceUpdate"
                @remove="handleActionRemove"
                @duplicate="handleActionDuplicate"
                @bulk-apply="handleBulkApplyBuff"
                @bulk-apply-enemy-stacks="handleBulkApplyEnemyStacks"
                @bulk-apply-action-buff="handleBulkApplyActionBuff"
                @drag-reorder-start="onActionDragStart(Number(index))"
                @drag-reorder-end="onActionDragEnd" />
            </div>
          </div>
          <button
            v-if="!isLiveResultBarEnabled"
            class="btn btn-primary btn-xs w-full mt-2"
            :disabled="!hasAnyCharacter"
            data-test-team-rotation-add-action
            @click="addAction">
            + {{ t("rotations.addAction") }}
          </button>
        </div>
      </div>
    </div>

    <TeamRotationImportRotation
      v-model:open="isImportDialogOpen"
      :character-name="importDialogCharacterName"
      :own-rotations="importDialogOwnRotations"
      :presets="importDialogPresets"
      @import="handleImportRotation" />

    <CalculatorManageBuilds
      :character="pickerCharacterId"
      mode="pick"
      :selected-build-id="pickerSlot !== null ? (team.buildIds?.[pickerSlot] ?? null) : null"
      ref="buildPickerRef"
      @select-build="handleBuildPicked" />

    <WorkspaceCharacterBrowser
      :character="characterPickerSlot !== null ? (team.characterIds[characterPickerSlot] ?? '') : ''"
      :exclude-keys="characterPickerExcludeKeys"
      ref="characterPickerRef"
      @character-browser:chosen-character="handlePickedCharacter" />

    <!-- A self-contained drawer, kept structurally separate from the page
    content above (mirroring HomeView.vue's own breakdown drawer): the real
    content must NOT live inside `.drawer-content`, since `.drawer-side` is
    position:fixed and doesn't participate in the drawer's own grid track
    sizing — nesting a large layout inside `.drawer-content` mis-sizes the
    "max-content" side column and pushes the panel off-screen. Holds both the
    damages list and (when a row is clicked) the attack breakdown, as two
    "views" within the same panel rather than stacking a second drawer on
    top. -->
    <!-- z-[60] (above the app's fixed nav at z-50) is applied directly on
    `.drawer-side`, not the outer `.drawer` wrapper: `.drawer` itself has no
    `position` set, so a z-index there has no stacking effect at all (z-index
    only applies to positioned elements) — it silently did nothing, leaving
    `.drawer-side` (which IS `position:fixed`, per daisyUI) at its default
    stacking level, below the nav and any other explicitly z-indexed page
    content like the sticky summary header. That let the nav visually bleed
    through the open drawer's edge, and — more importantly — let other
    elements sit *above* the drawer-overlay and swallow "click outside to
    close" clicks. Only bump it while actually open, since `.drawer-side` is
    always position:fixed + full-viewport even while closed (only its child
    panel slides off-screen) — an always-on z-index would otherwise sit over
    unrelated page content beneath it. -->
    <div class="drawer drawer-end">
      <input :id="damagesDrawerId" type="checkbox" class="drawer-toggle" v-model="isDamagesOpen" />
      <div class="drawer-side" :class="{ 'z-[60]': isDamagesOpen }">
        <label
          :for="damagesDrawerId"
          :aria-label="t('teamRotations.editor.closeDamages')"
          class="drawer-overlay"
          @click="closeDamages"></label>
        <div class="bg-base-100 text-base-content min-h-full max-w-[480px] w-full p-4 overflow-y-auto">
          <div class="flex justify-end mb-2">
            <button
              type="button"
              class="btn btn-sm btn-circle btn-ghost"
              :aria-label="t('common.close')"
              data-test-team-rotation-damages-close
              @click="closeDamages">
              ✕
            </button>
          </div>
          <template v-if="selectedAttackKey">
            <button
              type="button"
              class="btn btn-ghost btn-sm mb-2"
              data-test-team-rotation-breakdown-back
              @click="selectedAttackKey = null">
              {{ t("teamRotations.editor.backToDamages") }}
            </button>
            <CalculatorBreakdown
              :character="selectedAttackCharacterId ?? ''"
              :attack-key="selectedAttackKey"
              :damage="selectedAttackDamage"
              :attack-label="selectedAttackLabel"
              :weapon-data="{}"
              :weapon-atk="0"
              :custom-buffs="{}"
              :team-buffs-data="{}"
              :char-buffs-data="{}"
              :char-resonance-chains-data="{}"
              :echo-stats="{}"
              @close="closeDamages"></CalculatorBreakdown>
          </template>
          <TeamRotationDamages
            v-else
            :result="result"
            :duration="team.duration"
            :frame-length="teamFrameLength"
            @selected-attack="onSelectedAttack" />
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { formatInt, formatPercent } from "../i18n/formatNumber";
import { statDisplayName } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { kitAttack } from "../i18n/kitText";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { randomString } from "../utils/strings";
import AppOverflowMenu from "./AppOverflowMenu.vue";
import AppHoverZoomAvatar from "./AppHoverZoomAvatar.vue";
import WorkspaceCharacterBrowser from "./characterWorkspace/WorkspaceCharacterBrowser.vue";
import CalculatorBreakdown from "./CalculatorBreakdown.vue";
import TeamRotationActionEditor from "./TeamRotationActionEditor.vue";
import RotationFrameTiming from "./RotationFrameTiming.vue";
import TeamRotationLanesChart from "./TeamRotationLanesChart.vue";
import { buildTimelineStrip, type TimelineStrip } from "../calculator/rotationTimelineStrip";
import { useTeamRotationTiming } from "../composables/useRotationTiming";
import type { FrameDataFile } from "../calculator/frameData";
import { rotationLength, type RotationLength, type TimingSlot } from "../calculator/rotationTiming";
import CalculatorRotationQuickAdd from "./CalculatorRotationQuickAdd.vue";
import TeamRotationDamages from "./TeamRotationDamages.vue";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import { useCharacterActionList } from "../composables/useCharacterActionList";
import TeamRotationSummaryHeader from "./TeamRotationSummaryHeader.vue";
import TeamBuildStatus from "./TeamBuildStatus.vue";
import { getTeamBuildStatus } from "../teamRotations/teamBuildStatus";
import TeamRotationImportRotation from "./TeamRotationImportRotation.vue";
import CalculatorManageBuilds from "./CalculatorManageBuilds.vue";
import TeamRotationEnemySettings, {
  type TeamEnemySettingsValue,
} from "./TeamRotationEnemySettings.vue";
import { useTeamRotationsStore } from "../stores/teamRotations";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { useToast } from "../composables/useToast";
import { setDragPreview, useDragReorder } from "../composables/useDragReorder";
import { slotMoveMap } from "../teamRotations/moveSlot";
import { buildTeamExportPayload, generateTeamExportFilename } from "../teamRotations/exportImport";
import {
  buildCharacterCalculationContext,
  type CharacterCalculationContext,
  type TeamEnemyConfig,
} from "../calculator/buildCharacterContext";
import {
  calcTeamRotationDamage,
  convertRotationActionsForSlot,
  computeTeamImportBase,
  type TeamRotationAction,
  type TeamRotationActionResult,
  type TeamRotationCharacterResult,
  type SourceRotationAction,
} from "../calculator/teamRotation";
import {
  applyBulkAdvancedConfigOverride,
  hasAdvancedConfigOverrides,
  type AdvancedConfigCategory,
} from "../calculator/rotationAdvancedBuffs";
import { applyBulkEnemyStacksOverride, type EnemyStackKey } from "../calculator/rotationEnemyStacksOverride";
import { applyBulkActionBuff } from "../calculator/rotationActionBuffs";
import { resolveCharactersForBuild } from "../calculator/buildOverride";
import type { AdvancedBuffOverride } from "./TeamRotationAdvancedBuffRow.vue";

const { t } = useUiText();

const props = defineProps<{ teamId: string }>();
const emit = defineEmits<{ "view-summary": [] }>();

const router = useRouter();
const teamRotationsStore = useTeamRotationsStore();
const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const inventoryStore = useInventoryStore();
const { echoes: inventoryEchoes } = storeToRefs(inventoryStore);
const { showToast } = useToast();

// The slot most recently used for an action — new actions default here
// instead of always defaulting to the first configured character.
const lastUsedSlot = ref<number | null>(null);

// Single slideout drawer for both the damages list and (when a row is
// clicked) the attack breakdown — mirrors HomeView.vue's drawer pattern for
// the Calculator page's own attack breakdown, but as two views of one panel
// instead of two separate drawers.
const damagesDrawerId = `team-rotation-damages-drawer-${Math.random().toString(36).slice(2)}`;
const isDamagesOpen = ref(false);
const selectedAttackKey = ref<string | null>(null);
const selectedAttackDamage = ref<Record<string, any>>({});
const selectedAttackLabel = ref<string | null>(null);
const selectedAttackCharacterId = ref<string | null>(null);

function openDamages() {
  isDamagesOpen.value = true;
}

function onSelectedAttack(
  attackKey: string,
  damage: Record<string, any>,
  label: string,
  characterId: string,
) {
  selectedAttackKey.value = attackKey;
  selectedAttackDamage.value = damage;
  selectedAttackLabel.value = label;
  selectedAttackCharacterId.value = characterId;
  isDamagesOpen.value = true;
}

function closeDamages() {
  isDamagesOpen.value = false;
  selectedAttackKey.value = null;
}

// The drawer's own content lives outside `.drawer-content` (see the
// template comment above), so it never gets daisyUI's usual "underlying
// content is boxed and can't scroll" behavior for free — without this, the
// page behind kept scrolling too, showing two scrollbars at once while the
// drawer was open. Restores whatever value was already set (e.g. by
// AppLayout.vue's own route-based overflow toggle) rather than assuming
// "auto".
let bodyOverflowBeforeDrawer: string | null = null;
watch(isDamagesOpen, (open) => {
  if (open) {
    bodyOverflowBeforeDrawer = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  } else if (bodyOverflowBeforeDrawer !== null) {
    document.body.style.overflow = bodyOverflowBeforeDrawer;
    bodyOverflowBeforeDrawer = null;
  }
});

onBeforeUnmount(() => {
  if (bodyOverflowBeforeDrawer !== null) {
    document.body.style.overflow = bodyOverflowBeforeDrawer;
  }
});

const team = computed(() => teamRotationsStore.getTeamById(props.teamId));
const teamStatus = computed(() => getTeamBuildStatus(team.value));

const nameValue = ref(team.value?.name ?? "");
const durationValue = ref<string | number | null>(team.value?.duration ?? null);

watch(team, (t) => {
  if (!t) return;
  nameValue.value = t.name;
  durationValue.value = t.duration;
});

const hasAnyCharacter = computed(() => (team.value?.characterIds ?? []).some(Boolean));

function displayName(characterId: string) {
  return characterDisplayName(characterId);
}

function characterImage(characterId: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${characterId}.png`;
}

function setSlotCharacter(slot: number, characterId: unknown) {
  if (typeof characterId !== "string" || !characterId) {
    return;
  }
  const hadActions = (team.value?.actions ?? []).some(
    (action: TeamRotationAction) => action.slot === slot,
  );
  teamRotationsStore.setTeamCharacter(props.teamId, slot, characterId);
  if (hadActions) {
    showToast(t("teamRotations.editor.slotCleared"), "info");
  }
}

// Icon-click character picker (mirrors the shared WorkspaceCharacterBrowser
// pattern used elsewhere in v3, e.g. the command bar avatar) — replaces the
// old per-slot searchable <select>. One shared modal instance is reused
// across all 3 slots, tracking which slot triggered it.
const characterPickerRef = ref<InstanceType<typeof WorkspaceCharacterBrowser> | null>(null);
const characterPickerSlot = ref<number | null>(null);

const characterPickerExcludeKeys = computed(() => {
  const characterIds = (team.value?.characterIds ?? []) as Array<string | null>;
  return characterIds.filter(
    (id, idx): id is string => idx !== characterPickerSlot.value && Boolean(id),
  );
});

function openCharacterPicker(slot: number) {
  characterPickerSlot.value = slot;
  characterPickerRef.value?.triggerOpenModal();
}

function handlePickedCharacter(characterId: string) {
  if (characterPickerSlot.value === null) return;
  setSlotCharacter(characterPickerSlot.value, characterId);
  characterPickerSlot.value = null;
}

function activeBuildLabelForSlot(slot: number): string {
  const characterId = team.value?.characterIds[slot];
  const activeBuild = characterId ? characterStore.getActiveBuild(characterId) : null;
  return activeBuild ? t("teamRotations.editor.activeBuildNamed", { name: activeBuild.name }) : t("teamRotations.editor.activeBuild");
}

// The label shown on the slot's own "Change Build" trigger — the pinned
// build's name, or (when unpinned) the same "follows active" label used
// inside the picker modal's "Follow active build" option.
function slotBuildLabel(slot: number): string {
  const characterId = team.value?.characterIds[slot];
  const pinnedBuildId = team.value?.buildIds?.[slot] ?? null;
  if (!pinnedBuildId || !characterId) {
    return activeBuildLabelForSlot(slot);
  }
  const builds = characterStore.getBuilds(characterId) as Array<{ id: string; name: string }>;
  return builds.find((build) => build.id === pinnedBuildId)?.name ?? activeBuildLabelForSlot(slot);
}

function setSlotBuild(slot: number, buildId: unknown) {
  teamRotationsStore.setTeamCharacterBuild(props.teamId, slot, typeof buildId === "string" ? buildId : null);
}

// Opens the shared build-preview modal (CalculatorManageBuilds, mode="pick")
// for a given slot — reused as-is from the Character view's Manage Builds
// modal so both surfaces show the same rich per-build info (weapon, echo
// sets, teammates, stats), per issue #278.
const pickerCharacterId = ref<string>("");
const pickerSlot = ref<number | null>(null);
const buildPickerRef = ref<{ triggerOpenModal: () => void; triggerCloseModal: () => void } | null>(null);

function openBuildPicker(slot: number) {
  const characterId = team.value?.characterIds[slot];
  if (!characterId) {
    return;
  }
  pickerCharacterId.value = characterId;
  pickerSlot.value = slot;
  buildPickerRef.value?.triggerOpenModal();
}

function handleBuildPicked(buildId: string | null) {
  if (pickerSlot.value === null) {
    return;
  }
  setSlotBuild(pickerSlot.value, buildId);
}

function configureCharacter(characterId: string) {
  characterStore.setActiveCharacter(characterId);
  void router.push("/");
}

// Import a single-character rotation (the character's own saved rotations,
// or a character-authored preset) into one team slot. Dialog contents are
// keyed off `importDialogSlot` rather than passed as static props, since the
// underlying data (own rotations, presets) can change while the dialog is
// closed.
const importDialogSlot = ref<number | null>(null);
const isImportDialogOpen = ref(false);

const importDialogCharacterId = computed(() =>
  importDialogSlot.value !== null ? (team.value?.characterIds[importDialogSlot.value] ?? null) : null,
);
const importDialogCharacterName = computed(() =>
  importDialogCharacterId.value ? displayName(importDialogCharacterId.value) : "",
);
const importDialogOwnRotations = computed(() => {
  const characterId = importDialogCharacterId.value;
  if (!characterId) return [];
  return (characters.value[characterId]?.rotations ?? []) as Array<{
    id: string;
    name: string;
    description?: string | null;
    actions: SourceRotationAction[];
  }>;
});
const importDialogPresets = computed(() => {
  if (importDialogSlot.value === null) return [];
  const chosenChar = slotContexts.value[importDialogSlot.value]?.chosenChar as
    | {
        rotations?: Array<{
          name: string;
          description?: string;
          author?: string;
          data: { name: string; actions: SourceRotationAction[] };
        }>;
      }
    | undefined;
  return chosenChar?.rotations ?? [];
});

function openImportDialog(slot: number) {
  importDialogSlot.value = slot;
  isImportDialogOpen.value = true;
}

function handleImportRotation(sourceActions: SourceRotationAction[], mode: "overwrite" | "append") {
  const slot = importDialogSlot.value;
  if (!team.value || slot === null) return;
  const characterId = team.value.characterIds[slot];
  const currentActions = team.value.actions;
  const { base, startOrder } = computeTeamImportBase(currentActions, slot as 0 | 1 | 2, mode);
  // convertRotationActionsForSlot already carries each source action's own
  // advancedConfig through as-is — don't overwrite it with a uniform
  // "current state" snapshot here, or a Character Rotation's carefully
  // per-action-customized buffs get silently replaced with one identical
  // snapshot for every imported action.
  const converted = convertRotationActionsForSlot(sourceActions, slot as 0 | 1 | 2, startOrder);

  teamRotationsStore.setTeamActions(props.teamId, [...base, ...converted]);
  lastUsedSlot.value = slot;
  showToast(
    t("teamRotations.editor.importedActions", { n: converted.length, name: displayName(characterId ?? "") }, converted.length),
    "success",
  );
}

function renameTeam() {
  teamRotationsStore.renameTeam(props.teamId, nameValue.value);
}

function updateDuration() {
  teamRotationsStore.setTeamDuration(props.teamId, durationValue.value);
}

function updateEnemyConfig(value: TeamEnemySettingsValue) {
  teamRotationsStore.setTeamEnemyConfig(props.teamId, value);
}

function exportTeamToClipboard() {
  if (!team.value) return;
  const payload = buildTeamExportPayload(team.value);
  void navigator.clipboard.writeText(JSON.stringify(payload)).then(
    () => showToast(t("teamRotations.editor.copied", { name: team.value!.name }), "success"),
    () => showToast(t("calculator.toast.copyFailed"), "error"),
  );
}

function exportTeamToFile() {
  if (!team.value) return;
  const payload = buildTeamExportPayload(team.value);
  const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = generateTeamExportFilename(team.value.name);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(t("teamRotations.editor.downloaded", { name: team.value.name }), "success");
}

function addAction() {
  if (!team.value) return;
  const characterIds = team.value.characterIds as Array<string | null>;
  let slot = lastUsedSlot.value;
  if (slot === null || !characterIds[slot]) {
    const firstSlot = characterIds.findIndex((id) => id);
    slot = firstSlot === -1 ? 0 : firstSlot;
  }
  // No advancedConfig stamped on here — TeamRotationActionEditor.vue's
  // buff panel already shows this character's real current buff state as a
  // display-only fallback until the user actually toggles something,
  // exactly like a new Character Rotation action (CalculatorRotation.vue's
  // addAction). Nothing is persisted until a real override is made.
  const newAction: TeamRotationAction = {
    id: randomString(),
    slot: slot as 0 | 1 | 2,
    order: team.value.actions.length + 1,
    type: null as unknown as string,
    key: null as unknown as string,
    count: 1,
  };
  teamRotationsStore.setTeamActions(props.teamId, [...team.value.actions, newAction]);
  lastUsedSlot.value = slot;
}

function handleActionUpdate(payload: Record<string, unknown>) {
  if (!team.value) return;
  const actions = team.value.actions.map((action: TeamRotationAction) =>
    action.id === payload.id ? { ...action, ...payload } : action,
  );
  teamRotationsStore.setTeamActions(props.teamId, actions);
  if (typeof payload.slot === "number") {
    lastUsedSlot.value = payload.slot;
  }
}

function handleSequenceUpdate(payload: Record<string, unknown>) {
  if (!team.value) return;
  const actions = JSON.parse(JSON.stringify(team.value.actions)) as TeamRotationAction[];
  const id = payload.id as string;
  const newOrder = payload.order as number | string;
  const maxOrder = actions.length;
  const validatedOrder = Math.max(1, Math.min(Number(newOrder), maxOrder));
  const actionIndex = actions.findIndex((action) => action.id === id);
  if (actionIndex === -1) return;
  const [updatedAction] = actions.splice(actionIndex, 1);
  const originalOrder = Number(updatedAction.order);
  updatedAction.order = validatedOrder;
  actions.forEach((action) => {
    const ord = Number(action.order);
    if (originalOrder < validatedOrder && ord > originalOrder && ord <= validatedOrder) {
      action.order = ord - 1;
    } else if (originalOrder > validatedOrder && ord < originalOrder && ord >= validatedOrder) {
      action.order = ord + 1;
    }
  });
  actions.splice(validatedOrder - 1, 0, updatedAction);
  actions.sort((a, b) => Number(a.order) - Number(b.order));
  teamRotationsStore.setTeamActions(props.teamId, actions);
  if (typeof payload.slot === "number") {
    lastUsedSlot.value = payload.slot;
  }
}

const canReorderActions = computed(() => (team.value?.actions.length ?? 0) > 1);

/** Trust current array order and stamp order 1..n (used after a drag reorder). */
function renumberActionsByArrayOrder(list: TeamRotationAction[]): TeamRotationAction[] {
  return list.map((action, index) => ({ ...action, order: index + 1 }));
}

// Issue #760: move a character to another slot by dragging its card's handle
// or with the left/right buttons. The store carries the slot's pinned build
// and actions along, so damage doesn't change; slot-based UI state follows.
function moveSlot(from: number, to: number) {
  if (!teamRotationsStore.moveTeamCharacter(props.teamId, from, to)) return;
  const map = slotMoveMap(from, to);
  quickAddSlot.value = map[quickAddSlot.value] ?? quickAddSlot.value;
  if (lastUsedSlot.value !== null) lastUsedSlot.value = map[lastUsedSlot.value] ?? lastUsedSlot.value;
}

const {
  dragIndex: slotDragIndex,
  dropIndex: slotDropIndex,
  onDragStart: onSlotDragStart,
  onDragEnter: onSlotDragEnter,
  onDragOver: onSlotDragOver,
  onDrop: onSlotDrop,
  onDragEnd: onSlotDragEnd,
} = useDragReorder(moveSlot);

function onSlotHandleDragStart(slot: number, event: DragEvent) {
  // Must set dataTransfer during dragstart on the draggable node (esp. Safari/Firefox)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(slot));
  }
  setDragPreview(
    event,
    (event.currentTarget as HTMLElement | null)?.closest<HTMLElement>("[data-test-team-rotation-slot]"),
    { maxHeight: 80 },
  );
  onSlotDragStart(slot);
}

const {
  dragIndex: actionDragIndex,
  dropIndex: actionDropIndex,
  onDragStart: onActionDragStart,
  onDragEnter: onActionDragEnter,
  onDragOver: onActionDragOver,
  onDrop: onActionDrop,
  onDragEnd: onActionDragEnd,
} = useDragReorder((from, to) => {
  if (!team.value) return;
  const next = [...team.value.actions];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  teamRotationsStore.setTeamActions(props.teamId, renumberActionsByArrayOrder(next));
});

function handleActionRemove(id: string) {
  if (!team.value) return;
  teamRotationsStore.setTeamActions(
    props.teamId,
    team.value.actions.filter((action: TeamRotationAction) => action.id !== id),
  );
}

function handleActionDuplicate(id: string) {
  if (!team.value) return;
  const actions = JSON.parse(JSON.stringify(team.value.actions)) as TeamRotationAction[];
  const sourceIndex = actions.findIndex((action) => action.id === id);
  if (sourceIndex === -1) return;
  const clone: TeamRotationAction = { ...actions[sourceIndex], id: randomString() };
  actions.splice(sourceIndex + 1, 0, clone);
  teamRotationsStore.setTeamActions(props.teamId, renumberActionsByArrayOrder(actions));
}

// Rotation Flow (Labs) — mirrors CalculatorRotation.vue's identical
// summary-strip/duplicate/damage-strip/quick-add pieces, adapted to a team's
// shared actions array instead of one character's.
const settingsStore = useSettingsStore();
const isLiveResultBarEnabled = computed(
  () => isV3UiEnabled(settingsStore),
);

const totalHits = computed(
  () =>
    ((team.value?.actions ?? []) as TeamRotationAction[]).reduce(
      (sum: number, action: TeamRotationAction) => sum + (Number(action.count) || 1),
      0,
    ),
);
const customizedActionsCount = computed(
  () =>
    ((team.value?.actions ?? []) as TeamRotationAction[]).filter(
      (action: TeamRotationAction) =>
        (Array.isArray(action.buffs) && action.buffs.length > 0) ||
        hasAdvancedConfigOverrides(action.advancedConfig),
    ).length,
);

// `result.actionResults` (built by calcTeamRotationDamage in `recompute()`
// below) already carries real per-action damage for the whole team, kept
// live by the existing `watch(team, ...)` — no separate compute cycle needed.
const actionDamageById = computed<Record<string, number>>(() => {
  const map: Record<string, number> = {};
  for (const entry of result.value.actionResults) {
    const damage = entry.attack?.damage as
      | { totalDamage?: number; avgDamage?: number; critDamage?: number; healAmount?: number; shieldAmount?: number }
      | undefined;
    map[entry.attack?.id as string] =
      damage?.avgDamage ?? damage?.totalDamage ?? damage?.healAmount ?? damage?.shieldAmount ?? 0;
  }
  return map;
});

const maxActionDamage = computed(() => Math.max(1, ...Object.values(actionDamageById.value)));

const damageStripBars = computed(() =>
  [...(team.value?.actions ?? [])]
    .sort((a, b) => Number(a.order) - Number(b.order))
    .filter((action) => actionDamageById.value[action.id] !== undefined)
    .map((action) => {
      const value = actionDamageById.value[action.id] ?? 0;
      return { id: action.id, value, heightPct: Math.max(4, Math.round((value / maxActionDamage.value) * 100)) };
    }),
);

const rowEls = new Map<string, HTMLElement>();
function setRowEl(id: string, el: unknown) {
  if (el instanceof HTMLElement) {
    rowEls.set(id, el);
  } else {
    rowEls.delete(id);
  }
}
function scrollToAction(id: string) {
  const el = rowEls.get(id);
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.add("rotation__action--flash");
  window.setTimeout(() => el.classList.remove("rotation__action--flash"), 900);
}

// Quick-add is scoped to one teammate at a time (mirrors "Copy previous
// action settings" being per-character) rather than every slot's actions
// merged into one ambiguous list — defaults to whichever slot was last
// edited, same as addAction()'s own default.
const quickAddSlot = ref<number>(0);
watch(
  () => lastUsedSlot.value,
  (slot) => {
    if (slot !== null) quickAddSlot.value = slot;
  },
);
const quickAddActionList = useCharacterActionList(
  computed(() => (chosenChars.value[quickAddSlot.value] as Record<string, unknown>) ?? {}),
  () => team.value?.characterIds?.[quickAddSlot.value] ?? null,
);

function handleQuickAddActions(entries: Array<{ key: string; type: string; count: number }>) {
  if (!team.value || !entries.length) return;
  const slot = quickAddSlot.value as 0 | 1 | 2;
  const newActions: TeamRotationAction[] = entries.map((entry) => ({
    id: randomString(),
    slot,
    order: 0,
    type: entry.type,
    key: entry.key,
    count: entry.count,
  }));
  teamRotationsStore.setTeamActions(
    props.teamId,
    renumberActionsByArrayOrder([...team.value.actions, ...newActions]),
  );
  lastUsedSlot.value = slot;
}

// Per-slot calculation contexts, rebuilt fresh (no caching) whenever the
// team's characters or enemy config change.
const slotContexts = ref<Record<number, CharacterCalculationContext | null>>({});
const result = ref<{
  perCharacter: Record<string, TeamRotationCharacterResult>;
  actionResults: TeamRotationActionResult[];
  total: { normalDamage: number | null; avgDamage: number | null; critDamage: number | null; healing: number | null; shield: number | null };
  dps: { normal: number; avg: number; crit: number };
}>({
  perCharacter: {},
  actionResults: [],
  total: { normalDamage: 0, avgDamage: 0, critDamage: 0, healing: 0, shield: 0 },
  dps: { normal: 0, avg: 0, crit: 0 },
});

const slotStats = computed(() => {
  const stats: Record<number, { totalHp: number; totalDef: number; totalAtk: number; critRate: number; critDMG: number; energyRegen: number } | null> = {};
  for (const slot of [0, 1, 2]) {
    const ctx = slotContexts.value[slot];
    stats[slot] = ctx
      ? {
          totalHp: ctx.finalStats.totalHp,
          totalDef: ctx.finalStats.totalDef,
          totalAtk: ctx.finalStats.totalAtk,
          critRate: ctx.finalStats.critRate,
          critDMG: ctx.finalStats.critDMG,
          // finalStats.energyRegen is a ratio (1.0 = 100%), unlike
          // critRate/critDMG which are already percentage-point numbers —
          // matches CalculatorStats.vue's `energyRegen * 100` display.
          energyRegen: ctx.finalStats.energyRegen * 100,
        }
      : null;
  }
  return stats;
});

const chosenChars = computed(() => {
  const out: Record<number, unknown> = {};
  for (const slot of [0, 1, 2]) {
    out[slot] = slotContexts.value[slot]?.chosenChar ?? {};
  }
  return out;
});

// Each slot's raw stored build data (buffs/weaponPassives/teamBuffs/etc
// config, as persisted in the character store) — used by
// TeamRotationActionEditor.vue's display-only "current state" snapshot
// fallback for an action's buff panel before it has its own advancedConfig.
const characterDataForSlot = computed(() => {
  const out: Record<number, Record<string, unknown>> = {};
  for (const slot of [0, 1, 2]) {
    const characterId = team.value?.characterIds[slot];
    if (!characterId) {
      out[slot] = {};
      continue;
    }
    const buildId = team.value?.buildIds?.[slot] ?? null;
    out[slot] = resolveCharactersForBuild(characters.value, characterId, buildId)[characterId] ?? {};
  }
  return out;
});

const mainEchoForSlot = computed(() => {
  const out: Record<number, string | null> = {};
  for (const slot of [0, 1, 2]) {
    out[slot] = slotContexts.value[slot]?.mainEcho ?? null;
  }
  return out;
});

const mainEchoRankForSlot = computed(() => {
  const out: Record<number, number | null> = {};
  for (const slot of [0, 1, 2]) {
    out[slot] = slotContexts.value[slot]?.mainEchoRank ?? null;
  }
  return out;
});

// Frame-data length and DPS (ADR 0047), shown beside the typed duration.
const timingSlots = computed<Array<TimingSlot | null>>(() =>
  [0, 1, 2].map((slot) => {
    const characterId = team.value?.characterIds[slot];
    if (!characterId) return null;
    return {
      characterId,
      data: chosenChars.value[slot] as { frames?: FrameDataFile } | undefined,
      mainEcho: mainEchoForSlot.value[slot] ?? null,
    };
  }),
);
const {
  hasFrameData: teamHasFrameData,
  timing: teamTiming,
  byActionId: teamTimingById,
  framesFor: teamFramesFor,
} = useTeamRotationTiming(
  computed(() => (team.value?.actions ?? []) as Array<Record<string, unknown>>),
  timingSlots,
);
const timelineStrip = computed<TimelineStrip | null>(() => {
  if (!teamHasFrameData.value) return null;
  const actionsById = new Map(((team.value?.actions ?? []) as TeamRotationAction[]).map((action) => [action.id, action]));
  const strip = buildTimelineStrip(
    teamTiming.value,
    result.value.actionResults.map((entry) => {
      const id = entry.attack?.id as string;
      const action = actionsById.get(id);
      return {
        id,
        value: actionDamageById.value[id] ?? 0,
        label: entry.attack?.label ? kitAttack(entry.characterId, entry.attack.key, entry.attack.label) : entry.attack?.label,
        // The ability the action comes from, not the damage type.
        type: (action as { type?: string } | undefined)?.type,
        isDamage: entry.attack?.type !== "Healing" && entry.attack?.type !== "Shield",
        slot: action ? Number(action.slot) : undefined,
        end: (action as { end?: unknown } | undefined)?.end,
      };
    }),
  );
  return strip.blocks.length ? strip : null;
});

// For the header's and damages panel's DPS (ADR 0048).
const teamFrameLength = computed<RotationLength | null>(() =>
  teamHasFrameData.value ? rotationLength(teamTiming.value) : null,
);

const primaryCharacterElement = computed(
  () => (slotContexts.value[0]?.chosenChar as { basic?: { element?: string } } | undefined)?.basic
    ?.element ?? "",
);

const teamElements = computed(() => {
  const elements = [0, 1, 2]
    .map((slot) => (slotContexts.value[slot]?.chosenChar as { basic?: { element?: string } } | undefined)?.basic?.element)
    .filter((element): element is string => !!element);
  return [...new Set(elements)];
});

// A negative status is relevant to the team when any teammate's kit uses it (#529).
const teamStatusRelevance = computed(() => {
  const kits = [0, 1, 2].map(
    (slot) => ((slotContexts.value[slot]?.chosenChar as { basic?: Record<string, unknown> } | undefined)?.basic ?? {}),
  );
  const any = (flag: string) => kits.some((basic) => !!basic[flag]);
  return {
    spectroFrazzle: any("spectroFrazzle"),
    aeroErosion: any("aeroErosion"),
    fusionBurst: any("fusionBurst"),
    electroFlare: any("electroFlare"),
    glacioChafe: any("glacioChafe"),
  };
});

const definitionsForSlot = computed(() => {
  const out: Record<number, CharacterCalculationContext["definitions"] | null> = {};
  for (const slot of [0, 1, 2]) {
    out[slot] = slotContexts.value[slot]?.definitions ?? null;
  }
  return out;
});

// The whole team's actions in their displayed (real rotation timeline)
// order, across every character — the pool the per-buff "Duration" control
// draws its "lasts for X actions" / "until action Y" range from. A buff's
// duration is about the rotation's actual timeline, not any one character's
// own action count, so this deliberately isn't filtered to one slot.
const orderedActionRangeList = computed(() => {
  const current = team.value;
  if (!current) return [];
  return current.actions.map((action: TeamRotationAction) => ({
    id: action.id,
    characterName: displayName(current.characterIds[action.slot] ?? "") || t("teamRotations.slot", { n: action.slot + 1 }),
    key: action.key,
  }));
});

// Each slot's actions, sorted by order — the shared basis for "copy previous
// action settings", which (unlike the Duration control above) only makes
// sense within a single character's own action sequence.
const slotActionsSorted = computed(() => {
  const map: Record<number, Array<TeamRotationAction & Record<string, unknown>>> = { 0: [], 1: [], 2: [] };
  const actions = team.value?.actions ?? [];
  for (const slot of [0, 1, 2]) {
    map[slot] = actions
      .filter((a: TeamRotationAction) => a.slot === slot)
      .sort((a: TeamRotationAction, b: TeamRotationAction) => a.order - b.order);
  }
  return map;
});

// Maps each action to the immediately-preceding action *in the same slot*
// (by order), so "Copy previous action settings" has something concrete to
// copy from — a different slot's advanced config wouldn't even apply, since
// each character has their own distinct set of buffs/passives.
const previousActionByActionId = computed(() => {
  const map: Record<string, (TeamRotationAction & Record<string, unknown>) | null> = {};
  for (const slot of [0, 1, 2]) {
    const slotActions = slotActionsSorted.value[slot];
    slotActions.forEach((a: TeamRotationAction, index: number) => {
      map[a.id] = index > 0 ? slotActions[index - 1] : null;
    });
  }
  return map;
});

function handleBulkApplyBuff(payload: {
  category: AdvancedConfigCategory;
  key: string | null;
  override: AdvancedBuffOverride;
  actionIds: string[];
}) {
  if (!team.value) return;
  const updatedActions = applyBulkAdvancedConfigOverride(
    team.value.actions,
    payload.actionIds,
    payload.category,
    payload.key,
    payload.override,
  );
  teamRotationsStore.setTeamActions(props.teamId, updatedActions);
  showToast(
    t("rotations.appliedTo", { n: payload.actionIds.length }, payload.actionIds.length),
    "success",
  );
}

function handleBulkApplyEnemyStacks(payload: {
  key: EnemyStackKey;
  override: AdvancedBuffOverride;
  actionIds: string[];
}) {
  if (!team.value) return;
  const updatedActions = applyBulkEnemyStacksOverride(team.value.actions, payload.actionIds, payload.key, payload.override);
  teamRotationsStore.setTeamActions(props.teamId, updatedActions);
  showToast(
    t("rotations.appliedTo", { n: payload.actionIds.length }, payload.actionIds.length),
    "success",
  );
}

function handleBulkApplyActionBuff(payload: { modifier: string; modifierValue: unknown; actionIds: string[] }) {
  if (!team.value) return;
  const updatedActions = applyBulkActionBuff(team.value.actions, payload.actionIds, payload);
  teamRotationsStore.setTeamActions(props.teamId, updatedActions);
  showToast(
    t("rotations.appliedTo", { n: payload.actionIds.length }, payload.actionIds.length),
    "success",
  );
}

let computeToken = 0;

async function recompute() {
  const t = team.value;
  if (!t) return;
  const token = ++computeToken;

  const enemyConfig: TeamEnemyConfig = { ...t.enemyConfig };

  const nextContexts: Record<number, CharacterCalculationContext | null> = {};
  await Promise.all(
    [0, 1, 2].map(async (slot) => {
      const characterId = t.characterIds[slot];
      if (!characterId) {
        nextContexts[slot] = null;
        return;
      }
      const slotCharacters = resolveCharactersForBuild(characters.value, characterId, t.buildIds?.[slot] ?? null);
      nextContexts[slot] = await buildCharacterCalculationContext(characterId, slotCharacters, enemyConfig, inventoryEchoes.value);
    }),
  );
  if (token !== computeToken) return;
  slotContexts.value = nextContexts;

  const nextResult = await calcTeamRotationDamage(
    {
      name: t.name,
      characterIds: t.characterIds,
      buildIds: t.buildIds,
      actions: t.actions,
      duration: t.duration,
    },
    characters.value,
    enemyConfig,
    inventoryEchoes.value,
  );
  if (token !== computeToken) return;
  result.value = nextResult;
}

watch(
  team,
  () => {
    void recompute();
  },
  { deep: true, immediate: true },
);
</script>

<style scoped lang="scss">
.rotation__damage-strip__bars {
  display: flex;
  align-items: flex-end;
  gap: 0.375rem;
  height: 3.5rem;
}
.rotation__damage-strip__bar {
  flex: 1;
  min-width: 0.5rem;
  max-width: 2.5rem;
  border-radius: 0.25rem 0.25rem 0.125rem 0.125rem;
  background: oklch(var(--p) / 0.45);
  border: none;
  cursor: pointer;
  transition: background 0.15s ease;
}
.rotation__damage-strip__bar:hover {
  background: oklch(var(--p) / 0.8);
}
.rotation__action--flash {
  outline: 2px solid oklch(var(--p));
  outline-offset: -2px;
}
</style>
