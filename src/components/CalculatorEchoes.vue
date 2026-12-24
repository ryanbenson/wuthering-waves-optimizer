<template>
  <div>
    <CalculatorEchoImporter
      ref="echoesImporter"
      :character="character"></CalculatorEchoImporter>
    <!-- The v3 browser adds swap-impact badges and sort-by-impact; the
    legacy one stays exactly as-is for the un-flagged calculator. Both emit
    the same event, so the post-assign bookkeeping below is shared. -->
    <WorkspaceEchoesBrowser
      v-if="isLiveResultBarEnabled"
      ref="echoesBrowser"
      :character="character"
      @chosen-echo-inventory="handleChosenEchoInventory" />
    <CalculatorEchoesBrowser
      v-else
      ref="echoesBrowser"
      :character="character"
      @chosen-echo-inventory="
        handleChosenEchoInventory
      "></CalculatorEchoesBrowser>
    <CalculatorEchoesPresets
      ref="echoesPresets"
      :character="character"
      @save="handleOpenSaveEchoPreset('modal')"
      @guide="handleOpenPresetsGuide"></CalculatorEchoesPresets>
    <CalculatorSaveEchoesPreset
      ref="echoesSavePreset"
      @on-save-echo-preset="
        handleOnSaveEchoPreset
      "></CalculatorSaveEchoesPreset>
    <CalculatorEchoesPresetsGuide
      ref="echoesPresetsGuide"></CalculatorEchoesPresetsGuide>
    <CalculatorEchoRatingGuide
      ref="echoRatingGuide"></CalculatorEchoRatingGuide>
    <EchoRatingWeightsEditor
      ref="echoRatingWeightsEditor"></EchoRatingWeightsEditor>
    <Toast
      v-if="showCostOverCapToast"
      variant="error"
      @dismiss="dismissCostOverCapToast">
      {{ t("echoes.costOverCap", { cost: totalEchoCost }) }}
    </Toast>
    <div class="echoes__header flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg bg-base-200 p-1 pl-3">
      <h3 class="text-sm font-semibold">{{ t("echoes.title") }}</h3>
      <!--
        v3: one Presets button (issue #619). Presets are a small share of
        usage, so they live here rather than above the echo tiles; the button
        shows the applied preset and its menu holds the actions for that
        state. See docs/adr/0043-echo-presets-header-button.md.
      -->
      <div v-if="isLiveResultBarEnabled" class="flex flex-wrap items-center gap-2">
        <CalculatorEchoesPresetsMenu
          :status="echoPresetStatus"
          :saved-count="savedEchoPresetCount"
          :community-count="communityEchoPresets.length"
          @save="handleOpenSaveEchoPreset('menu')"
          @update="handleUpdateEchoPreset"
          @revert="handleRevertEchoPreset"
          @browse="handleOpenEchoesPreset({ source: 'menu' })"
          @guide="handleOpenPresetsGuide" />
        <button class="btn btn-sm" @click="handleOpenEchoesImporter">
          {{ t("echoes.importEchoes") }}
        </button>
        <AppOverflowMenu
          :aria-label="t('echoes.moreActions')"
          data-test="calculator-echoes-overflow-menu">
          <li>
            <button type="button" @click="handleOpenWeightsEditor">
              {{ t("echoes.customizeWeights") }}
            </button>
          </li>
          <li>
            <button type="button" @click="handleOpenRatingGuide">
              <span class="text-primary">{{ t("echoes.ratingGuide") }}</span>
            </button>
          </li>
        </AppOverflowMenu>
      </div>
      <div v-else class="flex flex-wrap items-center gap-2">
        <button class="btn btn-sm" @click="handleOpenEchoesImporter">
          {{ t("echoes.importEchoes") }}
        </button>
        <button class="btn btn-sm" @click="handleOpenEchoesPreset()">
          {{ t("echoes.usePresets") }}
        </button>
        <button class="btn btn-sm" @click="handleOpenSaveEchoPreset()">
          {{ t("echoes.savePreset") }}
        </button>
        <AppOverflowMenu
          :aria-label="t('echoes.moreActions')"
          data-test="calculator-echoes-overflow-menu">
          <li>
            <button type="button" @click="handleOpenWeightsEditor">
              {{ t("echoes.customizeWeights") }}
            </button>
          </li>
          <li>
            <button type="button" @click="handleOpenPresetsGuide">
              <span class="text-primary">{{ t("echoes.presetsGuide") }}</span>
            </button>
          </li>
          <li>
            <button type="button" @click="handleOpenRatingGuide">
              <span class="text-primary">{{ t("echoes.ratingGuide") }}</span>
            </button>
          </li>
        </AppOverflowMenu>
      </div>
    </div>
    <!--
      Mobile-only: pinned just below the title/action bar above — "under the
      nav and character bar" in practice once the header row is accounted
      for too (same top:0 sticky convention as decisions #1/#9 below).
      Collapsed to just the Build Score hero by default; click to expand the
      rest of Echo Insights. Desktop/non-mobile keeps the original
      always-expanded sticky sidebar instead (in .echoes-layout below) — per
      review feedback, the pinned-top bar reads well as a mobile pattern but
      the side column was already correct for wider viewports and shouldn't
      have been replaced there. CSS toggles which of the two is visible at
      the same 768px breakpoint used everywhere else in this redesign — see
      the CalculatorSubNav/CalculatorMobileSubNav dual-render precedent in
      Calculator.vue; this app has no JS breakpoint composable to use
      instead. See docs/adr/0030-echoes-tab-v3-redesign.md.
    -->
    <CalculatorEchoInsightsPanel
      v-if="isLiveResultBarEnabled"
      class="echoes-column echoes-column__sticky-score echoes-mobile-score mb-4"
      :character="character"
      :roll-values="substatRollValues"
      :roll-values-loading="substatRollValuesLoading"
      :measure-change="measureSubstatChange"></CalculatorEchoInsightsPanel>
    <div v-if="!isLiveResultBarEnabled" class="flex flex-wrap items-center gap-2 mb-4">
      <div v-if="echoPresetName" class="badge badge-primary badge-outline">
        {{ t("echoes.presetBadge", { name: echoPresetName }) }}
      </div>
      <div
        v-if="teamSubstatScoreRollup"
        class="badge text-nowrap"
        :class="teamSubstatScoreRollupBadgeClass"
        v-tooltip="t('echoes.buildScoreTip')">
        {{ t("echoes.buildScore", { score: `${teamSubstatScoreRollup.grade} ${Math.round(teamSubstatScoreRollup.percent)}%${teamSubstatScoreRollup.provisional ? "*" : ""}` }) }}
      </div>
    </div>
    <!--
      Set Bonuses and Main Echo Buff moved into the same fixed-width column
      as the echo tiles (was full tab width before) — per review feedback,
      once the strip had its own bounded width, having these two sections
      snap back to full width right below it read as an inconsistent
      column. See docs/adr/0030-echoes-tab-v3-redesign.md.

      Desktop/non-mobile also gets a second, always-expanded Echo Insights
      instance here as a sticky sidebar — the original design, restored
      after review feedback (the pinned/collapsible bar above is mobile-only
      now). Two <CalculatorEchoInsightsPanel> instances render simultaneously
      whenever the flag is on; CSS shows exactly one per viewport width.
      useEchoInsights/useTeamSubstatScoreRollup are cheap computed()s over
      shared Pinia state, so mounting the panel twice is safe (same pattern
      already relied on elsewhere in this redesign, e.g. EchoEditFields.vue).
    -->
    <div v-if="isLiveResultBarEnabled" class="echoes-layout">
      <div class="echoes-column">
        <!-- Only when every slot is empty, so it never covers a build in progress. -->
        <CalculatorEchoesEmptyState
          v-if="isBuildEmpty"
          class="mb-5"
          :saved-preset-count="savedEchoPresetCount"
          :community-preset-count="communityEchoPresets.length"
          @import="handleOpenEchoesImporter"
          @browse-inventory="handleOpenEchoesBrowser(0)"
          @open-saved-presets="handleOpenEchoesPreset({ tab: 'mine', source: 'empty-state' })"
          @open-community-builds="handleOpenEchoesPreset({ tab: 'community', source: 'empty-state' })" />
        <!--
          Drag a collapsed tile onto another to swap the two slots. The
          wrapper carries the drag handlers because CalculatorEchoTile is a
          fragment (see .echo__list below). An expanded tile isn't draggable,
          so dragging can't start from its inputs.
        -->
        <div class="echo__list">
          <div
            v-for="(_, index) in 5"
            :key="character + '-' + index"
            class="echo__slot relative rounded-box transition"
            :class="{
              'opacity-40': echoDragIndex === index,
              'echo__slot--drop-target ring-2 ring-primary ring-offset-2 ring-offset-base-100':
                echoDropIndex === index && echoDragIndex !== null && echoDragIndex !== index,
            }"
            :draggable="expandedEchoIndex !== index"
            :data-test-echo-slot="index"
            @dragstart="handleEchoDragStart(index, $event)"
            @dragend="onEchoDragEnd"
            @dragover.prevent="onEchoDragOver(index, $event)"
            @dragenter.prevent="onEchoDragEnter(index)"
            @drop.prevent="onEchoDrop(index)">
            <span
              v-if="echoDropIndex === index && echoDragIndex !== null && echoDragIndex !== index"
              class="badge badge-primary badge-sm absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
              data-test-echo-slot-drop-hint>
              {{ t("echoes.swapWithSlot", { n: echoDragIndex + 1 }) }}
            </span>
            <CalculatorEchoTile
              :ref="getEchoRefSetter(index)"
              :index="index"
              :character="character"
              :is-expanded="expandedEchoIndex === index"
              @updated-echo-cost="handleUpdatedEchoCost"
              @update-stats="handleEchoStats"
              @echo:set-chosen="handleEchoSetChosen"
              @main-echo:updated="handleMainEchoUpdated"
              @main-echo-rank:updated="handleMainEchoRankUpdated"
              @open-echoes-browser="handleOpenEchoesBrowser"
              @on-echo-removed="handleEchoRemoved"
              @toggle-edit="handleToggleEdit"
              @swap="handleSwapEchoes"
              @open-weights-editor="handleOpenWeightsEditor"></CalculatorEchoTile>
          </div>
        </div>

        <CalculatorEchoSetBonusPanel
          :character="character"
          @set-bonus-stats="handleSetBonusPanelStats"></CalculatorEchoSetBonusPanel>

        <CalculatorMainEchoPanel
          :character="character"
          @updated-buff-stats="handleMainEchoBuffStats"></CalculatorMainEchoPanel>
      </div>

      <div class="echoes-sidebar">
        <CalculatorEchoInsightsPanel
          :always-expanded="true"
          :character="character"
          :roll-values="substatRollValues"
          :roll-values-loading="substatRollValuesLoading"
          :measure-change="measureSubstatChange"></CalculatorEchoInsightsPanel>
      </div>
    </div>

    <template v-else>
      <div class="echo__list">
        <CalculatorEcho
          v-for="(_, index) in 5"
          :key="character + '-' + index"
          :ref="getEchoRefSetter(index)"
          :index="index"
          :character="character"
          class="echo-selector"
          @updated-echo-cost="handleUpdatedEchoCost"
          @update-stats="handleEchoStats"
          @echo:set-chosen="handleEchoSetChosen"
          @main-echo:updated="handleMainEchoUpdated"
          @main-echo-rank:updated="handleMainEchoRankUpdated"
          @open-echoes-browser="handleOpenEchoesBrowser"
          @on-echo-removed="handleEchoRemoved"></CalculatorEcho>
      </div>
      <div class="set-bonus-selector mt-6 mb-2">
        <div class="set-bonus-selector__header flex justify-between items-center">
          <h2 class="text-lg font-bold">{{ t("echoes.setBonuses") }}</h2>
          <div class="form-control">
            <label class="label cursor-pointer">
              <input
                type="checkbox"
                v-model="setOverride"
                class="toggle toggle-primary" />
              <span class="label-text p-0 m-0 ml-2">{{ t("echoes.enableSetOverride") }}</span>
            </label>
          </div>
        </div>

        <CalculatorEchoesSetBonusOnePiece
          :character="character"
          :is-override-enabled="setOverride"
          @update-stats="handleSetBonusOnePieceData"
          data-test-echoes-set-one-piece></CalculatorEchoesSetBonusOnePiece>
        <CalculatorEchoesSetBonusOne
          :character="character"
          :is-override-enabled="setOverride"
          @update-stats="handleSetBonusOneData"
          data-test-echoes-set-one></CalculatorEchoesSetBonusOne>
        <CalculatorEchoesSetBonusTwo
          :character="character"
          :is-override-enabled="setOverride"
          @update-stats="handleSetBonusTwoData"
          data-test-echoes-set-two></CalculatorEchoesSetBonusTwo>
      </div>

      <h2 v-if="false" class="text-lg font-bold mt-6 mb-2">{{ t("echoes.mainEchoBuff") }}</h2>
      <div class="main__echo relative mt-12">
        <h3
          v-if="echoName"
          class="main-echo__name"
          :class="{
            'text-amber-300': mainEchoRank === '5' || mainEchoRank === 5,
            'text-violet-600': mainEchoRank === '4' || mainEchoRank === 4,
            'text-blue-500': mainEchoRank === '3' || mainEchoRank === 3,
            'text-green-500': mainEchoRank === '2' || mainEchoRank === 2,
          }">
          {{ echoName }}
        </h3>
        <CalculatorMainEchoBuff
          v-for="buff in mainEchoBuffList"
          :key="buff.key"
          :character="character"
          :buff-key="buff.key"
          :text-echo-key="mainEcho"
          :details="buff.details"
          :effects="buff.effects"
          :has-stacks="buff.hasStacks"
          :min-stacks="buff.minStacks"
          :max-stacks="buff.maxStacks"
          :always-enabled="buff.alwaysEnabled"
          storage-mode="calculator"
          @updated-buff-stats="handleMainEchoBuffStats" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { echoDisplayName } from "../i18n/displayNames";
