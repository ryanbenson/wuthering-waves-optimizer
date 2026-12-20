<template>
  <div v-if="team" data-test-team-rotation-summary-page>
    <div class="flex items-center justify-between gap-2 mb-4 flex-wrap">
      <button
        type="button"
        class="btn btn-ghost btn-sm"
        data-test-team-rotation-summary-back
        @click="emit('back')">
        {{ t("teamRotations.backToTeam") }}
      </button>
      <h2 class="text-xl font-semibold truncate">{{ team.name }}</h2>
      <div class="flex -space-x-2">
        <div
          v-for="(characterId, idx) in team.characterIds"
          v-show="characterId"
          :key="idx"
          class="size-10 rounded-full border-2 border-base-200 bg-cover bg-center"
          :style="characterId ? { backgroundImage: `url(${characterImage(characterId)})` } : {}"></div>
      </div>
    </div>

    <div
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6"
      data-test-team-rotation-summary-stats>
      <div class="card bg-base-200 p-3">
        <div class="text-xs opacity-70 mb-1">{{ t("teamRotations.totalDmg") }}</div>
        <div class="text-sm">{{ t("teamRotations.damageNormal", { n: formatInt(displayDamage(result.total.normalDamage ?? 0)) }) }}</div>
        <div class="text-sm">{{ t("teamRotations.damageAverage", { n: formatInt(displayDamage(result.total.avgDamage ?? 0)) }) }}</div>
        <div class="text-sm">{{ t("teamRotations.damageCrit", { n: formatInt(displayDamage(result.total.critDamage ?? 0)) }) }}</div>
      </div>
      <div class="card bg-base-200 p-3 gap-2" data-test-team-rotation-summary-dps>
        <template v-if="dpsReadings.length">
          <div v-for="reading in dpsReadings" :key="reading.source" :data-test-team-rotation-summary-dps-reading="reading.source">
            <div class="text-xs opacity-70 mb-1">{{ dpsReadingText(reading) }}</div>
            <div class="text-sm">{{ t("teamRotations.damageNormal", { n: formatInt(displayDamage(reading.dps.normal)) }) }}</div>
            <div class="text-sm">{{ t("teamRotations.damageAverage", { n: formatInt(displayDamage(reading.dps.avg)) }) }}</div>
            <div class="text-sm">{{ t("teamRotations.damageCrit", { n: formatInt(displayDamage(reading.dps.crit)) }) }}</div>
          </div>
          <FrameDataNote v-if="frameLength && frameLength.gameFrames > 0" :missing="frameLength.missing" />
        </template>
        <template v-else>
          <div class="text-xs opacity-70 mb-1">{{ t("teamRotations.summary.dps") }}</div>
          <div class="text-sm opacity-70">{{ t("teamRotations.summary.setDuration") }}</div>
        </template>
      </div>
      <div class="card bg-base-200 p-3" data-test-team-rotation-summary-strongest-hit>
        <div class="text-xs opacity-70 mb-1">{{ t("rotations.strongestHit") }}</div>
        <div class="text-sm">{{ t("teamRotations.damageNormal", { n: formatInt(displayDamage(strongestHit.normal)) }) }}</div>
        <div class="text-sm">{{ t("teamRotations.damageAverage", { n: formatInt(displayDamage(strongestHit.avg)) }) }}</div>
        <div class="text-sm">{{ t("teamRotations.damageCrit", { n: formatInt(displayDamage(strongestHit.crit)) }) }}</div>
        <div v-if="strongestHit.strongestAction" class="text-xs opacity-60 mt-1 truncate">
          {{ displayName(strongestHit.strongestAction.characterId) }} —
          {{ kitAttack(strongestHit.strongestAction.characterId, strongestHit.strongestAction.attack.key, strongestHit.strongestAction.attack.label) }}
        </div>
      </div>
      <div v-if="result.total.healing" class="card bg-base-200 p-3">
        <div class="text-xs opacity-70 mb-1">{{ t("results.totalHealing") }}</div>
        <div class="text-sm">{{ formatInt(displayDamage(result.total.healing)) }}</div>
      </div>
      <div v-if="result.total.shield" class="card bg-base-200 p-3">
        <div class="text-xs opacity-70 mb-1">{{ t("results.totalShield") }}</div>
        <div class="text-sm">{{ formatInt(displayDamage(result.total.shield)) }}</div>
      </div>
    </div>

    <div class="flex items-center justify-end gap-2 mb-2">
      <span class="text-xs opacity-70">{{ t("teamRotations.summary.chartDamage") }}</span>
      <div class="join" data-test-team-rotation-summary-chart-metric>
        <button
          v-for="option in CHART_DAMAGE_METRIC_OPTIONS"
          :key="option.value"
          type="button"
          class="btn btn-xs join-item"
          :class="{ 'btn-primary': damageMetric === option.value }"
          :data-test-team-rotation-summary-chart-metric-option="option.value"
          @click="damageMetric = option.value">
          {{ option.label }}
        </button>
      </div>
    </div>

    <p v-if="frameTimeline" class="text-xs opacity-70 mb-2" data-test-team-rotation-summary-frame-timeline>
      {{ t("teamRotations.summary.framesNote") }}
      <FrameDataNote :missing="frameTimeline.timing.missing.length" />
    </p>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <div class="card bg-base-200 p-4">
        <h3 class="font-semibold mb-2">{{ t("teamRotations.summary.damageOverTime") }}</h3>
        <TeamRotationTimelineChart :points="timeline" :duration="chartDuration" />
      </div>
      <div class="card bg-base-200 p-4">
        <h3 class="font-semibold mb-2">{{ t("teamRotations.summary.damageOverTimeByCharacter") }}</h3>
        <TeamRotationCharacterTimelineChart :points="timeline" :metric="damageMetric" />
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <div class="card bg-base-200 p-4">
        <h3 class="font-semibold mb-2">{{ t("teamRotations.summary.damageByCharacter") }}</h3>
        <TeamRotationDamageChart :per-character="result.perCharacter" :metric="damageMetric" />
      </div>
      <div class="card bg-base-200 p-4">
        <h3 class="font-semibold mb-2">{{ t("teamRotations.summary.cumulativeByCharacter") }}</h3>
        <TeamRotationCumulativeDamageChart :points="timeline" :metric="damageMetric" />
      </div>
    </div>

    <div
      class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
      data-test-team-rotation-summary-characters>
      <template v-for="slot in [0, 1, 2]" :key="slot">
        <div
          v-if="team.characterIds[slot]"
          class="card bg-base-100 p-4"
          :data-test-team-rotation-summary-character="slot">
          <div class="flex items-center gap-3 mb-3">
            <div
              class="size-12 rounded-full bg-cover bg-center border shrink-0"
              :style="{ backgroundImage: `url(${characterImage(team.characterIds[slot]!)})` }"></div>
            <div class="font-semibold truncate">{{ displayName(team.characterIds[slot]!) }}</div>
          </div>

          <CalculatorWeaponCard
            v-if="weaponInfoForSlot[slot]"
            class="mb-3"
            :name="weaponDisplayName(weaponInfoForSlot[slot]!.nameKey, weaponInfoForSlot[slot]!.name)"
            :name-key="weaponInfoForSlot[slot]!.nameKey"
            :rarity="weaponInfoForSlot[slot]!.rarity">
            <div class="text-sm opacity-70">
              {{ t("teamRotations.summary.refinement", { n: weaponInfoForSlot[slot]!.refinement }) }}
            </div>
          </CalculatorWeaponCard>

          <div v-if="slotStats[slot]" class="grid grid-cols-3 gap-x-2 gap-y-1 text-sm">
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="hp">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png" class="size-4" />
              <span>{{ formatInt(slotStats[slot]!.totalHp) }}</span>
            </div>
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="def">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/def.png" class="size-4" />
              <span>{{ formatInt(slotStats[slot]!.totalDef) }}</span>
            </div>
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="atk">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" class="size-4" />
              <span>{{ formatInt(slotStats[slot]!.totalAtk) }}</span>
            </div>
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="critRate">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png" class="size-4" />
              <span>{{ formatPercent(slotStats[slot]!.critRate) }}</span>
            </div>
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="critDMG">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png" class="size-4" />
              <span>{{ formatPercent(slotStats[slot]!.critDMG) }}</span>
            </div>
            <div class="flex items-center gap-1" data-test-team-rotation-summary-slot-stat="energyRegen">
              <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png" class="size-4" />
              <span>{{ formatPercent(slotStats[slot]!.energyRegen) }}</span>
            </div>
          </div>
        </div>
      </template>
    </div>

    <div class="card bg-base-200 p-4" data-test-team-rotation-summary-enemy>
      <h3 class="font-semibold mb-2">{{ t("teamRotations.summary.enemy") }}</h3>
      <div class="flex items-center gap-4">
        <figure
          v-if="selectedEnemyEntry"
          class="w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-base-300">
          <img :src="selectedEnemyEntry.imageUrl" :alt="enemyDisplayName(team.enemyConfig?.enemyBrowserKey, selectedEnemyEntry.name)" class="w-full h-full object-cover" />
        </figure>
        <div class="text-sm">
          <div v-if="selectedEnemyEntry" class="font-semibold">{{ enemyDisplayName(team.enemyConfig?.enemyBrowserKey, selectedEnemyEntry.name) }}</div>
          <div>{{ t("teamRotations.enemy.lv", { n: team.enemyConfig?.enemyLevel ?? 90 }) }}</div>
          <div v-if="enemyBaseDef !== DEFAULT_ENEMY_BASE_DEF" data-test-team-rotation-summary-defense-level>
            {{ t("enemy.defenseLevel.withBase", { n: getDefenseLevel(enemyBaseDef), def: enemyBaseDef }) }}
          </div>
          <template v-if="team.enemyConfig?.enemyResistByElement && teamElements.length">
            <div
              v-for="element in teamElements"
              :key="element"
              :data-test-team-rotation-summary-element-resist="element">
              {{ t("teamRotations.summary.elementResist", { element: elementText(element), pct: Math.round(resolveEnemyResistForElement(team.enemyConfig, element) * 100) }) }}
            </div>
          </template>
          <div v-else>{{ t("teamRotations.summary.resist", { pct: Math.round((team.enemyConfig?.enemyResist ?? 0.1) * 100) }) }}</div>
          <div>{{ echoClassText(team.enemyConfig?.enemyType ?? "Calamity") }}</div>
          <div v-if="team.enemyConfig?.havocBaneStacks">
            {{ t("teamRotations.summary.havocBaneStacks", { n: team.enemyConfig.havocBaneStacks }) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DEFAULT_ENEMY_BASE_DEF } from "@wutheringtools/formulas";
import { getDefenseLevel, resolveEnemyBaseDef } from "../enemies/defenseLevel";
import { formatInt, formatPercent } from "../i18n/formatNumber";
import { dpsReadingText, echoClassText, elementText } from "../i18n/ui/labels";
import { enemyDisplayName } from "../i18n/displayNames";
import { useUiText } from "../i18n/ui";
import { weaponDisplayName } from "../i18n/displayNames";
import { kitAttack } from "../i18n/kitText";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useTeamRotationsStore } from "../stores/teamRotations";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { useSettingsStore } from "../stores/settings";
import { rotationLength, type RotationTiming } from "../calculator/rotationTiming";
import FrameDataNote from "./FrameDataNote.vue";
import { getWeaponByName } from "../weapons/weapons";
import enemiesCatalog, { type Enemy } from "../enemies/index";
import { displayDamage } from "../utils/numbers";
import {
  CHART_DAMAGE_METRIC_OPTIONS,
  resolveChartDamageMetric,
  type ChartDamageMetric,
} from "../utils/chartPreferences";
import {
  buildCharacterCalculationContext,
  resolveEnemyResistForElement,
  type CharacterCalculationContext,
  type TeamEnemyConfig,
} from "../calculator/buildCharacterContext";
import {
  calcTeamRotationDamage,
  calcStrongestHit,
  calcRotationTimeline,
  calcFrameTimeline,
  frameTimelineDuration,
  rotationDpsReadings,
  type TeamRotationActionResult,
  type TeamRotationCharacterResult,
  type TimelinePoint,
} from "../calculator/teamRotation";
import { resolveCharactersForBuild } from "../calculator/buildOverride";
import CalculatorWeaponCard from "./CalculatorWeaponCard.vue";
import TeamRotationTimelineChart from "./TeamRotationTimelineChart.vue";
import TeamRotationCharacterTimelineChart from "./TeamRotationCharacterTimelineChart.vue";
import TeamRotationDamageChart from "./TeamRotationDamageChart.vue";
import TeamRotationCumulativeDamageChart from "./TeamRotationCumulativeDamageChart.vue";

