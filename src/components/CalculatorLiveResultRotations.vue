<template>
  <div class="live-result-rotations">
    <template v-if="!rotationsList.length || !allDamages?.value?.rotations">
      <div class="empty-state">{{ t("results.noRotations") }}</div>
    </template>
    <template v-else>
      <div class="toolbar">
        <button type="button" class="toolbar__link" data-test-live-result-rotations-expand-all @click="setAllOpen(true)">
          {{ t("results.expandAll") }}
        </button>
        <button type="button" class="toolbar__link" data-test-live-result-rotations-collapse-all @click="setAllOpen(false)">
          {{ t("results.collapseAll") }}
        </button>
      </div>
      <div
        v-for="(rotation, index) in sortedDamageRotations"
        class="rotation__item"
        :key="rotation.id"
        :data-test-live-result-rotation="rotation.name">
        <button
          type="button"
          class="rotation__head"
          :aria-expanded="isOpen(rotation, index)"
          v-tooltip="rotation.description"
          data-test-live-result-rotation-toggle
          @click="toggleRotation(rotation, index)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="chev"
            :class="{ 'chev--open': isOpen(rotation, index) }"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6" />
          </svg>
          <span class="rotation__title">
            {{ rotation.name }}
            <span v-if="rotation.id === targetRotationId" class="rotation__target-badge">{{ t("calculator.target") }}</span>
          </span>
          <span
            v-if="!isOpen(rotation, index) && rotation.damageAggregation?.avgDamage"
            class="rotation__peek font-mono tabular-nums"
            data-test-live-result-rotation-peek>
            {{ formatAggregateDamage(rotation.damageAggregation.avgDamage) }}
            <span class="rotation__peek-unit">{{ t("results.avg") }}</span>
          </span>
        </button>

        <template v-if="isOpen(rotation, index)">
          <div class="rotation__summary">
            <div
              v-for="block in rotationSummaryBlocks(rotation)"
              :key="block.key"
              class="rotation__summary-block">
              <span class="rotation__summary-block-label">{{ block.label }}</span>
              <div class="rotation__summary-cells">
                <div v-for="cell in block.cells" :key="cell.label" class="rotation__summary-cell">
                  <span class="rotation__summary-cell-label">{{ cell.label }}</span>
                  <span class="rotation__summary-cell-value font-mono font-bold tabular-nums">{{
                    cell.value
                  }}</span>
                </div>
              </div>
            </div>
            <div
              v-if="rotation.damageAggregation.healing"
              class="rotation__summary-chip rotation__summary-chip--healing">
              <span class="rotation__summary-chip-label">{{ t("results.totalHealing") }}</span>
              <span class="rotation__summary-chip-value font-mono font-bold tabular-nums">{{
                formatAggregateDamage(rotation.damageAggregation.healing)
              }}</span>
            </div>
            <div
              v-if="rotation.damageAggregation.shield"
              class="rotation__summary-chip rotation__summary-chip--shield">
              <span class="rotation__summary-chip-label">{{ t("results.totalShield") }}</span>
              <span class="rotation__summary-chip-value font-mono font-bold tabular-nums">{{
                formatAggregateDamage(rotation.damageAggregation.shield)
              }}</span>
            </div>
            <FrameDataNote v-if="hasFrameReading(rotation)" :missing="rotation.frameLength?.missing ?? 0" />
          </div>

          <template v-if="!rotation.attacks?.length">
            <div class="calculation__damage__item">{{ t("results.noAttacks") }}</div>
          </template>
          <template v-else>
            <CalculatorDamageChart
              :key="rotation.id"
              :character="character"
              :rotation="rotation"
              :unique-key="rotation.id"
              :name="rotation.name"
              :char-buffs-data="charBuffsData"
              :char-resonance-chains-data="charResonanceChainsData"
              :chart-width="220" />
            <table class="live-dmg-table table table-zebra table-sm">
              <thead>
                <tr>
                  <th>&nbsp;</th>
                  <th class="w-20">{{ t("common.damage.normal") }}</th>
                  <th class="w-20">{{ t("common.damage.average") }}</th>
                  <th class="w-20">{{ t("common.damage.crit") }}</th>
                </tr>
              </thead>
              <tbody>
                <CalculatorDamage
                  v-for="damageInstance in rotation.attacks"
                  :key="damageInstance.id"
                  :attack-key="damageInstance.key"
                  :character="character"
                  :type="damageInstance.type"
                  :label="kitAttack(character, damageInstance.key, damageInstance.label)"
                  :english-label="damageInstance.label"
                  :damage="damageInstance.damage"
                  :count="damageInstance.count ?? 1"
                  :is-enabled="damageInstance.isEnabled"
                  :main-echo="damageInstance.mainEcho"
                  :main-echo-rank="damageInstance.mainEchoRank"
                  :original-is-enabled="damageInstance.originalIsEnabled"
                  :always-crit="damageInstance.alwaysCrit"
                  @selected-attack="(...args) => emit('selected-attack', ...args)"></CalculatorDamage>
              </tbody>
              <tfoot>
                <tr
                  v-if="rotation.damageAggregation.normalDamage"
                  class="rotation-total-damage">
                  <td>{{ t("results.totalDamage") }}</td>
                  <td>
                    {{ displayDamage(rotation.damageAggregation.normalDamage) }}
                  </td>
                  <td>{{ displayDamage(rotation.damageAggregation.avgDamage) }}</td>
                  <td>
                    {{ displayDamage(rotation.damageAggregation.critDamage) }}
                  </td>
                </tr>
                <tr
                  v-if="rotation.damageAggregation.healing"
                  class="calculation__damage__item--healing">
                  <td>{{ t("results.totalHealing") }}</td>
                  <td>{{ displayDamage(rotation.damageAggregation.healing) }}</td>
                  <td></td>
                  <td></td>
                </tr>
                <tr
                  v-if="rotation.damageAggregation.shield"
                  class="calculation__damage__item--shield">
                  <td>{{ t("results.totalShield") }}</td>
                  <td>{{ displayDamage(rotation.damageAggregation.shield) }}</td>
                  <td></td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </template>
        </template>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { dpsReadingText } from "../i18n/ui/labels";
