<template>
  <div
    class="collapse collapse-arrow bg-base-100 border-base-300 border my-4"
    data-test-team-rotation-enemy-collapse>
    <input type="checkbox" v-model="isOpen" data-test-team-rotation-enemy-collapse-toggle />
    <div class="collapse-title pr-4">
      <h3 v-if="isOpen" class="text-xl" data-test-team-rotation-enemy-title>
        {{ t("teamRotations.enemy.title") }}
      </h3>
      <div v-else class="flex flex-col gap-0.5 min-w-0" data-test-team-rotation-enemy-summary>
        <span class="font-semibold truncate">{{ enemySummaryName }}</span>
        <span class="text-sm opacity-70 truncate">{{ enemySummaryMeta }}</span>
      </div>
    </div>
    <div class="collapse-content">
      <!-- v3 UI: the same enemy panel as the calculator's Enemy tab (#529). -->
      <EnemySettingsPanel
        v-if="isV3Ui"
        :model-value="props.modelValue"
        :character-element="characterElement"
        :team-elements="teamElements ?? []"
        :status-relevance="statusRelevance"
        @update:model-value="emit('update:modelValue', $event as TeamEnemySettingsValue)" />
      <template v-else>
      <div
        class="card card-bordered shadow mb-6 overflow-hidden"
        data-test-team-rotation-enemy-preset-card>
        <div class="card-body flex flex-row gap-4 p-4 items-center">
          <figure class="w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-base-300">
            <img
              :src="
                selectedEnemyEntry?.imageUrl ??
                'https://ryanbenson.github.io/wuthering-waves-assets/images/enemy.png'
              "
              :alt="selectedEnemyName ?? undefined"
              class="w-full h-full object-cover" />
          </figure>
          <div class="min-w-0 flex flex-col justify-center gap-2">
            <h4
              v-if="selectedEnemyName"
              class="font-bold text-lg text-primary my-0 py-0">
              {{ selectedEnemyName }}
            </h4>
            <p v-if="selectedEnemyEntry?.type" class="text-sm opacity-80">
              {{ t("teamRotations.enemy.type", { type: echoClassText(mapEnemyTypeToBrowserCategory(selectedEnemyEntry.type)) }) }}
            </p>
            <EnemyVulnerabilityNote :vulnerability="selectedEnemyEntry?.vulnerability" />
            <div class="flex flex-wrap gap-2">
              <button
                type="button"
                class="btn btn-sm btn-primary"
                data-test-team-rotation-enemy-browse-open
                @click="openEnemyBrowser">
                {{ t("teamRotations.enemy.browse") }}
              </button>
              <button
                v-if="enemyBrowserKey"
                type="button"
                class="btn btn-sm btn-ghost"
                data-test-team-rotation-enemy-browse-clear
                @click="clearEnemyPreset">
                {{ t("teamRotations.enemy.clearPreset") }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <CalculatorEnemyBrowser
        ref="enemyBrowserRef"
        :character-element="characterElement"
        @enemy-browser:chosen-enemy="onEnemyChosenFromBrowser" />

      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-level>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-level-label>
            {{ t("teamRotations.enemy.level") }} <span class="text-primary">{{ enemyLevel }}</span>
          </label>
          <input
            v-model.number="enemyLevel"
            type="range"
            min="1"
            max="120"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-level-input />
        </div>
      </div>

      <div class="mb-4">
        <h3 class="text-2xl font-bold mb-2 ml-2">{{ t("enemy.defenseLevel.title") }}</h3>
        <EnemyDefenseLevelControl
          :key="enemyBrowserKey"
          v-model="enemyBaseDef"
          classic
          :enemy-level="enemyLevel" />
      </div>

      <label class="label cursor-pointer justify-start gap-2 mt-2">
        <input
          v-model="isPerAttributeResist"
          type="checkbox"
          class="toggle toggle-sm toggle-primary"
          data-test-team-rotation-enemy-per-attribute-toggle />
        <span class="label-text">{{ t("teamRotations.enemy.perAttribute") }}</span>
      </label>
      <p class="text-xs opacity-70 mb-4">
        {{ t("teamRotations.enemy.perAttributeHint") }}
      </p>

      <template v-if="isPerAttributeResist">
        <div
          v-for="element in visibleResistElements"
          :key="element"
          class="data-input--talents mt-4"
          :data-test-team-rotation-enemy-element-resist="element">
          <div class="flex flex-col pb-7 relative">
            <label class="talent__label">
              {{ t("teamRotations.enemy.elementResist", { element: elementText(element) }) }}
              <span class="text-primary">{{ Math.round(resistForElement(element) * 100) }}%</span>
            </label>
            <input
              :value="resistForElement(element)"
              type="range"
              min="0"
              max="1"
              step="0.1"
              class="range range-xs"
              :data-test-team-rotation-enemy-element-resist-input="element"
              @input="setResistForElement(element, Number(($event.target as HTMLInputElement).value))" />
          </div>
        </div>
      </template>
      <div v-else class="data-input--talents mt-4" data-test-team-rotation-enemy-resist>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-resist-label>
            {{ t("teamRotations.enemy.resist") }} <span class="text-primary">{{ Math.round(enemyResist * 100) }}%</span>
          </label>
          <input
            v-model.number="enemyResist"
            type="range"
            min="0"
            max="1"
            step="0.1"
            class="range range-xs"
            data-test-team-rotation-enemy-resist-input />
        </div>
      </div>

      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-strain>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-strain-label>
            {{ t("teamRotations.enemy.interferedStacks") }} <span class="text-primary">{{ strainStacks }}</span>
          </label>
          <input
            v-model.number="strainStacks"
            type="range"
            min="0"
            max="9"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-strain-input />
        </div>
      </div>

      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-type>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label">
            {{ t("teamRotations.enemy.enemyType") }} <span class="text-primary">{{ echoClassText(enemyType) }}</span>
          </label>
          <div class="flex gap-4 mt-4">
            <label class="label cursor-pointer gap-2">
              <input
                v-model="enemyType"
                type="radio"
                :name="enemyTypeRadioName"
                class="radio checked:bg-primary"
                value="Common"
                data-test-team-rotation-enemy-type-option="Common" />
              <span class="label-text">{{ echoClassText("Common") }}</span>
            </label>
            <label class="label cursor-pointer gap-2">
              <input
                v-model="enemyType"
                type="radio"
                :name="enemyTypeRadioName"
                class="radio checked:bg-primary"
                value="Elite"
                data-test-team-rotation-enemy-type-option="Elite" />
              <span class="label-text">{{ echoClassText("Elite") }}</span>
            </label>
            <label class="label cursor-pointer gap-2">
              <input
                v-model="enemyType"
                type="radio"
                :name="enemyTypeRadioName"
                class="radio checked:bg-primary"
                value="Overlord"
                data-test-team-rotation-enemy-type-option="Overlord" />
              <span class="label-text">{{ echoClassText("Overlord") }}</span>
            </label>
            <label class="label cursor-pointer gap-2">
              <input
                v-model="enemyType"
                type="radio"
                :name="enemyTypeRadioName"
                class="radio checked:bg-primary"
                value="Calamity"
                data-test-team-rotation-enemy-type-option="Calamity" />
              <span class="label-text">{{ echoClassText("Calamity") }}</span>
            </label>
          </div>
        </div>
      </div>

      <h4
        class="text-xl font-bold mt-8 mb-2 text-primary"
        data-test-team-rotation-enemy-negative-status-title>
        {{ t("rotations.group.negativeStatus") }}
      </h4>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-spectro-frazzle>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-spectro-frazzle-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.SpectroFrazzle') }) }} <span class="text-primary">{{ spectroFrazzleStacks }}</span>
          </label>
          <input
            v-model.number="spectroFrazzleStacks"
            type="range"
            min="0"
            max="13"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-spectro-frazzle-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-aero-erosion>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-aero-erosion-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.AeroErosion') }) }} <span class="text-primary">{{ aeroErosionStacks }}</span>
          </label>
          <input
            v-model.number="aeroErosionStacks"
            type="range"
            min="0"
            max="12"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-aero-erosion-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-havoc-bane>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-havoc-bane-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('teamRotations.enemy.havocBane') }) }} <span class="text-primary">{{ havocBaneStacks }}</span>
          </label>
          <input
            v-model.number="havocBaneStacks"
            type="range"
            min="0"
            max="9"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-havoc-bane-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-fusion-burst>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-fusion-burst-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.FusionBurst') }) }} <span class="text-primary">{{ fusionBurstStacks }}</span>
          </label>
          <input
            v-model.number="fusionBurstStacks"
            type="range"
            min="0"
            max="13"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-fusion-burst-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-electro-flare>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-electro-flare-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.ElectroFlare') }) }} <span class="text-primary">{{ electroFlareStacks }}</span>
          </label>
          <input
            v-model.number="electroFlareStacks"
            type="range"
            min="0"
            max="16"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-electro-flare-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-glacio-chafe>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-glacio-chafe-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.GlacioChafe') }) }} <span class="text-primary">{{ glacioChafeStacks }}</span>
          </label>
          <input
            v-model.number="glacioChafeStacks"
            type="range"
            min="0"
            max="13"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-glacio-chafe-input />
        </div>
      </div>
      <div class="data-input--talents mt-8" data-test-team-rotation-enemy-electro-rage>
        <div class="flex flex-col pb-7 relative">
          <label class="talent__label" data-test-team-rotation-enemy-electro-rage-label>
            {{ t("teamRotations.enemy.statusStacks", { name: t('teamRotations.enemy.electroRage') }) }} <span class="text-primary">{{ electroRageStacks }}</span>
          </label>
          <input
            v-model.number="electroRageStacks"
            type="range"
            min="0"
            max="13"
            step="1"
            class="range range-xs"
            data-test-team-rotation-enemy-electro-rage-input />
        </div>
      </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import EnemyVulnerabilityNote from "./EnemyVulnerabilityNote.vue";