import { computed, ref, watch } from "vue";
import { switchMainEchoSkin } from "../echoes/phantomSkins";
import { mainEchoesData, getEchoData, getMainEchoBuffs, mergeMainEchoBuffStats } from "../echoes/index.ts";
import { getSetBonusEffects } from "../echoes/sets.ts";
import CalculatorEcho from "./CalculatorEcho.vue";
import CalculatorEchoTile from "./CalculatorEchoTile.vue";
import CalculatorEchoInsightsPanel from "./CalculatorEchoInsightsPanel.vue";
import CalculatorEchoesSetBonusOnePiece from "./CalculatorEchoesSetBonusOnePiece.vue";
import CalculatorEchoesSetBonusOne from "./CalculatorEchoesSetBonusOne.vue";
import CalculatorEchoesSetBonusTwo from "./CalculatorEchoesSetBonusTwo.vue";
import CalculatorEchoSetBonusPanel from "./CalculatorEchoSetBonusPanel.vue";
import CalculatorMainEchoPanel from "./CalculatorMainEchoPanel.vue";
import CalculatorEchoesBrowser from "./CalculatorEchoesBrowser.vue";
import WorkspaceEchoesBrowser from "./characterWorkspace/WorkspaceEchoesBrowser.vue";
import CalculatorEchoImporter from "./CalculatorEchoImporter.vue";
import CalculatorEchoesPresets from "./CalculatorEchoesPresets.vue";
import CalculatorEchoesPresetsMenu from "./CalculatorEchoesPresetsMenu.vue";
import CalculatorEchoesEmptyState from "./CalculatorEchoesEmptyState.vue";
import CalculatorSaveEchoesPreset from "./CalculatorSaveEchoesPreset.vue";
import CalculatorEchoesPresetsGuide from "./CalculatorEchoesPresetsGuide.vue";
import CalculatorEchoRatingGuide from "./CalculatorEchoRatingGuide.vue";
import EchoRatingWeightsEditor from "./EchoRatingWeightsEditor.vue";
import CalculatorMainEchoBuff from "./CalculatorMainEchoBuff.vue";
import AppOverflowMenu from "./AppOverflowMenu.vue";
import Toast from "./Toast.vue";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import { useGuideDrawer } from "../composables/useGuideDrawer";
import { getRatingBadgeClasses } from "../composables/useEchoRating";
import { useTeamSubstatScoreRollup } from "../composables/useTeamSubstatScoreRollup";
import { useSubstatRollValues } from "../composables/useSubstatRollValues";
import { randomString } from "../utils/strings.ts";
import { useCommunityEchoPresets, type EchoPresetsOpenOptions } from "../composables/useCommunityEchoPresets";
import { useEchoPresetStatus } from "../composables/useEchoPresetStatus";
import { trackEvent } from "../utils/analytics";
import { setDragPreview, useDragReorder } from "../composables/useDragReorder";