import { formatInt } from "../i18n/formatNumber";
import { kitAttack } from "../i18n/kitText";
import { computed } from "vue";
import { displayDamage } from "../utils/numbers";
import { rotationDpsReadings } from "../calculator/teamRotation";
import { rotationIdForTarget } from "../calculator/liveResultBar";
import { useLiveResultPanelMemory } from "../composables/useLiveResultPanelMemory";
import type { RotationLength } from "../calculator/rotationTiming";
import CalculatorDamage from "./CalculatorDamage.vue";
import CalculatorDamageChart from "./CalculatorDamageChart.vue";
import FrameDataNote from "./FrameDataNote.vue";

const { t } = useUiText();

defineOptions({ name: "CalculatorLiveResultRotations" });

const props = defineProps<{
  character: string;
  allDamages: Record<string, any> | null | undefined;
  rotationsList: any[];
  charBuffsData: Record<string, any>;
  charResonanceChainsData: Record<string, any>;
  /** Optimizer target ("Rotation:<id>" opens and tags that rotation). */
  target?: string | null;
}>();

const emit = defineEmits<{
  "selected-attack": [attackKey: string, damage: Record<string, any>, label: string];
}>();

// Frame data first, then the typed duration (ADR 0048).
function dpsReadings(rotation: { damageAggregation: any; duration: unknown; frameLength?: RotationLength | null }) {
  return rotationDpsReadings(
    rotation.damageAggregation,
    rotation.duration as any,
    rotation.frameLength,
  );
}

const sortedDamageRotations = computed(() => {
  const rotations = props.allDamages?.value?.rotations;
  if (!Array.isArray(rotations)) {
    return [];
  }
  return [...rotations].sort((a, b) => {
    const aOrder = Number.isFinite(Number(a?.order))
      ? Number(a.order)
      : Number.MAX_SAFE_INTEGER;
    const bOrder = Number.isFinite(Number(b?.order))
      ? Number(b.order)
      : Number.MAX_SAFE_INTEGER;
    return aOrder - bOrder;
  });
});

// Open/closed rotations are saved per character (#734), so they survive the
// re-key on every recalc, character switches and reloads. With nothing
// saved, only the first rotation and the optimizer's target rotation open:
// several long rotations all open at once is a lot to scroll through.
const characterRef = computed(() => props.character);
const { rotationOpen, setRotationsOpen } = useLiveResultPanelMemory(characterRef);
const targetRotationId = computed(() => rotationIdForTarget(props.target));

function isOpen(rotation: { id: string }, index: number): boolean {
  return rotationOpen(rotation.id, { isFirst: index === 0, targetRotationId: targetRotationId.value });
}

function toggleRotation(rotation: { id: string }, index: number) {
  setRotationsOpen([rotation.id], !isOpen(rotation, index));
}

function setAllOpen(open: boolean) {
  setRotationsOpen(sortedDamageRotations.value.map((rotation) => rotation.id), open);
}

// Comma-formats the otherwise-unformatted Math.ceil() displayDamage() gives —
// worth it here since these are the headline aggregate numbers for the
// rotation, unlike the many small per-attack cells in the table below.
function formatAggregateDamage(value: number): string {
  return formatInt(displayDamage(value));
}

