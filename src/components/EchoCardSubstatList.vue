<template>
  <div class="flex flex-col gap-1">
    <div
      v-for="slot in slots"
      :key="slot.index"
      class="flex items-center justify-between gap-1.5 rounded-sm border-l-4 pl-2 pr-2"
      :class="[size === 'xs' ? 'text-[11px] py-0.5' : 'text-xs py-1', rowClass(slot)]"
      :data-test-echo-card-substat="slot.index">
      <span class="flex items-center gap-1.5 min-w-0">
        <img
          v-if="slot.filled"
          :src="slot.icon"
          class="shrink-0"
          :class="size === 'xs' ? 'size-3.5' : 'size-4'" />
        <span class="truncate" :class="textClass(slot)">
          {{ slot.filled ? echoStatText(slot.type) : t("echoes.empty") }}
        </span>
      </span>
      <span class="font-mono font-bold shrink-0" :class="textClass(slot)">
        {{ slot.filled ? slot.display : "—" }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { echoStatText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { computed } from "vue";
import { getSubstatRollQualityClasses } from "../composables/useEchoCardStats";
import { usePrioritySubstats } from "../composables/usePrioritySubstats";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";

const { t } = useUiText();

export interface EchoCardSubstatSlot {
  index: number;
  type: string;
  value: number | string;
  display: string | number | null;
  icon: string;
  filled: boolean;
}

defineOptions({ name: "EchoCardSubstatList" });

const props = withDefaults(
  defineProps<{
    slots: EchoCardSubstatSlot[];
    // "sm" (CalculatorEchoCard's comfy tile-style layout) or "xs" (its
    // skinnier compact layout) — same row shape, smaller icon/text/padding.
    size?: "sm" | "xs";
    // Omitted in inventory-only contexts (no target character, so no
    // priority signal to show) — set everywhere else (echoes view, build
    // page, optimizer results, browsing echoes for a character).
    characterId?: string | null;
  }>(),
  { size: "sm", characterId: null },
);

const { isPrioritySubstat } = usePrioritySubstats();

// Same flag-gating as CalculatorEchoCard.vue itself (see docs/adr/0014
// decisions #12/#13) — a filled row with the flag off gets the same
// neutral border-l-base-300 an empty row does, not an uncolored border.
const settingsStore = useSettingsStore() as any;
const isLiveResultBarEnabled = computed(
  () => isV3UiEnabled(settingsStore),
);

function rowClass(slot: EchoCardSubstatSlot) {
  if (!slot.filled || !isLiveResultBarEnabled.value) return "border-l-base-300";
  return [
    isPrioritySubstat(props.characterId, slot.type) ? "bg-primary/15" : "bg-base-200/60",
    getSubstatRollQualityClasses(slot.type, slot.value)?.border,
    getSubstatRollQualityClasses(slot.type, slot.value)?.wash,
  ];
}
function textClass(slot: EchoCardSubstatSlot) {
  if (!slot.filled) return "opacity-40";
  if (!isLiveResultBarEnabled.value) return "";
  return getSubstatRollQualityClasses(slot.type, slot.value)?.text;
}
</script>

<style scoped>
/*
 * Substat icons are dark-line glyphs (drawn for a dark background) — same
 * light-mode inversion convention CalculatorEchoCard.vue's legacy table
 * layout already uses (`.echo__item__sub-stats img { filter: contrast(0) }`).
 * That rule can't reach in here, though: it's scoped to CalculatorEchoCard.vue
 * and this component's own <img> isn't its single root element, so a
 * parent's scoped CSS never applies to it — the same class of bug as
 * docs/adr/0030-echoes-tab-v3-redesign.md's Consequences section already
 * called out for a different property (scoped margin, not a filter). Since
 * this component is the single shared row for Inventory, Echo Browser, and
 * Optimizer Results, fixing it here covers all three at once.
 */
html[data-theme-style="light"] img {
  filter: contrast(0);
}
</style>