const { t } = useUiText();

const MAX_ECHO_COST = 12;

const props = defineProps<{ character: string }>();
const emit = defineEmits<{
  "update-stats": [stats: Record<string, any>];
  "updated-main-echo": [echo: string | null];
  "updated-main-echo-rank": [rank: number | string];
}>();

// Which echo tile (if any) has its inline editor expanded — an accordion,
// not independent per-tile state, so at most one tile is expanded at a
// time. See docs/adr/0030-echoes-tab-v3-redesign.md decision #7: this
// avoids all 5 tiles expanding simultaneously and blowing out the
// fixed-width strip's height with no clear focus. Replaces the old
// echoEditPanelIndex state that used to live in Calculator.vue for the
// now-removed docked build-context edit panel.
const expandedEchoIndex = ref<number | null>(null);
function handleToggleEdit(index: number) {
  expandedEchoIndex.value = expandedEchoIndex.value === index ? null : index;
}

// Swapping two slots (drag-and-drop, or the tile's grip with the arrow
// keys). The open editor follows its echo to the new slot.
function handleSwapEchoes(fromIndex: number, toIndex: number) {
  if (toIndex < 0 || toIndex > 4 || fromIndex === toIndex) return;
  characterStore.swapCharacterEchoes(props.character, fromIndex, toIndex);
  if (expandedEchoIndex.value === fromIndex) expandedEchoIndex.value = toIndex;
  else if (expandedEchoIndex.value === toIndex) expandedEchoIndex.value = fromIndex;
  trackEvent("echo-slots-swapped", { from: fromIndex, to: toIndex });
}