import { DEFAULT_ENEMY_BASE_DEF } from "@wutheringtools/formulas";
import { getDefenseLevel, resolveEnemyBaseDef } from "../enemies/defenseLevel";
import EnemyDefenseLevelControl from "./EnemyDefenseLevelControl.vue";
import { echoClassText, elementText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { enemyDisplayName } from "../i18n/displayNames";
import { computed, ref, watch } from "vue";
import CalculatorEnemyBrowser from "./CalculatorEnemyBrowser.vue";
import EnemySettingsPanel, { type EnemyStatusRelevance } from "./EnemySettingsPanel.vue";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import enemiesCatalog, {
  getEnemyResistFractionForElement,
  mapEnemyTypeToBrowserCategory,
  type Enemy,
} from "../enemies/index";

const { t } = useUiText();

export interface TeamEnemySettingsValue {
  enemyLevel: number;
  enemyBaseDef?: number;
  enemyResist: number;
  enemyType: string;
  enemyResistByElement?: Record<string, number> | null;
  enemyBrowserKey?: string | null;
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

const props = defineProps<{
  modelValue: TeamEnemySettingsValue;
  characterElement?: string;
  // Distinct attributes of the team's current members — which per-attribute
  // resistance sliders to show.
  teamElements?: string[];
  // Which negative statuses any teammate's kit uses (v3 panel only).
  statusRelevance?: EnemyStatusRelevance;
}>();

const settingsStore = useSettingsStore();
const isV3Ui = computed(() => isV3UiEnabled(settingsStore));

const ALL_RESIST_ELEMENTS = ["Aero", "Electro", "Fusion", "Glacio", "Havoc", "Physical", "Spectro"];

const emit = defineEmits<{
  "update:modelValue": [value: TeamEnemySettingsValue];
}>();

const enemyBrowserRef = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

// Collapsed by default; the collapse-title area shows a small-text summary
// of the current settings while closed instead of a plain "Enemy Settings"
// title, since the settings are still worth surfacing at a glance.
const isOpen = ref(false);

// Radio groups need a unique `name` per mounted instance so multiple teams'
// enemy settings (or this panel remounting) don't cross-select each other.
const enemyTypeRadioName = `team-rotation-enemy-type-${Math.random().toString(36).slice(2)}`;

function patch(next: Partial<TeamEnemySettingsValue>) {
  emit("update:modelValue", { ...props.modelValue, ...next });
}

const enemyLevel = computed({
  get: () => props.modelValue.enemyLevel ?? 90,
  set: (value: number) => patch({ enemyLevel: value }),
});

const enemyBaseDef = computed({
  get: () => resolveEnemyBaseDef(props.modelValue.enemyBaseDef),
  set: (value: number) => patch({ enemyBaseDef: value }),
});

const enemyResist = computed({
  get: () => props.modelValue.enemyResist ?? 0.1,
  set: (value: number) => patch({ enemyResist: value }),
});

const isPerAttributeResist = computed({
  get: () => !!props.modelValue.enemyResistByElement,
  set: (enabled: boolean) =>
    patch({ enemyResistByElement: enabled ? seedResistByElement() : null }),
});

// Only the team's attributes get a slider (all seven while the team is
// empty), but every attribute is stored so swapping a teammate keeps a value.
const visibleResistElements = computed(() =>
  props.teamElements?.length ? props.teamElements : ALL_RESIST_ELEMENTS,
);

function resistForElement(element: string): number {
  return props.modelValue.enemyResistByElement?.[element] ?? enemyResist.value;
}

function setResistForElement(element: string, value: number) {
  patch({
    enemyResistByElement: {
      ...(props.modelValue.enemyResistByElement ?? seedResistByElement()),
      [element]: value,
    },
  });
}

// Starting values for per-attribute mode: the chosen enemy preset's real
// per-attribute resistances when there is one, otherwise the current shared
// value for every attribute (so turning the toggle on changes no numbers).
function seedResistByElement(entry: Enemy | null = selectedEnemyEntry.value): Record<string, number> {
  const out: Record<string, number> = {};
  for (const element of ALL_RESIST_ELEMENTS) {
    out[element] = entry
      ? getEnemyResistFractionForElement(entry.resist, element)
      : enemyResist.value;
  }
  return out;
}

const enemyType = computed({
  get: () => props.modelValue.enemyType ?? "Calamity",
  set: (value: string) => patch({ enemyType: value }),
});

const strainStacks = computed({
  get: () => props.modelValue.strainStacks ?? 0,
  set: (value: number) => patch({ strainStacks: value }),
});

const spectroFrazzleStacks = computed({
  get: () => props.modelValue.spectroFrazzleStacks ?? 0,
  set: (value: number) => patch({ spectroFrazzleStacks: value }),
});

const aeroErosionStacks = computed({
  get: () => props.modelValue.aeroErosionStacks ?? 0,
  set: (value: number) => patch({ aeroErosionStacks: value }),
});

const havocBaneStacks = computed({
  get: () => props.modelValue.havocBaneStacks ?? 0,
  set: (value: number) => patch({ havocBaneStacks: value }),
});

const fusionBurstStacks = computed({
  get: () => props.modelValue.fusionBurstStacks ?? 0,
  set: (value: number) => patch({ fusionBurstStacks: value }),
});

const electroFlareStacks = computed({
  get: () => props.modelValue.electroFlareStacks ?? 0,
  set: (value: number) => patch({ electroFlareStacks: value }),
});

const electroRageStacks = computed({
  get: () => props.modelValue.electroRageStacks ?? 0,
  set: (value: number) => patch({ electroRageStacks: value }),
});

const glacioChafeStacks = computed({
  get: () => props.modelValue.glacioChafeStacks ?? 0,
  set: (value: number) => patch({ glacioChafeStacks: value }),
});

const enemyBrowserKey = computed({
  get: () => props.modelValue.enemyBrowserKey ?? "",
  set: (value: string) => patch({ enemyBrowserKey: value || null }),
});

const selectedEnemyEntry = computed((): Enemy | null => {
  const k = enemyBrowserKey.value;
  if (!k) return null;
  return enemiesCatalog[k] ?? null;
});
// The selected enemy's name in the chosen language (#783).
const selectedEnemyName = computed(() =>
  selectedEnemyEntry.value ? enemyDisplayName(enemyBrowserKey.value, selectedEnemyEntry.value.name) : null,
);


// Split across two lines (name, then the rest) rather than one long joined
// string — a single line long enough to include the enemy's name plus all
// metadata can run under the collapse-arrow icon on narrow/mobile widths.
const enemySummaryName = computed(
  () => selectedEnemyName.value ?? t("teamRotations.enemy.title"),
);

const enemySummaryMeta = computed(() => {
  const resistPart = isPerAttributeResist.value
    ? visibleResistElements.value
        .map((element) => t("teamRotations.summary.elementPct", { element: elementText(element), pct: Math.round(resistForElement(element) * 100) }))
        .join(" / ")
    : t("teamRotations.summary.resist", { pct: Math.round(enemyResist.value * 100) });
  const parts: string[] = [t("teamRotations.enemy.lv", { n: enemyLevel.value }), resistPart, echoClassText(enemyType.value)];
  if (enemyBaseDef.value !== DEFAULT_ENEMY_BASE_DEF) {
    parts.splice(1, 0, t("enemy.defenseLevel.level", { n: getDefenseLevel(enemyBaseDef.value) }));
  }
  return parts.join(" · ");
});

function openEnemyBrowser() {
  enemyBrowserRef.value?.triggerOpenModal();
}

function clearEnemyPreset() {
  enemyBrowserKey.value = "";
}

function onEnemyChosenFromBrowser(key: string) {
  const entry = enemiesCatalog[key];
  if (!entry) return;
  const resist = props.characterElement
    ? getEnemyResistFractionForElement(entry.resist, props.characterElement)
    : 0.1;
  // A mixed-attribute team (or one already in per-attribute mode) takes the
  // preset's full per-attribute table; a mono-attribute team keeps the single
  // shared value, which is already exact for it.
  const usePerAttribute =
    isPerAttributeResist.value || new Set(props.teamElements ?? []).size > 1;
  patch({
    enemyBrowserKey: key,
    enemyType: mapEnemyTypeToBrowserCategory(entry.type),
    enemyBaseDef: resolveEnemyBaseDef(entry.baseDef),
    enemyResist: resist,
    enemyResistByElement: usePerAttribute ? seedResistByElement(entry) : null,
  });
}

watch(
  () => props.characterElement,
  (element) => {
    const key = enemyBrowserKey.value;
    // The v3 panel does this itself.
    if (isV3Ui.value || !key || !element) return;
    const entry = enemiesCatalog[key];
    if (!entry) return;
    enemyResist.value = getEnemyResistFractionForElement(entry.resist, element);
  },
);
</script>

<style scoped lang="scss">
// Smaller than Calculator.vue's equivalent sliders (24px) — this panel is
// embedded in a narrower card/collapse on the Team Rotations page, and at
// 24px a long label (e.g. "Havoc Bane Stacks 9") could run wider than the
// panel on mobile, pushing the slider off-screen. max-width/overflow below
// are a defensive backstop for the same reason.
.talent__label {
  font-size: 16px;
  font-weight: 700;
  position: absolute;
  top: -1.4rem;
  left: 0.5rem;
  z-index: 0;
  max-width: calc(100% - 1rem);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.data-input--talents input {
  position: relative;
  z-index: 10;
}
</style>
