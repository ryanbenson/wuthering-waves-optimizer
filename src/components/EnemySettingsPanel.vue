<template>
  <div class="flex flex-col gap-3">
    <!-- Native tick marks for every Enemy Resistance slider in this panel. -->
    <datalist :id="resistTicksId">
      <option v-for="t in RESIST_TICKS" :key="t" :value="t"></option>
    </datalist>
    <div
      class="enemy__header flex flex-wrap items-center justify-between gap-4 rounded-lg bg-base-200 p-1 pl-3">
      <h3 class="text-sm font-semibold">{{ t("enemy.title") }}</h3>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-sm"
          data-test-enemy-workspace-reset
          @click="handleReset">
          {{ t("customBuffs.resetAll") }}
        </button>
      </div>
    </div>

    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3" data-test-enemy-workspace-identity>
      <div class="flex flex-wrap gap-4">
        <div class="flex gap-3 flex-1 min-w-[14rem]">
          <button
            type="button"
            class="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-base-300 border border-base-300"
            data-test-enemy-workspace-portrait
            @click="openEnemyBrowser">
            <img
              :src="portraitUrl"
              :alt="selectedEnemyName ?? t('enemy.none')"
              class="w-full h-full object-cover" />
          </button>
          <div class="min-w-0 flex flex-col justify-center gap-1.5">
            <div class="flex items-center gap-2 flex-wrap">
              <h4
                class="font-bold text-lg leading-tight truncate"
                data-test-enemy-workspace-name>
                {{ selectedEnemyName ?? t("enemy.none") }}
              </h4>
              <span class="badge badge-sm" :class="enemyTypeBadgeClass" data-test-enemy-workspace-type-badge>
                {{ echoClassText(enemyType) }}
              </span>
            </div>
            <EnemyVulnerabilityNote :vulnerability="selectedEnemyEntry?.vulnerability" />
            <div class="flex gap-2 flex-wrap">
              <button
                type="button"
                class="btn btn-xs"
                data-test-enemy-workspace-browse-open
                @click="openEnemyBrowser">
                {{ t("teamRotations.enemy.browse") }}
              </button>
              <button
                v-if="enemyBrowserKey"
                type="button"
                class="btn btn-xs btn-ghost"
                data-test-enemy-workspace-clear
                @click="clearEnemyPreset">
                {{ t("enemy.clearPreset") }}
              </button>
            </div>
          </div>
        </div>

        <div v-if="recentEnemyKeys.length" class="flex flex-col gap-1.5" data-test-enemy-workspace-recents>
          <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">{{ t("enemy.recent") }}</div>
          <div class="flex gap-1.5">
            <button
              v-for="key in recentEnemyKeys"
              :key="key"
              type="button"
              class="w-9 h-9 rounded-lg overflow-hidden border-2 shrink-0"
              :class="key === enemyBrowserKey ? 'border-primary' : 'border-transparent'"
              :title="enemyDisplayName(key, enemiesCatalog[key]?.name ?? '')"
              :data-test-enemy-workspace-recent="key"
              @click="applyEnemyEntry(key)">
              <img
                :src="enemiesCatalog[key]?.imageUrl"
                :alt="enemyDisplayName(key, enemiesCatalog[key]?.name ?? '')"
                class="w-full h-full object-cover" />
            </button>
          </div>
        </div>
      </div>

      <WorkspaceEnemyBrowser
        ref="enemyBrowserRef"
        :character-element="props.characterElement"
        :current-enemy="enemyBrowserKey || null"
        @enemy-browser:chosen-enemy="applyEnemyEntry" />

      <!-- Teams only: a separate resistance for each teammate's attribute (#530). -->
      <div v-if="isTeam" class="border-t border-base-300 pt-3">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            v-model="isPerAttributeResist"
            type="checkbox"
            class="toggle toggle-sm toggle-primary"
            data-test-enemy-workspace-per-attribute-toggle />
          <span class="text-sm">{{ t("teamRotations.enemy.perAttribute") }}</span>
        </label>
        <p class="text-xs opacity-60 mt-1">
          {{ t("enemy.perAttributeBody") }}
        </p>
      </div>

      <div v-if="selectedEnemyEntry" class="border-t border-base-300 pt-3" data-test-enemy-workspace-resist>
        <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50 mb-2">
          {{ t("enemy.resistances") }}
        </div>
        <div class="flex flex-wrap gap-1.5">
          <div
            v-for="el in RESIST_ELEMENTS"
            :key="el"
            class="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs"
            :class="isEditableResist(el)
              ? 'bg-primary/10 border border-primary'
              : 'bg-base-300 opacity-70 border border-transparent'"
            :data-test-enemy-workspace-resist-chip="el">
            <img v-if="elementIcon(el)" :src="elementIcon(el)!" class="size-3.5" :alt="el" />
            <span v-else class="size-3.5 inline-flex items-center justify-center text-[.6rem] opacity-70">◆</span>
            {{ elementText(el) }}
            <template v-if="isEditableResist(el)">
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                :list="resistTicksId"
                class="range range-xs w-24"
                :value="resistPercentFor(el)"
                :data-test-enemy-workspace-resist-active-input="el"
                @input="setResistPercent(el, ($event.target as HTMLInputElement).value)" />
              <span class="font-mono">{{ resistPercentFor(el) }}%</span>
            </template>
            <span v-else class="font-mono" :data-test-enemy-workspace-resist-value="el">
              {{ isPerAttributeResist ? resistPercentFor(el) : (selectedEnemyEntry.resist[el] ?? 0) }}%
            </span>
          </div>
        </div>
        <p
          v-if="!props.characterElement && !isPerAttributeResist"
          class="text-xs opacity-60 mt-2"
          data-test-enemy-workspace-no-element>
          {{ t("enemy.noElement") }}
          <span class="inline-flex items-center gap-2">
            <span class="text-[.65rem] uppercase tracking-wide font-bold">{{ t("teamRotations.enemy.resist") }}</span>
            <input
              type="range"
              min="0"
              max="100"
              step="10"
              :list="resistTicksId"
              class="range range-xs w-32"
              v-model.number="enemyResistPercent"
              data-test-enemy-workspace-resist-fallback-input />
            <span class="font-mono">{{ enemyResistPercent }}%</span>
          </span>
        </p>
      </div>

      <div
        v-else-if="isPerAttributeResist"
        class="border-t border-base-300 pt-3 flex flex-col gap-2"
        data-test-enemy-workspace-resist-manual>
        <div
          v-for="el in perAttributeElements"
          :key="el"
          class="flex items-center gap-2"
          :data-test-enemy-workspace-resist-element="el">
          <img v-if="elementIcon(el)" :src="elementIcon(el)!" class="size-3.5" :alt="el" />
          <span class="text-[.65rem] font-bold uppercase tracking-wider opacity-50 w-28">{{ t("teamRotations.enemy.elementResist", { element: elementText(el) }) }}</span>
          <input
            type="range"
            min="0"
            max="100"
            step="10"
            :list="resistTicksId"
            class="range range-xs w-40"
            :value="resistPercentFor(el)"
            :data-test-enemy-workspace-resist-element-input="el"
            @input="setResistPercent(el, ($event.target as HTMLInputElement).value)" />
          <span class="font-mono">{{ resistPercentFor(el) }}%</span>
        </div>
      </div>

      <div v-else class="border-t border-base-300 pt-3 flex items-center gap-2" data-test-enemy-workspace-resist-manual>
        <span class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">{{ t("teamRotations.enemy.resist") }}</span>
        <input
          type="range"
          min="0"
          max="100"
          step="10"
          :list="resistTicksId"
          class="range range-xs w-40"
          v-model.number="enemyResistPercent"
          data-test-enemy-workspace-resist-fallback-input />
        <span class="font-mono">{{ enemyResistPercent }}%</span>
      </div>
    </div>

    <div class="grid gap-3 sm:grid-cols-2">
      <div class="bg-base-200 rounded-xl p-3">
        <div class="flex items-baseline justify-between mb-1">
          <span class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">{{ t("teamRotations.enemy.level") }}</span>
          <span class="font-mono text-sm font-bold" data-test-enemy-workspace-level-value>{{ enemyLevel }}</span>
        </div>
        <input
          v-model.number="enemyLevel"
          type="range"
          min="1"
          max="120"
          step="1"
          class="range range-xs"
          :class="rangeClasses"
          data-test-enemy-workspace-level-input />
        <div class="range-ticks" aria-hidden="true">
          <div
            v-for="t in LEVEL_TICKS"
            :key="t"
            class="range-tick"
            :style="tickStyle(t, 1, 120)">
            <span class="range-tick__mark"></span>
            <span class="range-tick__label">{{ t }}</span>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5 mt-2">
          <button
            v-for="lvl in LEVEL_QUICK_SETS"
            :key="lvl"
            type="button"
            class="btn btn-xs"
            :class="enemyLevel === lvl ? 'btn-primary' : 'btn-ghost'"
            :data-test-enemy-workspace-level-quickset="lvl"
            @click="enemyLevel = lvl">
            {{ lvl === 120 ? t("enemy.levelMax", { n: lvl }) : lvl }}
          </button>
        </div>
      </div>

      <div class="bg-base-200 rounded-xl p-3">
        <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50 mb-2">{{ t("teamRotations.enemy.enemyType") }}</div>
        <div class="join w-full" data-test-enemy-workspace-type>
          <button
            v-for="t in ENEMY_TYPE_OPTIONS"
            :key="t"
            type="button"
            class="join-item btn btn-xs flex-1"
            :class="enemyType === t ? 'btn-active' : ''"
            :data-test-enemy-workspace-type-option="t"
            @click="enemyType = t">
            {{ echoClassText(t) }}
          </button>
        </div>
      </div>
    </div>

    <div class="bg-base-200 rounded-xl p-3" data-test-enemy-workspace-defense>
      <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50 mb-2">{{ t("enemy.defenseLevel.title") }}</div>
      <EnemyDefenseLevelControl
        :key="`${enemyBrowserKey}-${resetCount}`"
        v-model="enemyBaseDef"
        :enemy-level="enemyLevel" />
    </div>

    <div class="bg-base-200 rounded-xl p-4" data-test-enemy-workspace-status>
      <div class="flex items-center gap-2 mb-1">
        <span class="text-sm font-semibold">{{ t("enemy.statusEffects") }}</span>
        <span class="badge badge-sm badge-primary font-mono" data-test-enemy-workspace-status-count>
          {{ t("enemy.activeCount", { n: activeStatusCount }) }}
        </span>
      </div>
      <p class="text-xs opacity-50 mb-3">
        {{ isTeam ? t("enemy.relevantTeam") : t("enemy.relevantCharacter") }}
      </p>

      <div class="grid gap-1.5 sm:grid-cols-2">
        <div
          v-for="def in visibleStatusDefs"
          :key="def.key"
          class="rounded-lg px-2.5 py-2"
          :class="[
            def.relevant && statusValue(def.key) > 0 ? 'bg-primary/10' : 'bg-base-100',
            def.relevant ? '' : 'opacity-50',
          ]"
          :data-test-enemy-workspace-status-row="def.key">
          <div class="flex items-start justify-between gap-2 mb-1">
            <span class="text-xs leading-tight">
              {{ def.label }}
              <small class="block opacity-50 text-[.65rem]">{{ def.small }}</small>
            </span>
            <span class="font-mono text-xs font-bold shrink-0 pt-0.5" :data-test-enemy-workspace-status-value="def.key">
              {{ statusValue(def.key) }}
            </span>
          </div>
          <input
            :value="statusValue(def.key)"
            type="range"
            min="0"
            :max="def.max"
            step="1"
            class="range range-xs"
            :class="rangeClasses"
            :data-test-enemy-workspace-status-input="def.key"
            @input="patch({ [def.key]: Number(($event.target as HTMLInputElement).value) })" />
          <div class="range-ticks" aria-hidden="true">
            <span
              v-for="t in tickRange(def.max)"
              :key="t"
              class="range-tick"
              :class="{ 'range-tick--minor': !isMajorTick(t, def.max) }"
              :style="tickStyle(t, 0, def.max)">
              <span class="range-tick__mark"></span>
              <span v-if="isMajorTick(t, def.max)" class="range-tick__label">{{ t }}</span>
            </span>
          </div>
        </div>
      </div>

      <button
        v-if="hiddenStatusDefs.length"
        type="button"
        class="btn btn-ghost btn-xs w-full mt-2"
        data-test-enemy-workspace-status-showmore
        @click="showMoreStatus = !showMoreStatus">
        {{
          showMoreStatus
            ? isTeam
              ? t("enemy.hideTeam")
              : t("enemy.hideCharacter")
            : t("enemy.showMore", { n: hiddenStatusDefs.length }, hiddenStatusDefs.length)
        }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import EnemyVulnerabilityNote from "./EnemyVulnerabilityNote.vue";
import { resolveEnemyBaseDef } from "../enemies/defenseLevel";
import { echoClassText, elementText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { enemyDisplayName } from "../i18n/displayNames";
/**
 * The enemy settings panel (v3 UI), shared by the calculator's Enemy tab
 * (CalculatorEnemyWorkspace.vue, saved on the character) and the Teams tab
 * (TeamRotationEnemySettings.vue, saved on the team) — #529. It edits a plain
 * enemy settings object through v-model and saves nothing itself.
 *
 * Passing `teamElements` turns on the Teams-only per-attribute resistance
 * mode (#530): each teammate's attribute gets its own slider.
 */
import { computed, ref, watch } from "vue";
import { useSettingsStore } from "../stores/settings";
import { characterElementsSetImageMap } from "../characters/characters";
import enemiesCatalog, {
  getEnemyResistFractionForElement,
  mapEnemyTypeToBrowserCategory,
  RESIST_ELEMENTS,
  type Enemy,
} from "../enemies/index";
import { DEFAULT_ENEMY_BASE_DEF } from "@wutheringtools/formulas";
import EnemyDefenseLevelControl from "./EnemyDefenseLevelControl.vue";
import WorkspaceEnemyBrowser from "./WorkspaceEnemyBrowser.vue";

const { t } = useUiText();

export interface EnemySettingsValue {
  enemyLevel?: number;
  enemyBaseDef?: number;
  enemyResist?: number;
  enemyType?: string;
  enemyBrowserKey?: string | null;
  enemyResistByElement?: Record<string, number> | null;
  strainStacks?: number;
  spectroFrazzleStacks?: number;
  aeroErosionStacks?: number;
  havocBaneStacks?: number;
  fusionBurstStacks?: number;
  electroFlareStacks?: number;
  electroRageStacks?: number;
  glacioChafeStacks?: number;
  [key: string]: unknown;
}

/** Which kit-gated negative statuses count as relevant (the rest hide behind "Show more"). */
export interface EnemyStatusRelevance {
  spectroFrazzle?: boolean;
  aeroErosion?: boolean;
  fusionBurst?: boolean;
  electroFlare?: boolean;
  glacioChafe?: boolean;
}

const props = withDefaults(
  defineProps<{
    modelValue: EnemySettingsValue;
    characterElement?: string;
    statusRelevance?: EnemyStatusRelevance;
    /** The team's distinct attributes; given only on the Teams tab, where it enables per-attribute resistance. */
    teamElements?: string[];
  }>(),
  {
    characterElement: "",
    statusRelevance: () => ({}),
    teamElements: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: EnemySettingsValue];
}>();

const settingsStore = useSettingsStore();

const ENEMY_TYPE_OPTIONS = ["Common", "Elite", "Overlord", "Calamity"] as const;
// 110: Tower of Adversity's second round (#529).
const LEVEL_QUICK_SETS = [80, 90, 100, 110, 120] as const;
const LEVEL_TICKS = [1, 30, 60, 90, 120] as const;
const RESIST_TICKS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;
// Unique per instance, so two panels on one page don't share a datalist id.
const resistTicksId = `enemy-resist-ticks-${Math.random().toString(36).slice(2)}`;

const STATUS_FIELD_KEYS = [
  "strainStacks",
  "havocBaneStacks",
  "spectroFrazzleStacks",
  "aeroErosionStacks",
  "fusionBurstStacks",
  "electroFlareStacks",
  "electroRageStacks",
  "glacioChafeStacks",
] as const;
type StatusKey = (typeof STATUS_FIELD_KEYS)[number];

const isTeam = computed(() => props.teamElements !== undefined);

function patch(next: Partial<EnemySettingsValue>) {
  emit("update:modelValue", { ...props.modelValue, ...next });
}

const settingsTheme = computed(() => settingsStore.config?.theme ?? null);
const rangeClasses = computed(() =>
  settingsTheme.value === "black" ? ["[--range-shdw:gray]"] : [],
);

const enemyBrowserRef = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

const enemyBrowserKey = computed(() => {
  const raw = props.modelValue.enemyBrowserKey;
  return raw && typeof raw === "string" ? raw : "";
});

const selectedEnemyEntry = computed((): Enemy | null => {
  const key = enemyBrowserKey.value;
  return key ? (enemiesCatalog[key] ?? null) : null;
});
// The selected enemy's name in the chosen language (#783).
const selectedEnemyName = computed(() =>
  selectedEnemyEntry.value ? enemyDisplayName(enemyBrowserKey.value, selectedEnemyEntry.value.name) : null,
);


const portraitUrl = computed(
  () =>
    selectedEnemyEntry.value?.imageUrl ??
    "https://ryanbenson.github.io/wuthering-waves-assets/images/enemy.png",
);

const enemyLevel = computed({
  get: () => props.modelValue.enemyLevel ?? 90,
  set: (value: number) => patch({ enemyLevel: value }),
});

const enemyBaseDef = computed({
  get: () => resolveEnemyBaseDef(props.modelValue.enemyBaseDef),
  set: (value: number) => patch({ enemyBaseDef: value }),
});
// Remounts the Defense Level control on reset, so an opened Custom field closes.
const resetCount = ref(0);

const enemyResist = computed(() => props.modelValue.enemyResist ?? 0.1);

function toFraction(percent: number | string): number {
  return Math.min(100, Math.max(0, Math.round(Number(percent) || 0))) / 100;
}

const enemyResistPercent = computed({
  get: () => Math.round(enemyResist.value * 100),
  set: (value: number) => patch({ enemyResist: toFraction(value) }),
});

const enemyType = computed({
  get: () => props.modelValue.enemyType ?? "Calamity",
  set: (value: string) => patch({ enemyType: value }),
});

// --- Per-attribute resistance (Teams only) ---

const isPerAttributeResist = computed({
  get: () => isTeam.value && !!props.modelValue.enemyResistByElement,
  set: (enabled: boolean) => patch({ enemyResistByElement: enabled ? seedResistByElement() : null }),
});

// Only the team's attributes get a slider (all seven while the team is
// empty), but every attribute is stored so swapping a teammate keeps a value.
const perAttributeElements = computed(() =>
  props.teamElements?.length ? props.teamElements : [...RESIST_ELEMENTS],
);

// Starting values for per-attribute mode: the chosen enemy's real
// per-attribute resistances when there is one, otherwise the current shared
// value for every attribute (so turning the toggle on changes no numbers).
function seedResistByElement(entry: Enemy | null = selectedEnemyEntry.value): Record<string, number> {
  const out: Record<string, number> = {};
  for (const element of RESIST_ELEMENTS) {
    out[element] = entry ? getEnemyResistFractionForElement(entry.resist, element) : enemyResist.value;
  }
  return out;
}

function isEditableResist(element: string): boolean {
  return isPerAttributeResist.value
    ? perAttributeElements.value.includes(element)
    : element === props.characterElement;
}

function resistPercentFor(element: string): number {
  const fraction = isPerAttributeResist.value
    ? (props.modelValue.enemyResistByElement?.[element] ?? enemyResist.value)
    : enemyResist.value;
  return Math.round(fraction * 100);
}

function setResistPercent(element: string, percent: number | string) {
  if (!isPerAttributeResist.value) {
    patch({ enemyResist: toFraction(percent) });
    return;
  }
  patch({
    enemyResistByElement: {
      ...(props.modelValue.enemyResistByElement ?? seedResistByElement()),
      [element]: toFraction(percent),
    },
  });
}

// --- Enemy presets ---

function openEnemyBrowser() {
  enemyBrowserRef.value?.triggerOpenModal();
}

function clearEnemyPreset() {
  patch({ enemyBrowserKey: null });
}

function applyEnemyEntry(key: string) {
  const entry = enemiesCatalog[key];
  if (!entry) return;
  const next: Partial<EnemySettingsValue> = {
    enemyBrowserKey: key,
    enemyType: mapEnemyTypeToBrowserCategory(entry.type),
    enemyBaseDef: resolveEnemyBaseDef(entry.baseDef),
    enemyResist: props.characterElement
      ? getEnemyResistFractionForElement(entry.resist, props.characterElement)
      : 0.1,
  };
  if (isTeam.value) {
    // A mixed-attribute team (or one already in per-attribute mode) takes the
    // enemy's full per-attribute table; a mono-attribute team keeps the single
    // shared value, which is already exact for it.
    const usePerAttribute = isPerAttributeResist.value || new Set(props.teamElements ?? []).size > 1;
    next.enemyResistByElement = usePerAttribute ? seedResistByElement(entry) : null;
  }
  patch(next);
  settingsStore.addRecentEnemyKey(key);
}

watch(
  () => props.characterElement,
  (element) => {
    const entry = selectedEnemyEntry.value;
    if (!entry || !element) return;
    patch({ enemyResist: getEnemyResistFractionForElement(entry.resist, element) });
  },
);

const recentEnemyKeys = computed(() => {
  const keys: unknown = settingsStore.config?.recentEnemyKeys;
  return Array.isArray(keys) ? keys.filter((key): key is string => !!enemiesCatalog[key]) : [];
});

// --- Status effects ---

function statusValue(key: StatusKey): number {
  return Number(props.modelValue[key] ?? 0) || 0;
}

// Havoc Bane and Tune Strain apply regardless of kit (no flag gates them).
// Electro Rage always accompanies Electro Flare rather than getting its own
// flag — a deliberate pairing, not a gap.
const STATUS_DEFS = computed(() => {
  const r = props.statusRelevance;
  return [
    { key: "strainStacks" as const, label: t("enemy.tuneStrain"), small: t("enemy.interferedStacks"), max: 9, relevant: true },
    { key: "havocBaneStacks" as const, label: t("teamRotations.enemy.havocBane"), small: t("common.stacks"), max: 9, relevant: true },
    { key: "spectroFrazzleStacks" as const, label: t("customBuffs.status.SpectroFrazzle"), small: t("common.stacks"), max: 13, relevant: !!r.spectroFrazzle },
    { key: "aeroErosionStacks" as const, label: t("customBuffs.status.AeroErosion"), small: t("common.stacks"), max: 12, relevant: !!r.aeroErosion },
    { key: "fusionBurstStacks" as const, label: t("customBuffs.status.FusionBurst"), small: t("common.stacks"), max: 13, relevant: !!r.fusionBurst },
    { key: "electroFlareStacks" as const, label: t("customBuffs.status.ElectroFlare"), small: t("common.stacks"), max: 16, relevant: !!r.electroFlare },
    { key: "electroRageStacks" as const, label: t("teamRotations.enemy.electroRage"), small: t("common.stacks"), max: 13, relevant: !!r.electroFlare },
    { key: "glacioChafeStacks" as const, label: t("customBuffs.status.GlacioChafe"), small: t("common.stacks"), max: 13, relevant: !!r.glacioChafe },
  ];
});

const showMoreStatus = ref(false);
const visibleStatusDefs = computed(() =>
  STATUS_DEFS.value.filter((def) => def.relevant || showMoreStatus.value),
);
const hiddenStatusDefs = computed(() => STATUS_DEFS.value.filter((def) => !def.relevant));
const activeStatusCount = computed(
  () => STATUS_DEFS.value.filter((def) => def.relevant && statusValue(def.key) > 0).length,
);

function handleReset() {
  showMoreStatus.value = false;
  resetCount.value += 1;
  patch({
    enemyBrowserKey: null,
    enemyLevel: 90,
    enemyBaseDef: DEFAULT_ENEMY_BASE_DEF,
    enemyResist: 0.1,
    enemyType: "Calamity",
    ...(isTeam.value ? { enemyResistByElement: null } : {}),
    ...Object.fromEntries(STATUS_FIELD_KEYS.map((key) => [key, 0])),
  });
}

// --- Slider ticks ---

// Matches DaisyUI's `range-xs` thumb width/height so ticks line up with the
// thumb's actual stop positions, which are inset by half the thumb's own
// width from each end of the track (same math as src/components/input/Range.vue).
const RANGE_XS_THUMB_REM = 1;

function tickStyle(value: number, min: number, max: number) {
  const fraction = max > min ? (value - min) / (max - min) : 0;
  return {
    left: `calc(${RANGE_XS_THUMB_REM / 2}rem + (100% - ${RANGE_XS_THUMB_REM}rem) * ${fraction})`,
  };
}

function tickRange(max: number): number[] {
  return Array.from({ length: max + 1 }, (_, i) => i);
}

// A dash renders at every stack count, but only every-other value (plus the
// two endpoints) gets a number — labeling all 13 values on a max-13 slider
// crowds a card half this width, so only "major" ticks are labeled.
function isMajorTick(value: number, max: number): boolean {
  const step = max > 9 ? 2 : 1;
  return value === 0 || value === max || value % step === 0;
}

function elementIcon(element: string): string | null {
  return characterElementsSetImageMap[element] ?? null;
}

const enemyTypeBadgeClass = computed(() => {
  switch (enemyType.value) {
    case "Elite":
      return "badge-info badge-outline";
    case "Overlord":
      return "badge-warning badge-outline";
    case "Calamity":
      return "badge-error badge-outline";
    default:
      return "badge-ghost";
  }
});
</script>

<style lang="scss" scoped>
.range-ticks {
  position: relative;
  width: 100%;
  height: 1.35rem;
  margin-top: 0.25rem;
}

.range-tick {
  position: absolute;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translateX(-50%);
}

.range-tick__mark {
  display: block;
  width: 1px;
  height: 0.35rem;
  background-color: currentColor;
  opacity: 0.35;
}

.range-tick--minor .range-tick__mark {
  height: 0.2rem;
  opacity: 0.22;
}

.range-tick__label {
  margin-top: 0.15rem;
  font-size: 0.625rem;
  line-height: 1;
  opacity: 0.6;
  white-space: nowrap;
}
</style>