function rotationSummaryBlocks(rotation: { damageAggregation: any; duration: unknown; frameLength?: RotationLength | null }) {
  const agg = rotation.damageAggregation;
  const blocks = [
    {
      key: "total",
      label: t("results.totalDmg"),
      cells: [
        { label: t("common.damage.normal"), value: formatAggregateDamage(agg.normalDamage) },
        { label: t("common.damage.average"), value: formatAggregateDamage(agg.avgDamage) },
        { label: t("common.damage.crit"), value: formatAggregateDamage(agg.critDamage) },
      ],
    },
  ];
  for (const reading of dpsReadings(rotation)) {
    blocks.push({
      key: reading.source === "typed" ? "dps" : "dps-frames",
      label: dpsReadingText(reading),
      cells: [
        { label: t("common.damage.normal"), value: formatAggregateDamage(reading.dps.normal) },
        { label: t("common.damage.average"), value: formatAggregateDamage(reading.dps.avg) },
        { label: t("common.damage.crit"), value: formatAggregateDamage(reading.dps.crit) },
      ],
    });
  }
  return blocks;
}

function hasFrameReading(rotation: { damageAggregation: any; duration: unknown; frameLength?: RotationLength | null }) {
  return dpsReadings(rotation).some((reading) => reading.source === "frames");
}
</script>

<style scoped lang="scss">
.rotation__item {
  border-bottom: 1px solid oklch(var(--b3) / 0.7);
  padding-bottom: 8px;
}
.toolbar {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 6px;

  .toolbar__link {
    border: none;
    background: none;
    color: oklch(var(--p));
    font-size: 13px;
    font-weight: 700;
    padding: 0;
  }
}
// Same look as the Attacks tab's group header (CalculatorLiveResultAttackGroup.vue).
.rotation__head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 4px;
  width: 100%;
  border-radius: 8px;
  text-align: left;

  &:hover {
    background: oklch(var(--b2));
  }
}
.chev {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  transition: transform 0.15s ease;
  color: oklch(var(--bc) / 0.55);

  &--open {
    transform: rotate(90deg);
  }
}
.rotation__title {
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
}
.rotation__target-badge {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  background: oklch(var(--p) / 0.18);
  color: oklch(var(--p));
  padding: 1px 6px;
  border-radius: 999px;
  margin-left: 6px;
}
// A closed rotation shows its own total Average (unambiguous, unlike the
// attack groups' removed "first attack" number, ADR 0060).
.rotation__peek {
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 700;
}
.rotation__peek-unit {
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  color: oklch(var(--bc) / 0.5);
}
.empty-state {
  padding: 20px 4px;
  font-size: 15px;
  color: oklch(var(--bc) / 0.6);
}

// See the matching comment in CalculatorLiveResultAttackGroup.vue — same
// reasoning: not `.calculator__damages` (a global rule with its own
// still-live legacy callers), :deep() reaches into <CalculatorDamage>'s own
// template cells, which carry no font-size of their own.
.live-dmg-table {
  :deep(td) {
    padding: 3px 6px;
    font-size: 15px;
  }
  :deep(td:not(:first-child)) {
    font-family:
      ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono",
      "Courier New", monospace;
    font-variant-numeric: tabular-nums;
  }
}

.rotation__summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.rotation__summary-block {
  flex: 1 1 auto;
  min-width: 100%;
  background: oklch(var(--b2));
  border-radius: 8px;
  padding: 8px 10px;
}
.rotation__summary-block-label {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: oklch(var(--bc) / 0.55);
}
.rotation__summary-cells {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  margin-top: 4px;
}
.rotation__summary-cell {
  display: flex;
  flex-direction: column;
}
.rotation__summary-cell-label {
  font-size: 11px;
  color: oklch(var(--bc) / 0.5);
}
.rotation__summary-cell-value {
  font-size: 15px;
}
.rotation__summary-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  background: oklch(var(--b2));
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
}
.rotation__summary-chip-label {
  font-weight: 700;
  opacity: 0.75;
}
.rotation__summary-chip-value {
  font-size: 14px;
}
.rotation__summary-chip--healing {
  color: #3bea3b;
}
.rotation__summary-chip--shield {
  color: #00adff;
}
html[data-theme-style="light"] {
  .rotation__summary-chip--healing {
    color: #13a813;
  }
  .rotation__summary-chip--shield {
    color: #4a92ff;
  }
}

.calculation__damage__item--healing {
  color: #3bea3b;
}
.calculation__damage__item--shield {
  color: #00adff;
}
html[data-theme-style="light"] {
  .calculation__damage__item--healing {
    color: #13a813;
  }
  .calculation__damage__item--shield {
    color: #4a92ff;
  }
}
</style>