const { t } = useUiText();

const props = defineProps<{ teamId: string }>();
const emit = defineEmits<{ back: [] }>();

const teamRotationsStore = useTeamRotationsStore();
const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const inventoryStore = useInventoryStore();
const { echoes: inventoryEchoes } = storeToRefs(inventoryStore);
const settingsStore = useSettingsStore();
const { config } = storeToRefs(settingsStore);

const damageMetric = ref<ChartDamageMetric>(
  resolveChartDamageMetric((config.value as { chartDamageMetric?: ChartDamageMetric })?.chartDamageMetric),
);

const team = computed(() => teamRotationsStore.getTeamById(props.teamId));
const enemyBaseDef = computed(() => resolveEnemyBaseDef(team.value?.enemyConfig?.enemyBaseDef));

function displayName(characterId: string) {
  return characterDisplayName(characterId);
}

function characterImage(characterId: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${characterId}.png`;
}

const slotContexts = ref<Record<number, CharacterCalculationContext | null>>({});

const teamElements = computed(() => {
  const elements = [0, 1, 2]
    .map((slot) => (slotContexts.value[slot]?.chosenChar as { basic?: { element?: string } } | undefined)?.basic?.element)
    .filter((element): element is string => !!element);
  return [...new Set(elements)];
});
const result = ref<{
  perCharacter: Record<string, TeamRotationCharacterResult>;
  actionResults: TeamRotationActionResult[];
  total: { normalDamage: number | null; avgDamage: number | null; critDamage: number | null; healing: number | null; shield: number | null };
  dps: { normal: number; avg: number; crit: number };
  timing: RotationTiming | null;
}>({
  perCharacter: {},
  actionResults: [],
  total: { normalDamage: 0, avgDamage: 0, critDamage: 0, healing: 0, shield: 0 },
  dps: { normal: 0, avg: 0, crit: 0 },
  timing: null,
});

const strongestHit = computed(() => calcStrongestHit(result.value.actionResults));

// Frame data (ADR 0048), when the team has any: DPS readings, and the charts'
// timeline.
const frameTiming = computed(() => {
  const timing = result.value.timing;
  return timing && timing.gameFrames > 0 ? timing : null;
});
const frameLength = computed(() => (frameTiming.value ? rotationLength(frameTiming.value) : null));
const dpsReadings = computed(() =>
  rotationDpsReadings(result.value.total, team.value?.duration ?? null, frameLength.value),
);

const frameTimeline = computed(() => {
  const timing = frameTiming.value;
  if (!timing) return null;
  const points = calcFrameTimeline(result.value.actionResults, timing);
  return { timing, points, duration: frameTimelineDuration(timing, points) };
});
const timeline = computed<TimelinePoint[]>(
  () => frameTimeline.value?.points ?? calcRotationTimeline(result.value.actionResults, team.value?.duration ?? null),
);
const chartDuration = computed(() => frameTimeline.value?.duration ?? team.value?.duration ?? null);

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
          energyRegen: ctx.finalStats.energyRegen * 100,
        }
      : null;
  }
  return stats;
});

interface WeaponSummary {
  name: string;
  nameKey: string;
  rarity: number | string;
  refinement: string;
}

const weaponInfoForSlot = ref<Record<number, WeaponSummary | null>>({});

const selectedEnemyEntry = computed((): Enemy | null => {
  const key = team.value?.enemyConfig?.enemyBrowserKey;
  if (!key) return null;
  return enemiesCatalog[key] ?? null;
});

let computeToken = 0;

async function recompute() {
  const t = team.value;
  if (!t) return;
  const token = ++computeToken;

  const enemyConfig: TeamEnemyConfig = { ...t.enemyConfig };

  // Each slot's characters map with its pinned build (if any) swapped in,
  // so the stat panel and weapon card match what the damage calc uses.
  const slotCharacters: Record<number, Record<string, any>> = {};
  for (const slot of [0, 1, 2]) {
    const characterId = t.characterIds[slot];
    slotCharacters[slot] = characterId
      ? resolveCharactersForBuild(characters.value, characterId, t.buildIds?.[slot] ?? null)
      : characters.value;
  }

  const nextContexts: Record<number, CharacterCalculationContext | null> = {};
  await Promise.all(
    [0, 1, 2].map(async (slot) => {
      const characterId = t.characterIds[slot];
      nextContexts[slot] = characterId
        ? await buildCharacterCalculationContext(characterId, slotCharacters[slot], enemyConfig, inventoryEchoes.value)
        : null;
    }),
  );
  if (token !== computeToken) return;
  slotContexts.value = nextContexts;

  const nextWeaponInfo: Record<number, WeaponSummary | null> = {};
  await Promise.all(
    [0, 1, 2].map(async (slot) => {
      const characterId = t.characterIds[slot];
      const characterData = characterId ? slotCharacters[slot][characterId] : null;
      const weaponKey = characterData?.weapon ?? null;
      const weaponType = (nextContexts[slot]?.chosenChar as { basic?: { weapon?: string } } | undefined)
        ?.basic?.weapon;
      if (!characterId || !weaponKey || !weaponType) {
        nextWeaponInfo[slot] = null;
        return;
      }
      const weaponModule = await getWeaponByName(weaponType, weaponKey);
      nextWeaponInfo[slot] = weaponModule?.info
        ? {
            name: weaponModule.info.name,
            nameKey: weaponKey,
            rarity: weaponModule.info.rarity,
            refinement: characterData?.weapons?.[weaponKey]?.refinement ?? "1",
          }
        : null;
    }),
  );
  if (token !== computeToken) return;
  weaponInfoForSlot.value = nextWeaponInfo;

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

watch(team, () => void recompute(), { deep: true, immediate: true });
</script>