const {
  dragIndex: echoDragIndex,
  dropIndex: echoDropIndex,
  onDragStart: onEchoDragStart,
  onDragEnter: onEchoDragEnter,
  onDragOver: onEchoDragOver,
  onDrop: onEchoDrop,
  onDragEnd: onEchoDragEnd,
} = useDragReorder(handleSwapEchoes);

function handleEchoDragStart(index: number, event: DragEvent) {
  // Must set dataTransfer during dragstart on the draggable node (esp. Safari/Firefox)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }
  setDragPreview(event, event.currentTarget as HTMLElement | null);
  onEchoDragStart(index);
}

const characterStore = useCharacterStore() as any;
const inventoryStore = useInventoryStore() as any;
const settingsStore = useSettingsStore() as any;

const { openGuide } = useGuideDrawer();
const isLiveResultBarEnabled = computed(
  () => isV3UiEnabled(settingsStore),
);

// What each substat adds, shared by both insights panels (ADR 0057).
// Classic has no panel, so nothing is calculated there.
const {
  values: substatRollValues,
  loading: substatRollValuesLoading,
  measureChange: measureSubstatChange,
} = useSubstatRollValues(() =>
  isLiveResultBarEnabled.value ? props.character : null,
);

const echoesImporter = ref<any>(null);
const echoesBrowser = ref<any>(null);
const echoesPresets = ref<any>(null);
const echoesSavePreset = ref<any>(null);
const echoesPresetsGuide = ref<any>(null);
const echoRatingGuide = ref<any>(null);
const echoRatingWeightsEditor = ref<any>(null);
const echoRefs = ref<Record<number, any>>({});

