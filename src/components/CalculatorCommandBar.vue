<template>
  <div
    class="command-bar sticky top-[var(--nav-h)] z-30 flex items-center gap-3 md:flex-wrap md:gap-6 bg-base-200 border-b border-base-300 px-3 md:px-4 py-2"
    :class="{ 'command-bar--compact': isCompact }"
    data-test-live-result-bar>
    <!-- Identity + config (inputs): who this is and how it's set up. Phones
    keep one row (avatar, name, mode); the rest moves to CalculatorCommandSheet. -->
    <div class="flex items-center gap-2 min-w-0 md:shrink-0">
      <AppHoverZoomAvatar
        class="live-result-bar__avatar size-11 md:size-14 border-2"
        :class="{
          'border-amber-300': characterRarity === 5,
          'border-violet-600': characterRarity === 4,
          'border-base-300': characterRarity !== 5 && characterRarity !== 4,
        }"
        :image="`https://ryanbenson.github.io/wuthering-waves-assets/images/${character}.png`"
        :title="t('character.chooseDifferent')"
        :data-test-workspace-avatar="character"
        @click="emit('open-character-browser')" />

      <div class="leading-tight min-w-0">
        <!-- Phones: the name and mode open the character half of the sheet
        (level, build, mode); the mode stays visible because it decides what
        the number means. -->
        <button
          ref="characterSheetTriggerRef"
          type="button"
          class="md:hidden flex flex-col items-start min-w-0 max-w-full text-left"
          :aria-expanded="sheetSection === 'character'"
          aria-haspopup="dialog"
          :aria-label="t('calculator.characterSettings')"
          data-test-live-result-bar-character-open
          @click="openSheet('character')">
          <!-- Compact, the mode line (and its own ▾) carries the button when there is one. -->
          <span
            class="flex items-center gap-1 min-w-0 max-w-full"
            :class="{ 'command-bar__compact-hide': characterStances.length > 1 && activeStance }">
            <span class="font-bold text-sm truncate">{{ characterName }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="size-3 shrink-0 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </span>
          <span
            v-if="characterStances.length > 1 && activeStance"
            class="flex items-center gap-1 text-[11px] opacity-70 mt-0.5 min-w-0 max-w-full"
            data-test-live-result-bar-mode>
            <img
              v-if="activeStanceOption?.image"
              :src="activeStanceOption.image"
              alt=""
              class="command-bar__stance-icon size-3.5 shrink-0"
              :style="activeStanceOption.imageStyle"
              loading="lazy" />
            <span class="truncate">{{ activeStance }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="command-bar__compact-only size-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>
        <div class="hidden md:flex items-center gap-1.5 min-w-0">
          <span class="font-bold text-sm truncate" data-test-live-result-bar-name>{{ characterName }}</span>
          <span v-if="characterRarity" class="hidden md:inline text-[10px] text-amber-400 font-semibold shrink-0"
            >{{ characterRarity }}&#9733;</span
          >
          <button
            type="button"
            class="command-bar__favorite hidden md:inline-flex btn btn-circle btn-ghost btn-xs shrink-0"
            :class="{ 'text-pink-400': isFavorite }"
            :aria-label="isFavorite ? t('character.removeFavorite') : t('character.addFavorite')"
            :data-test-workspace-favorite="character"
            @click.stop="characterStore.toggleFavoriteCharacter(character)">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-3.5" aria-hidden="true">
              <path
                v-if="isFavorite"
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="currentColor" />
              <path
                v-else
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="none"
                stroke="currentColor"
                stroke-width="2" />
            </svg>
          </button>
          <span v-if="element || weaponType" class="hidden md:inline text-[10px] opacity-60 whitespace-nowrap">
            <template v-if="element">{{ elementText(element) }}</template
            ><template v-if="element && weaponType"> &middot; </template
            ><template v-if="weaponType">{{ weaponTypeText(weaponType) }}</template>
          </span>
        </div>
        <div class="hidden md:flex items-center gap-1.5 flex-wrap text-[11px] opacity-70 mt-0.5 font-mono">
          <WorkspaceLevelStepper
            :character="character"
            @character-level-updated="emit('character-level-updated', $event)" />
          <span class="opacity-40 font-sans">&middot;</span>
          <CalculatorBuildSelect
            :character="character"
            variant="ghost"
            size="xs"
            root-class="w-auto" />
          <button
            type="button"
            class="btn btn-circle btn-ghost btn-xs"
            :title="t('calculator.manageBuildsShort')"
            :aria-label="t('calculator.manageBuildsShort')"
            data-test-workspace-manage-builds-open
            @click="emit('manage-builds')">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              class="size-3"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </button>
          <template v-if="characterStances.length > 1">
            <span class="opacity-40 font-sans">&middot;</span>
            <!-- Just the active mode + a dropdown for the other one(s), same
            "Default build ▾" pattern as CalculatorBuildSelect above, instead
            of CalculatorCharacterStance's full button-per-stance toggle
            (kept as-is for the legacy screen, which has the width for it). -->
            <AppRichSelect
              class="w-fit command-bar__stance-select"
              :model-value="activeStance"
              :options="stanceOptions"
              variant="ghost"
              size="xs"
              :aria-label="t('character.chooseMode')"
              data-test-live-result-bar-stance-select
              @update:model-value="onStanceSelected" />
          </template>
        </div>
      </div>
    </div>

    <!-- Stats + damage monitor (outputs): the result of that configuration.
    On mobile, expanded stats take their own full-width row above the second
    row (settings/hero/toggle) — a shared row would otherwise squeeze the
    chips down to almost nothing and force them into a single narrow,
    left-aligned column instead of wrapping normally. At lg+ both rows
    collapse back into the original single bottom-aligned row. -->
    <div class="flex flex-col items-end gap-2 lg:flex-row lg:items-end lg:gap-4 ml-auto shrink-0">
      <div
        v-if="statChips.length"
        :class="[isMobileStatsExpanded ? 'hidden md:flex' : 'hidden', 'lg:flex w-full lg:w-auto items-end justify-center lg:justify-start gap-x-4 gap-y-2 flex-wrap']"
        data-test-live-result-bar-stats>
        <button
          v-for="chip in statChips"
          :key="chip.key"
          type="button"
          class="flex flex-col items-stretch leading-tight text-left"
          v-tooltip="chip.tooltip"
          :data-test-live-result-bar-stat="chip.key"
          @click="emit('stat-selected', chip.label)">
          <span class="text-[10px] uppercase tracking-wide opacity-60">{{ statDisplayName(chip.label) }}</span>
          <span class="font-mono font-bold text-sm tabular-nums">{{ chip.display }}</span>
          <span
            v-if="chip.share"
            class="flex h-[3px] mt-0.5 rounded-sm overflow-hidden bg-base-content/10"
            aria-hidden="true"
            data-test-live-result-bar-stat-split>
            <span class="bg-base-content/40" :style="{ width: `${chip.share.build * 100}%` }"></span>
            <span class="bg-accent" :style="{ width: `${chip.share.buffs * 100}%` }"></span>
          </span>
        </button>
      </div>

      <div class="flex items-end gap-2 md:gap-4">
        <button
          v-if="statChips.length"
          type="button"
          class="btn btn-xs btn-ghost gap-1 rounded-full hidden md:inline-flex lg:hidden self-center"
          :aria-expanded="isMobileStatsExpanded"
          :aria-label="t('calculator.showStatBreakdown')"
          data-test-live-result-bar-mobile-stats-toggle
          @click="isMobileStatsExpanded = !isMobileStatsExpanded">
          <span class="text-[10px] uppercase tracking-wide opacity-70">{{ t("calculator.stats") }}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-3.5 transition-transform"
            :class="{ 'rotate-180': isMobileStatsExpanded }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <button
          v-if="character"
          ref="settingsTriggerRef"
          type="button"
          class="btn btn-sm btn-circle btn-ghost self-center hidden md:inline-flex"
          :class="{ 'btn-active': isSettingsOpen }"
          :aria-label="t('calculator.changeTarget')"
          :aria-expanded="isSettingsOpen"
          v-tooltip="t('calculator.targetAndDamageType')"
          data-test-live-result-bar-settings-trigger
          @click="toggleSettings(settingsTriggerRef)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-4"
            fill="currentColor"
            viewBox="0 0 640 640">
            <path
              d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z" />
          </svg>
        </button>
        <!-- Teleported + fixed-positioned (computed from the trigger's own
        bounding rect) instead of daisyUI's normal absolute dropdown-content:
        with dropdown-end's right-edge-to-trigger anchoring, a 288px-wide
        panel opening from a gear button that isn't near the bar's own right
        edge (e.g. once the hero value + expand chevron sit further right,
        after the mobile stats-row split above) can compute a left edge past
        the left side of the viewport — i.e. it opens off-screen instead of
        just being clipped. Same fix as AppOverflowMenu.vue, for the same
        reason. -->
        <Teleport to="body">
          <div
            v-if="isSettingsOpen"
            ref="settingsMenuRef"
            class="menu z-30 w-72 max-w-[calc(100vw-2rem)] rounded-box bg-base-100 p-3 shadow-lg fixed"
            :style="settingsMenuStyle"
            data-test-live-result-bar-settings>
            <label
              class="mb-1 block text-[10px] font-semibold uppercase tracking-wide opacity-60"
              >{{ t("calculator.target") }}</label
            >
            <CalculatorOptimizerTarget
              :key="character"
              class="w-full"
              :character="character"
              :current-optimization-target="target"
              @optimizer:target-updated="onTargetUpdated"></CalculatorOptimizerTarget>

            <label
              class="mb-1 mt-3 block text-[10px] font-semibold uppercase tracking-wide opacity-60"
              >{{ t("calculator.damageType") }}</label
            >
            <CalculatorOptimizerDamageType
              name="live-result-bar-damage-type"
              :character="character"
              :current-damage-type="damageType"
              @optimizer:damage-type-updated="
                onDamageTypeUpdated
              "></CalculatorOptimizerDamageType>
          </div>
        </Teleport>

        <div class="flex flex-col items-end leading-tight" data-test-live-result-bar-hero>
          <!-- Some action names run 60-75 characters, so they wrap to two
          lines (the end tells similar ones apart) rather than pushing the bar. -->
          <span
            class="hidden md:block max-w-60 text-right text-[10px] uppercase tracking-wide opacity-60"
            :title="heroLabel"
            data-test-live-result-bar-label>
            <span class="line-clamp-2 break-words">{{ heroLabel }}</span>
          </span>
          <!-- Phones have no gear, so the label itself opens the same popover. -->
          <button
            v-if="character"
            ref="phoneTargetTriggerRef"
            type="button"
            class="command-bar__compact-hide md:hidden flex items-center gap-0.5 max-w-36 text-[10px] uppercase tracking-wide opacity-60"
            :aria-label="t('calculator.changeTarget')"
            :aria-expanded="isSettingsOpen"
            data-test-live-result-bar-target-trigger
            @click="toggleSettings(phoneTargetTriggerRef)">
            <span class="truncate">{{ heroLabel }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="size-2.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div class="flex items-center gap-2">
            <Transition name="live-result-bar-delta">
              <span
                v-if="deltaShown"
                class="badge badge-sm font-mono tabular-nums"
                :class="deltaToneBadgeClass(deltaSigned!.tone)"
                data-test-live-result-bar-delta>
                {{ deltaLabel }}
              </span>
            </Transition>
            <span class="command-bar__hero-value font-mono font-bold text-lg md:text-xl leading-tight tabular-nums text-secondary">{{
              heroDisplay
            }}</span>
          </div>
        </div>

        <button
          type="button"
          class="btn btn-sm btn-circle self-center hidden md:inline-flex"
          :class="{ 'btn-primary': isDetailOpen }"
          :aria-expanded="isDetailOpen"
          :aria-label="t('calculator.showFullBreakdown')"
          data-test-live-result-bar-toggle
          @click="emit('toggle-detail')">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-4 transition-transform"
            :class="{ 'rotate-180': isDetailOpen }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <button
          ref="damageSheetTriggerRef"
          type="button"
          class="command-bar__sheet-open btn btn-sm btn-circle self-center md:hidden"
          :aria-expanded="sheetSection === 'damage'"
          aria-haspopup="dialog"
          :aria-label="t('calculator.damageSettings')"
          data-test-live-result-bar-sheet-open
          @click="openSheet('damage')">
          <!-- Points down like the desktop toggle and the name's ▾, and flips while open. -->
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="size-4 transition-transform"
            :class="{ 'rotate-180': sheetSection === 'damage' }"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>
    </div>

    <CalculatorCommandSheet
      :section="sheetSection"
      :character="character"
      :character-name="characterName"
      :target="target"
      :damage-type="damageType"
      :stance-options="characterStances.length > 1 ? stanceOptions : []"
      :active-stance="activeStance"
      :stat-chips="statChips"
      @close="closeSheet"
      @update:target="onTargetUpdated"
      @update:damage-type="onDamageTypeUpdated"
      @select-stance="onStanceSelected"
      @stat-selected="onSheetStatSelected"
      @open-detail="onSheetOpenDetail"
      @manage-builds="onSheetManageBuilds"
      @character-level-updated="emit('character-level-updated', $event)" />
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { kitAttack } from "../i18n/kitText";
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { storeToRefs } from "pinia";
import CalculatorOptimizerTarget from "./CalculatorOptimizerTarget.vue";
import CalculatorOptimizerDamageType from "./CalculatorOptimizerDamageType.vue";
import CalculatorBuildSelect from "./CalculatorBuildSelect.vue";
import CalculatorCommandSheet, { type CommandSheetSection } from "./CalculatorCommandSheet.vue";
import AppHoverZoomAvatar from "./AppHoverZoomAvatar.vue";
import AppRichSelect, {
  type AppRichSelectOption,
  type AppRichSelectValue,
} from "./AppRichSelect.vue";
import WorkspaceLevelStepper from "./characterWorkspace/WorkspaceLevelStepper.vue";
import { formatInt, formatNumber, formatPercent, SCREEN_STAT_FORMAT } from "../i18n/formatNumber";
import { elementText, statDisplayName, weaponTypeText } from "../i18n/ui/labels";
import { statShare, type StatShare } from "../calculator/statSplit";
import {
  LIVE_RESULT_BAR_STAT_META,
  resolveLiveResultBarTarget,
  attackIdForTarget,
  type LiveResultBarDamageType,
} from "../calculator/liveResultBar";
import { resolveActiveStance } from "../calculator/stances";
import { getStanceIconConfig } from "../calculator/stanceIcons";
import { useAnimatedNumber } from "../composables/useAnimatedNumber";
import { useScrollCollapse } from "../composables/useScrollCollapse";
import { useCharacterStore } from "../stores/character";
import { deltaToneBadgeClass, signedInt } from "../utils/signedDelta";

const { t } = useUiText();

defineOptions({ name: "CalculatorCommandBar" });

const props = withDefaults(defineProps<{
  character: string;
  characterRarity?: number | string | null;
  characterName?: string | null;
  characterLevel: string;
  element?: string;
  weaponType?: string;
  target: string | null;
  damageType: LiveResultBarDamageType;
  statKeys: string[];
  stats: Record<string, number>;
  /** Build-only values under the same keys as `stats`, for the
   *  build-vs-live bar under each chip (ADR 0051); null hides the bars. */
  buildStats?: Record<string, number> | null;
  allDamages: Record<string, any> | null | undefined;
  isDetailOpen: boolean;
  isLoading?: boolean;
  /** False while the numbers may come from a partly loaded build (#836). */
  areResultsReady?: boolean;
  characterStances?: string[];
}>(), { areResultsReady: true });

const emit = defineEmits<{
  "update:target": [target: string | null];
  "update:damage-type": [damageType: LiveResultBarDamageType];
  "stat-selected": [stat: string];
  "toggle-detail": [];
  "updated-character-stance": [stance: string];
  "open-character-browser": [];
  "manage-builds": [];
  "character-level-updated": [level: string];
}>();

const characterStances = computed(() => props.characterStances ?? []);

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const isFavorite = computed(() => characterStore.isFavoriteCharacter(props.character));

const activeStance = computed(() =>
  resolveActiveStance(
    characterStances.value,
    characters.value[props.character]?.activeStance,
    characters.value[props.character]?.buffs,
  ),
);
const stanceOptions = computed((): AppRichSelectOption[] =>
  characterStances.value.map((stance) => {
    const iconConfig = getStanceIconConfig(stance);
    return {
      value: stance,
      label: stance,
      image: iconConfig?.imageUrl,
      // Some stances (Phoebe's Absolution/Confession) share the same base
      // icon and rely entirely on this filter to read as distinct modes.
      imageStyle: iconConfig?.cssFilter ? { filter: iconConfig.cssFilter } : undefined,
    };
  }),
);

const activeStanceOption = computed(() =>
  stanceOptions.value.find((option) => option.value === activeStance.value),
);

async function onStanceSelected(value: AppRichSelectValue) {
  if (typeof value !== "string" || !value || value === activeStance.value) {
    return;
  }
  await characterStore.setCharacterData(props.character, { activeStance: value });
  emit("updated-character-stance", value);
}

const isMobileStatsExpanded = ref(false);

// Phones: which half of CalculatorCommandSheet is open, if any. The name
// opens the character half, the arrow by the number the damage half.
const sheetSection = ref<CommandSheetSection | null>(null);
const characterSheetTriggerRef = ref<HTMLButtonElement | null>(null);
const damageSheetTriggerRef = ref<HTMLButtonElement | null>(null);

function openSheet(section: CommandSheetSection) {
  sheetSection.value = section;
}

function closeSheet() {
  const trigger =
    sheetSection.value === "character" ? characterSheetTriggerRef.value : damageSheetTriggerRef.value;
  sheetSection.value = null;
  trigger?.focus();
}

// Stats and the breakdown open over the page, so the sheet gets out of the way.
function onSheetStatSelected(stat: string) {
  sheetSection.value = null;
  emit("stat-selected", stat);
}

function onSheetOpenDetail() {
  sheetSection.value = null;
  if (!props.isDetailOpen) emit("toggle-detail");
}

function onSheetManageBuilds() {
  sheetSection.value = null;
  emit("manage-builds");
}

const characterRarity = computed(() =>
  props.characterRarity === undefined || props.characterRarity === null
    ? null
    : Number(props.characterRarity),
);
const characterName = computed(() => props.characterName ?? props.character);

function formatStatValue(key: string, value: number): string {
  const meta = LIVE_RESULT_BAR_STAT_META[key];
  if (meta?.format === "percent") return formatPercent(value * 100);
  return formatInt(value ?? 0);
}

const statChips = computed(() =>
  props.statKeys
    .filter((key) => LIVE_RESULT_BAR_STAT_META[key])
    .map((key) => ({
      key,
      label: LIVE_RESULT_BAR_STAT_META[key].label,
      display: props.areResultsReady ? formatStatValue(key, props.stats[key] ?? 0) : "–",
      ...chipSplit(key),
    })),
);

function chipSplit(key: string): { share: StatShare | null; tooltip: string } {
  const share = props.buildStats && props.areResultsReady
    ? statShare(key, props.buildStats[key] ?? 0, props.stats[key] ?? 0, SCREEN_STAT_FORMAT)
    : null;
  return {
    share,
    tooltip: share?.hasBuffs
      ? t("calculator.chipTooltipSplit", { build: share.buildText, buffs: share.buffsText })
      : t("calculator.chipTooltip"),
  };
}

const resolved = computed(() =>
  resolveLiveResultBarTarget(
    props.target,
    props.allDamages,
    props.stats,
    props.damageType,
  ),
);

// An attack target's name in the chosen language (#783); a stat target's is app text; a rotation's is the user's.
const heroLabel = computed(() => {
  const label = resolved.value?.label;
  if (!label) return t("calculator.noTarget");
  const attackId = attackIdForTarget(props.target);
  if (attackId) return kitAttack(props.character, attackId.slice(attackId.indexOf("|") + 1), label);
  return props.target?.startsWith("Stat:") ? statDisplayName(label) : label;
});
// Reads as "unresolved" (no delta flash on the value that eventually
// lands) while a character switch is still settling, rather than flashing
// a spurious delta between two transient in-flight computations.
// What heroValueSource currently measures — target + damage-type mode
// together fully determine that. Calculator.vue can silently reselect
// `target` (e.g. the previously-pinned attack/rotation transiently fails to
// resolve mid-recompute and falls back to a different one), and the user can
// toggle damage type directly; either swaps the underlying quantity without
// it being a real "the build got better/worse" event. Passed to
// useAnimatedNumber so it snaps to the new number instead of flashing a
// delta between two unrelated quantities.
// While a weapon loads, the last final number is held (shown as "–"), so the
// change it makes is still measured against that and not a partial one.
type HeroSource = { value: number | null; identity: string };
const heroSource = computed<HeroSource>((previous) => {
  const identity = `${props.target ?? ""}::${props.damageType}`;
  if (props.isLoading) return { value: null, identity };
  if (!props.areResultsReady) return previous ?? { value: null, identity };
  return { value: resolved.value?.value ?? null, identity };
});
const heroValueSource = computed(() => heroSource.value.value);
const heroValueIdentity = computed(() => heroSource.value.identity);
const { displayValue, delta } = useAnimatedNumber(heroValueSource, heroValueIdentity);
const heroDisplay = computed(() =>
  displayValue.value === null || !props.areResultsReady ? "–" : formatInt(displayValue.value),
);
// Sign, color and visibility all come from the rounded change, so a change
// under 1 doesn't flash a green "+0" or red "−0" (#703).
const deltaSigned = computed(() =>
  delta.value === null ? null : signedInt(delta.value, { minus: "−", format: formatNumber }),
);
const deltaShown = computed(() => deltaSigned.value !== null && deltaSigned.value.tone !== "neutral");
const deltaLabel = computed(() => deltaSigned.value?.text ?? "");

const settingsTriggerRef = ref<HTMLButtonElement | null>(null);
const phoneTargetTriggerRef = ref<HTMLButtonElement | null>(null);
// Whichever of the two triggers opened the popover; it's positioned off this one.
const settingsAnchor = ref<HTMLButtonElement | null>(null);
const settingsMenuRef = ref<HTMLElement | null>(null);
const isSettingsOpen = ref(false);

// Phones: while the page scrolls down (when the v3 bottom bar tucks away),
// the bar shrinks to the avatar, mode, number and arrow. Not while one of its
// menus is open. The CSS only applies below md.
const { isCollapsed } = useScrollCollapse();
const isCompact = computed(
  () => isCollapsed.value && !isSettingsOpen.value && sheetSection.value === null,
);
const settingsMenuStyle = reactive({ top: "0px", left: "0px" });

const SETTINGS_MENU_GAP_PX = 4;
const SETTINGS_MENU_WIDTH_FALLBACK_PX = 288; // w-72, before the menu itself has been measured

function updateSettingsMenuPosition() {
  const trigger = settingsAnchor.value;
  if (!trigger) return;
  const triggerRect = trigger.getBoundingClientRect();
  const menu = settingsMenuRef.value;
  const menuHeight = menu?.offsetHeight ?? 0;
  const menuWidth = menu?.offsetWidth || SETTINGS_MENU_WIDTH_FALLBACK_PX;

  const spaceBelow = window.innerHeight - triggerRect.bottom - SETTINGS_MENU_GAP_PX;
  const spaceAbove = triggerRect.top - SETTINGS_MENU_GAP_PX;
  const opensUpward = menuHeight > 0 && spaceBelow < menuHeight && spaceAbove > spaceBelow;
  const top = opensUpward
    ? triggerRect.top - menuHeight - SETTINGS_MENU_GAP_PX
    : triggerRect.bottom + SETTINGS_MENU_GAP_PX;

  // Anchored like dropdown-end (right edge lines up with the trigger's),
  // then clamped back onto the viewport — the gear isn't always near the
  // bar's own right edge, so a naive right-anchor can compute a left edge
  // past the left side of the screen entirely.
  const preferredLeft = triggerRect.right - menuWidth;
  const left = Math.min(
    Math.max(SETTINGS_MENU_GAP_PX, preferredLeft),
    window.innerWidth - menuWidth - SETTINGS_MENU_GAP_PX,
  );

  settingsMenuStyle.top = `${Math.max(SETTINGS_MENU_GAP_PX, top)}px`;
  settingsMenuStyle.left = `${left}px`;
}

async function toggleSettings(trigger: HTMLButtonElement | null) {
  if (isSettingsOpen.value) {
    isSettingsOpen.value = false;
    return;
  }
  settingsAnchor.value = trigger;
  isSettingsOpen.value = true;
  await nextTick();
  updateSettingsMenuPosition();
}

function onSettingsViewportChange() {
  if (!isSettingsOpen.value) return;
  updateSettingsMenuPosition();
}

// No built-in "close on outside click" behavior once this is a plain
// teleported div (unlike AppRichSelect's own dropdown, which already does
// this via the same pointerdown pattern below) — without this, closing the
// target/damage-type popover requires clicking the gear again instead of
// just clicking away.
function onDocumentPointerDown(event: PointerEvent) {
  if (!isSettingsOpen.value) return;
  const target = event.target as Node | null;
  if (
    target &&
    (settingsAnchor.value?.contains(target) ||
      settingsMenuRef.value?.contains(target))
  ) {
    return;
  }
  isSettingsOpen.value = false;
}
onMounted(() => {
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  window.addEventListener("resize", onSettingsViewportChange);
  window.addEventListener("scroll", onSettingsViewportChange, true);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
  window.removeEventListener("resize", onSettingsViewportChange);
  window.removeEventListener("scroll", onSettingsViewportChange, true);
});

function onTargetUpdated(next: string | null) {
  emit("update:target", next);
}

function onDamageTypeUpdated(next: string) {
  if (next === "Normal" || next === "Average" || next === "Crit") {
    emit("update:damage-type", next);
  }
}
</script>

<style scoped lang="scss">
.command-bar__compact-only {
  display: none;
}
@media (max-width: 767px) {
  .command-bar {
    transition:
      padding 0.18s ease,
      min-height 0.18s ease;
  }
  .live-result-bar__avatar,
  .command-bar__sheet-open {
    transition:
      width 0.18s ease,
      height 0.18s ease,
      min-height 0.18s ease;
  }
  .command-bar--compact {
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
    .live-result-bar__avatar {
      width: 2rem;
      height: 2rem;
    }
    .command-bar__compact-hide {
      display: none;
    }
    .command-bar__compact-only {
      display: block;
    }
    .command-bar__hero-value {
      font-size: 1rem;
    }
    .command-bar__sheet-open {
      width: 1.75rem;
      height: 1.75rem;
      min-height: 1.75rem;
    }
  }
}
@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
  .command-bar,
  .live-result-bar__avatar,
  .command-bar__sheet-open {
    transition: none;
  }
}

.live-result-bar-delta-enter-active,
.live-result-bar-delta-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}
.live-result-bar-delta-enter-from,
.live-result-bar-delta-leave-to {
  opacity: 0;
  transform: translateY(-3px);
}

/* Stance icons without their own tint (e.g. Fusion Burst/Tune Rupture/Tune
Strain — see stanceIcons.ts) are plain white glyphs, same as
CalculatorCharacterStance.vue's own light-theme handling for them. An inline
imageStyle filter (Phoebe's Absolution/Confession) always wins over this —
inline style overrides an external rule on the same property outright — so
this only ever affects the untinted ones. */
html[data-theme-style="light"] .command-bar__stance-select {
  :deep(.app-rich-select__thumb) {
    filter: invert(1);
  }
}
html[data-theme-style="light"] .command-bar__stance-icon:not([style*="filter"]) {
  filter: invert(1);
}
</style>
