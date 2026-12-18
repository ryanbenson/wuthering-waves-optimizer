<template>
  <div class="flex gap-2" data-test-optimizer-result-stats>
    <table class="calculator__stats table table-xs table-zebra">
      <tbody>
        <tr
          class="stat-hp"
          :class="{
            'border border-primary': targetValue === 'totalHp',
          }">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png" />
          </td>
          <td>{{ statDisplayName("HP") }}</td>
          <td
            class="text-right"
            v-tooltip="{
              content: hpTooltipContent,
              html: true,
            }">
            {{ formatInt(finalStats.totalHp ?? 0) }}
            <template v-if="targetValue === 'totalHp'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
        <tr
          class="stat-atk"
          :class="{
            'border border-primary': targetValue === 'totalAtk',
          }">
          <td class="w-10">
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" />
          </td>
          <td>{{ statDisplayName("ATK") }}</td>
          <td
            class="text-right"
            v-tooltip="{
              content: atkTooltipContent,
              html: true,
            }">
            {{ formatInt(finalStats.totalAtk ?? 0) }}
            <template v-if="targetValue === 'totalAtk'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
        <tr
          class="stat-def"
          :class="{
            'border border-primary': targetValue === 'totalDef',
          }">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/def.png" />
          </td>
          <td>{{ statDisplayName("DEF") }}</td>
          <td
            class="text-right"
            v-tooltip="{
              content: defTooltipContent,
              html: true,
            }">
            {{ formatInt(finalStats.totalDef ?? 0) }}
            <template v-if="targetValue === 'totalDef'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
        <tr
          class="stat-cr"
          :class="{
            'border border-primary': targetValue === 'totalCritRate',
          }">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png" />
          </td>
          <td>{{ statDisplayName("Crit Rate") }}</td>
          <td class="text-right">
            {{ formatPercent((finalStats.totalCritRate ?? 0) * 100) }}
            <template v-if="targetValue === 'totalCritRate'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
        <tr
          class="stat-cd"
          :class="{
            'border border-primary': targetValue === 'totalCritDMG',
          }">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png" />
          </td>
          <td>{{ statDisplayName("Crit DMG") }}</td>
          <td class="text-right">
            {{ formatPercent((finalStats.totalCritDMG ?? 0) * 100) }}
            <template v-if="targetValue === 'totalCritDMG'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
        <tr
          class="stat-er"
          :class="{
            'border border-primary': targetValue === 'energyRegen',
          }">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png" />
          </td>
          <td>{{ statDisplayName("Energy Regen") }}</td>
          <td class="text-right">
            {{ formatPercent((finalStats.energyRegen ?? 0) * 100) }}
            <template v-if="targetValue === 'energyRegen'">
              <OptimizerTargetStatDelta v-if="targetDelta" :delta="targetDelta" />
            </template>
          </td>
        </tr>
      </tbody>
    </table>

    <table class="calculator__stats table table-xs table-zebra">
      <tbody>
        <tr class="stat-basic">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/basicatkdmgbonus.png" />
          </td>
          <td>{{ statDisplayName("Basic Attack DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.basicAttackDMGBonus ?? 0) }}
          </td>
        </tr>
        <tr class="stat-heavy">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/heavyatkdmgbonus.png" />
          </td>
          <td>{{ statDisplayName("Heavy Attack DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.heavyAttackDMGBonus ?? 0) }}
          </td>
        </tr>
        <tr class="stat-skill">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/skilldmgbonus.png" />
          </td>
          <td>{{ statDisplayName("Resonance Skill DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.resonanceSkillDMGBonus ?? 0) }}
          </td>
        </tr>
        <tr class="stat-liberation">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/liberationdmgbonus.png" />
          </td>
          <td>{{ statDisplayName("Resonance Liberation DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.resonanceLiberationDMGBonus ?? 0) }}
          </td>
        </tr>
        <tr class="stat-glacio" v-if="characterElement === 'Glacio'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/glaciodmgbonus.png"
              class="glacio--active" />
          </td>
          <td>{{ statDisplayName("Glacio DMG Bonus") }}</td>
          <td class="text-right">{{ formatPercent(finalStats.glacio ?? 0) }}</td>
        </tr>
        <tr class="stat-fusion" v-if="characterElement === 'Fusion'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/fusiondmgbonus.png"
              class="fusion--active" />
          </td>
          <td>{{ statDisplayName("Fusion DMG Bonus") }}</td>
          <td class="text-right">{{ formatPercent(finalStats.fusion ?? 0) }}</td>
        </tr>
        <tr class="stat-electro" v-if="characterElement === 'Electro'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/electrodmgbonus.png"
              class="electro--active" />
          </td>
          <td>{{ statDisplayName("Electro DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.electro ?? 0) }}
          </td>
        </tr>
        <tr class="stat-aero" v-if="characterElement === 'Aero'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/aerodmgbonus.png"
              class="aero--active" />
          </td>
          <td>{{ statDisplayName("Aero DMG Bonus") }}</td>
          <td class="text-right">{{ formatPercent(finalStats.aero ?? 0) }}</td>
        </tr>
        <tr class="stat-spectro" v-if="characterElement === 'Spectro'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/spectrodmgbonus.png"
              class="spectro--active" />
          </td>
          <td>{{ statDisplayName("Spectro DMG Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent(finalStats.spectro ?? 0) }}
          </td>
        </tr>
        <tr class="stat-havoc" v-if="characterElement === 'Havoc'">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/havocdmgbonus.png"
              class="havoc--active" />
          </td>
          <td>{{ statDisplayName("Havoc DMG Bonus") }}</td>
          <td class="text-right">{{ formatPercent(finalStats.havoc ?? 0) }}</td>
        </tr>
        <tr class="stat-healing">
          <td>
            <img
              src="https://ryanbenson.github.io/wuthering-waves-assets/images/healingbonus.png" />
          </td>
          <td>{{ statDisplayName("Healing Bonus") }}</td>
          <td class="text-right">
            {{ formatPercent((finalStats.healingBonus ?? 0) * 100) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import OptimizerTargetStatDelta from "./OptimizerTargetStatDelta.vue";
import { computed } from "vue";
import { formatInt, formatNumber, formatPercent } from "../i18n/formatNumber";
import { statDisplayName } from "../i18n/ui/labels";
import { getStatDeltas, statDeltaKeyForTarget, type CurrentStatParts } from "../utils/statDeltas";

defineOptions({ name: "CalculatorOptimizerResultStats" });

const props = defineProps<{
  finalStats: Record<string, number> & { totalCritDMG?: number };
  characterElement: string;
  targetValue: string;
  totalAtk: number;
  totalHp: number;
  totalDef: number;
  totalCritRate: number;
  totalCritDmg: number;
  energyRegen: number;
  /** The current build's %/flat HP, ATK and DEF pools; without them those rows skip the split. */
  currentStatParts?: CurrentStatParts | null;
}>();

const hpTooltipContent = computed(() => null);
const atkTooltipContent = computed(() => null);
const defTooltipContent = computed(() => null);

// The optimized-for stat's own change: the total vs now, then the stat
// itself (issue #746). Each row reads its own stat — this used to show the
// ATK change on every target row.
const targetDelta = computed(() => {
  const key = statDeltaKeyForTarget(props.targetValue);
  if (!key) return null;
  return getStatDeltas(props.finalStats, {
    ...(props.currentStatParts ?? {}),
    totalHp: props.totalHp,
    totalAtk: props.totalAtk,
    totalDef: props.totalDef,
    totalCritRate: props.totalCritRate,
    totalCritDMG: props.totalCritDmg,
    energyRegen: props.energyRegen,
  }, formatNumber)[key];
});
</script>