const setBonusOnePiece = ref<Record<string, any>>({});
const setBonusOne = ref<Record<string, any>>({});
const setBonusTwo = ref<Record<string, any>>({});
const echoData = ref<Record<number, Record<string, any>>>({});
const echoCosts = ref<number[]>([]);
const echoSetsChosen = ref<(string | null)[]>([]);

const currentCharacter = computed(
  () => (characterStore.characters?.[props.character] as Record<string, any>) ?? {},
);

const mainEcho = computed({
  get: () => currentCharacter.value?.mainEcho?.echo ?? null,
  set: async (value: string | null) => {
    await characterStore.setCharacterData(props.character, {
      // A skin switch keeps the main echo's buff settings (ADR 0071).
      mainEcho: value
        ? switchMainEchoSkin(currentCharacter.value?.mainEcho, value, { keepExisting: true })
        : { echo: value },
    });
  },
});

const echoPresetId = computed(() => currentCharacter.value?.echoPresetId ?? null);

const setOverride = computed({
  get: () => currentCharacter.value?.setOverride ?? null,
  set: async (value: boolean | null) => {
    await characterStore.setCharacterData(props.character, { setOverride: value });
  },
});

const mainEchoRank = computed({
  get: () => currentCharacter.value?.mainEcho?.rank ?? 5,
  set: async (value: number | string) => {
    await characterStore.setCharacterData(props.character, { mainEcho: { rank: value } });
  },
});

const chosenMainEchoData = computed(() =>
  mainEcho.value ? (mainEchoesData as any)?.[mainEcho.value] ?? null : null,
);
const mainEchoBuffList = computed(() => getMainEchoBuffs(chosenMainEchoData.value));
const mainEchoBuffStats = ref<Record<string, Record<string, any>>>({});
// In the chosen language (#783).
const echoName = computed(() => {
  const english = mainEcho.value ? getEchoData(mainEcho.value)?.name : null;
  return english ? echoDisplayName(mainEcho.value, english) : null;
});


const totalEchoCost = computed(() => echoCosts.value.reduce((total, cost) => total + cost, 0));

const { rollup: teamSubstatScoreRollup } = useTeamSubstatScoreRollup(
  () => props.character,
);
const teamSubstatScoreRollupBadgeClass = computed(() =>
  teamSubstatScoreRollup.value
    ? getRatingBadgeClasses(teamSubstatScoreRollup.value.color)
    : null,
);
const isTotalCostOverCap = computed(() => totalEchoCost.value > MAX_ECHO_COST);
const costOverCapToastDismissed = ref(false);
const showCostOverCapToast = computed(
  () => isTotalCostOverCap.value && !costOverCapToastDismissed.value,
);

function dismissCostOverCapToast() {
  costOverCapToastDismissed.value = true;
}

watch(isTotalCostOverCap, (overCap) => {
  if (!overCap) {
    costOverCapToastDismissed.value = false;
  }
});
const echoPresetData = computed(() => inventoryStore.getEchoPresetData?.(echoPresetId.value));
const communityEchoPresets = useCommunityEchoPresets(() => props.character);
const savedEchoPresetCount = computed(() => inventoryStore.echoPresets?.length ?? 0);
const isBuildEmpty = computed(() => {
  const echoes = currentCharacter.value?.echoes;
  return [0, 1, 2, 3, 4].every((i) => !echoes?.[i]?.echo && !echoes?.[i]?.echoId);
});
const echoPresetName = computed(() => echoPresetData.value?.name ?? null);
const echoPresetStatus = useEchoPresetStatus(() => props.character);

function setEchoRef(index: number, el: any) {
  if (el) echoRefs.value[index] = el;
}
function getEchoRefSetter(index: number) {
  return (el: any) => setEchoRef(index, el);
}

function updateTotalStats() {
  const stats: Record<string, any> = {};

  Object.values(JSON.parse(JSON.stringify(echoData.value || {}))).forEach((echo: any) => {
    Object.entries(echo).forEach(([stat, value]) => {
      stats[stat] = (stats[stat] || 0) + (value as number);
    });
  });
  Object.entries(JSON.parse(JSON.stringify(setBonusOnePiece.value || {}))).forEach(([stat, value]) => {
    stats[stat] = (stats[stat] || 0) + (value as number);
  });
  Object.entries(JSON.parse(JSON.stringify(setBonusOne.value || {}))).forEach(([stat, value]) => {
    stats[stat] = (stats[stat] || 0) + (value as number);
  });
  Object.entries(JSON.parse(JSON.stringify(setBonusTwo.value || {}))).forEach(([stat, value]) => {
    if (stat === "EnableAttack") stats[stat] = value;
    else stats[stat] = (stats[stat] || 0) + (value as number);
  });

  mergeMainEchoBuffStats(mainEchoBuffStats.value, stats);

  emit("update-stats", stats);
}

function handleSetBonusOnePieceData(data: Record<string, any>) {
  setBonusOnePiece.value = JSON.parse(JSON.stringify(data));
  updateTotalStats();
}
function handleSetBonusOneData(data: Record<string, any>) {
  setBonusOne.value = JSON.parse(JSON.stringify(data));
  updateTotalStats();
}
function handleSetBonusTwoData(data: Record<string, any>) {
  setBonusTwo.value = JSON.parse(JSON.stringify(data));
  updateTotalStats();
}
function handleSetBonusPanelStats({
  slot,
  stats,
}: {
  slot: "onePiece" | "one" | "two";
  stats: Record<string, any>;
}) {
  const cloned = JSON.parse(JSON.stringify(stats));
  if (slot === "onePiece") setBonusOnePiece.value = cloned;
  else if (slot === "one") setBonusOne.value = cloned;
  else setBonusTwo.value = cloned;
  updateTotalStats();
}
function handleEchoStats({ index, stats }: { index: number; stats: Record<string, any> }) {
  echoData.value[index] = stats;
  updateTotalStats();
}
function handleUpdatedEchoCost({ index, cost }: { index: number; cost: number }) {
  echoCosts.value[index] = cost;
}
function handleMainEchoBuffStats({
  stats,
  key,
}: {
  stats: Record<string, unknown>;
  key: string;
}) {
  mainEchoBuffStats.value[key] = stats as Record<string, any>;
  updateTotalStats();
}
function handleMainEchoChange() {
  emit("updated-main-echo", mainEcho.value);
}
function handleMainEchoRank() {
  emit("updated-main-echo-rank", mainEchoRank.value);
}
async function handleEchoSetChosen({ set, index }: { set: string | null; index: number }) {
  echoSetsChosen.value[index] = set;
  await updateEchoSets();
}

async function updateEchoSets() {
  if (setOverride.value) return;
  const { setBonusOnePiece, setBonusOne, setBonusTwo } = getSetBonusEffects(echoSetsChosen.value);
  await characterStore.setCharacterData(props.character, {
    echoSetBonus: { setBonusOnePiece, setBonusOne, setBonusTwo },
  });
}

function handleMainEchoUpdated(echo: string | null) {
  mainEcho.value = echo;
}
function handleMainEchoRankUpdated(rank: number | string) {
  mainEchoRank.value = rank;
}
function handleOpenEchoesBrowser(echoIndex: number) {
  echoesBrowser.value?.triggerOpenModal?.(echoIndex);
}
function handleOpenEchoesImporter() {
  echoesImporter.value?.triggerOpenModal?.();
}
function handleOpenEchoesPreset(options?: EchoPresetsOpenOptions) {
  echoesPresets.value?.triggerOpenModal?.(options);
}
function handleOpenPresetsGuide() {
  if (isLiveResultBarEnabled.value) openGuide("echo-presets", "echoes");
  else echoesPresetsGuide.value?.triggerOpenModal?.();
}
function handleOpenRatingGuide() {
  if (isLiveResultBarEnabled.value) openGuide("echo-ratings", "echoes");
  else echoRatingGuide.value?.triggerOpenModal?.();
}
function handleOpenWeightsEditor() {
  echoRatingWeightsEditor.value?.triggerOpenModal?.({
    mode: "character",
    characterId: props.character,
  });
}
// Where the save dialog was opened from; reported with `echo-preset-saved`.
const saveSource = ref("header");

function handleOpenSaveEchoPreset(source = "header") {
  saveSource.value = source;
  // v3 keeps the preset link after echoes change, so only warn about a
  // duplicate when the echoes still match it exactly.
  const matchesPreset = isLiveResultBarEnabled.value
    ? echoPresetStatus.value.kind === "active"
    : Boolean(echoPresetId.value);
  if (matchesPreset) echoesSavePreset.value?.setPresetId?.(echoPresetId.value);
  echoesSavePreset.value?.triggerOpenModal?.();
}

/** Saves any echoes typed into a slot but not yet in the inventory, then returns the five slot ids. */
async function saveSlotEchoIds() {
  for (let i = 0; i < 5; i += 1) {
    await echoRefs.value[i]?.saveEchoItem?.();
  }
  return {
    echo1Id: currentCharacter.value?.echoes?.[0]?.echoId ?? null,
    echo2Id: currentCharacter.value?.echoes?.[1]?.echoId ?? null,
    echo3Id: currentCharacter.value?.echoes?.[2]?.echoId ?? null,
    echo4Id: currentCharacter.value?.echoes?.[3]?.echoId ?? null,
    echo5Id: currentCharacter.value?.echoes?.[4]?.echoId ?? null,
  };
}

async function handleOnSaveEchoPreset(data: { name: string | null; description?: string }) {
  const from = echoPresetStatus.value.kind;
  const id = randomString();
  const presetData = {
    presetId: id,
    name: data.name ?? "",
    // Optional; only written when provided so legacy presets keep their shape.
    ...(data.description ? { description: data.description } : {}),
    ...(await saveSlotEchoIds()),
  };
  await inventoryStore.saveEchoPreset(presetData);
  await characterStore.setCharacterData(props.character, { echoPresetId: id, echoPresetSource: null });
  await inventoryStore.setEquippedPresetData(props.character, id);
  trackEvent("echo-preset-saved", { source: saveSource.value, from });
}

/** Overwrites the applied preset with the current echoes (v3 "Update preset"). */
async function handleUpdateEchoPreset() {
  const status = echoPresetStatus.value;
  const preset = echoPresetData.value;
  if (status.kind !== "edited" || !preset) return;
  inventoryStore.saveEchoPreset({ ...preset, ...(await saveSlotEchoIds()) });
  await inventoryStore.setEquippedPresetData(props.character, preset.presetId);
  trackEvent("echo-preset-updated", { changedSlots: status.changedSlots });
}

/** Re-equips the applied preset's echoes (v3 "Revert to preset"). */
function handleRevertEchoPreset() {
  const preset = echoPresetData.value;
  if (!preset) return;
  inventoryStore.applyEchoPreset(props.character, preset);
  trackEvent("echo-preset-applied", { kind: "custom", source: "revert" });
}

async function handleEchoRemoved() {
  // v3 keeps the link while any echo is left, so the Presets button can
  // offer Update/Revert. Classic shows only a name badge, which would go
  // stale, so it drops the link on every change as before.
  if (isLiveResultBarEnabled.value && !isBuildEmpty.value) return;
  await inventoryStore.deleteEquippedPreset(props.character);
  await characterStore.setCharacterData(props.character, { echoPresetId: null, echoPresetSource: null });
}

async function handleChosenEchoInventory() {
  await handleEchoRemoved();
  await inventoryStore.removeCharacterFromAllEquipped(props.character);
  for (let i = 0; i < 5; i += 1) {
    const echoId = currentCharacter.value?.echoes?.[i]?.echoId ?? null;
    const equippedData: Record<string, number> = {};
    equippedData[props.character] = i;
    await inventoryStore.setEquippedData(echoId, equippedData);
  }
}

watch(
  mainEcho,
  () => {
    handleMainEchoChange();
    mainEchoBuffStats.value = {};
    updateTotalStats();
  },
  { immediate: true },
);
watch(mainEchoRank, () => handleMainEchoRank(), { immediate: true });
watch(setOverride, (newValue) => {
  if (newValue === false) {
    updateEchoSets();
  }
});

// Echo editing is inline-in-tile now (see docs/adr/0030-echoes-tab-v3-redesign.md
// decision #3), but a tile's "Browse" action still needs a way to reach this
// component's own CalculatorEchoesBrowser instance from outside — kept for
// symmetry with how that instance is normally driven internally.
defineExpose({ openEchoesBrowserForIndex: handleOpenEchoesBrowser });
</script>

<style scoped>
/*
 * Bounded-width column for the Labs-flagged layout — see
 * docs/adr/0014-echo-editor-redesign.md decision #10 and
 * docs/adr/0030-echoes-tab-v3-redesign.md. Bounded rather than a plain
 * flex:1 — letting the strip stretch unconstrained was the root cause of
 * a UX complaint (huge gaps between each substat's label and value on
 * wide screens). Half the row (flex-basis 50%) up to 600px, whichever is
 * smaller — no flex-grow, so it never eats the space .echoes-sidebar wants
 * below. Echo Set Bonuses and Main Echo Buff live in this same column now
 * too (they used to span the full tab width below it, which read as
 * inconsistent once the strip itself had a bounded width) — the class is
 * reused as-is for both the sticky score bar above and the
 * tiles/set-bonuses/main-echo block below, so they align.
 */
.echoes-column {
  flex: 0 1 50%;
  max-width: 600px;
  min-width: 0;
}

/*
 * Desktop/non-mobile row: tiles column + always-expanded Insights sidebar,
 * side by side — the original design. .echoes-mobile-score (the pinned top
 * bar) is hidden at this width; see the @media block below for the swap.
 */
.echoes-layout {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
}

/*
 * Fills whatever room .echoes-column's cap leaves in the row (flex-grow:1,
 * no fixed basis) rather than a fixed width — the Priority/Other rolled
 * substats lists render side by side here at wide-enough viewports (see
 * CalculatorEchoInsightsPanel.vue's --split modifier), which was the fix
 * for that content pushing the panel's bottom past the fold at a narrower
 * width. Capped at 900px — beyond that the row just leaves empty space on
 * the right (align-items/justify-content default to flex-start, and
 * .echoes-column doesn't grow to fill it either) rather than stretching the
 * panel indefinitely on very wide screens.
 */
.echoes-sidebar {
  /* A 0 basis, not auto: sized from its content, the panel's substat value
     table (ADR 0057) would squeeze the tiles column below its 50%. */
  flex: 1 1 0;
  max-width: 900px;
  min-width: 0;
  position: sticky;
  top: 0;
}

.echoes-mobile-score {
  display: none;
}

/*
 * Tile spacing is a flex gap here, not each tile's own margin-bottom via
 * the shared .echo-selector class (as the legacy list below still uses) —
 * CalculatorEchoTile.vue is a multi-root ("fragment") component now that
 * it mounts EchoPickerDialog as a sibling, and Vue only forwards a
 * parent's *scoped* CSS onto a child's scope via that child's single root
 * element. A fragment has no single root to attach it to, so
 * .echo-selector's scoped margin-bottom silently never reaches it
 * regardless of the class name itself still being passed through. Gap on
 * the container sidesteps the whole problem. Scoped to ".echoes-column
 * .echo__list" (not a bare ".echo__list" rule) so the legacy list below —
 * a sibling, not nested in .echoes-column, and built from single-root
 * CalculatorEcho.vue instances that don't have this problem — keeps using
 * its own margin-bottom spacing unchanged, instead of getting both.
 */
.echoes-column .echo__list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/*
 * Pinned at the top of the tab's own scroll region — top:0 (not an 80px
 * nav-offset) because this lives inside .calculations__screens, already
 * below the nav in normal flow — same convention as the existing sticky
 * blocks in SettingsImport.vue / SettingsLab.vue / SettingsExport.vue /
 * SettingsDelete.vue. This is inline content within the tab (not a third
 * overlay dock like the edit panel / Full Breakdown at the Calculator.vue
 * level), so it scrolls together with .calculations__screens instead of
 * needing its own scroll region. z-index 20, not 10 — a scrolled-under
 * tile's own absolutely-positioned "incomplete echo" badge (Tailwind
 * `z-10`) sits at 10 too, and painted through this bar at equal z-index
 * since it comes later in DOM order (a real, visible bug caught by
 * scrolling this in a real browser, not just eyeballing the unscrolled
 * state).
 */
.echoes-column__sticky-score {
  position: sticky;
  top: 0;
  z-index: 20;
}

@media (max-width: 768px) {
  .echoes-column {
    /*
     * Resets the desktop flex-basis:50%/max-width:600px pair — .echoes-layout
     * switches to flex-direction:column below, at which point flex-basis
     * controls the (vertical) main axis instead of the horizontal one, so
     * a bare width override alone isn't enough to get full-width stacking.
     */
    flex: 1 1 auto;
    max-width: 100%;
    width: 100%;
  }

  .echoes-layout {
    flex-direction: column;
  }

  .echoes-sidebar {
    display: none;
  }

  .echoes-mobile-score {
    display: block;
  }
}

.echo-selector {
  margin-bottom: 20px;
}

.sub-stat-selector {
  display: flex;
  margin-top: 5px;
}

.sub-stat-selector select,
.sub-stat-selector input {
  margin-right: 10px;
}

.set-bonus-selector {
  margin-bottom: 20px;
}

.set-bonus-selector select {
  margin-right: 10px;
}
.echo-selector {
  margin-bottom: 20px;
}

.cost-selector,
.rank-selector {
  margin: 0 1rem 1rem 0;
}
.echo-setup {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}
.rank-options {
  display: flex;
}
.cost-options button,
.rank-options .rank-circle {
  margin-right: 10px;
  padding: 5px 10px;
  border: 1px solid #ccc;
  cursor: pointer;
}

.rank-options .rank-circle {
  width: 24px;
  height: 24px;
  border-radius: 100%;
  display: inline-block;
  padding: 0;
  border: none;
}

.cost-options button {
  background-color: transparent;
  border-radius: 6px;
}
.cost-options button.selected {
  font-weight: bold;
  border-color: yellow !important;
}

.sub-stat-selector {
  display: flex;
  margin-top: 5px;
}

.sub-stat-selector select,
.sub-stat-selector input {
  margin-right: 10px;
}

.set-bonus-selector {
  margin-bottom: 20px;
}

.set-bonus-selector select {
  margin-right: 10px;
}
.rank-circle.selected {
  transform: scale(1.3);
  box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
}
.sub-stat__input {
  max-width: 3rem;
  width: 3rem;
}
.main-echo__image {
  width: 100px;
  height: 100px;
  background-repeat: no-repeat;
  display: block;
  background-size: contain;
  border-radius: 100%;
  border: 1px solid white;
}
.main-echo__selection {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 1rem;
}
.main-echo__enabled {
  margin-top: 1rem;
}
.main-echo-level {
  padding-top: 0.5rem;
  label {
    display: block;
  }
}
.main-echo {
  background-color: #161616;
  padding: 0.5rem 0.75rem;
  margin-top: 2rem;
  border-radius: 6px;
  cursor: pointer;

  span:first-of-type {
    font-weight: bold;
  }
}
.substats__label {
  position: relative;
  left: -10px;
  top: 4px;
  z-index: 0;
  font-size: 24px;
}
html[data-theme-style="light"] {
  .main-echo {
    background-color: #f8f8f8;
  }
  .echo__item__actions {
    svg {
      filter: invert(100%);
    }
  }
}

.main-echo__name {
  font-size: 36px;
  font-weight: 700;
  position: absolute;
  top: -2.6rem;
  left: 0.5rem;
  z-index: 0;
}

.rank__label {
  font-size: 24px;
  font-weight: 700;
  position: absolute;
  top: -1.6rem;
  left: 0.5rem;
  z-index: 0;
}
.substat__label {
  font-size: 16px;
  position: absolute;
  left: 3rem;
  top: -0.9rem;
  z-index: 0;
}
.echo__selection__rank__input {
  position: relative;
  z-index: 10;
}
</style>
