<template>
  <div class="formula bg-base-200 p-2 rounded-md font-mono" data-test-defense-modifier-breakdown>
    <span class="text-secondary font-bold">{{ formatPercent(context.defenseModifier * 100, 10) }}</span>
    <template v-if="ignoresDef">
      <span data-test-defense-modifier-ignored> ({{ t("enemy.defenseLevel.ignoresDef") }})</span>
    </template>
    <template v-else>
      = (800 + 8 × <span class="text-primary">{{ formatPlain(context.charLevel) }}</span>
      ) / (800 + 8 × <span class="text-primary">{{ formatPlain(context.charLevel) }}</span>
      + <span class="text-primary">{{ formatPlain(context.enemyDef) }}</span>
      <template v-if="context.defIgnore !== undefined">
        × (1 - <span class="text-primary">{{ formatPercent(context.defIgnore * 100) }}</span>)
      </template>
      × (1 - <span class="text-primary">{{ formatPercent(context.defReduction * 100) }}</span>))
      <div class="mt-1" data-test-defense-modifier-enemy-def>
        {{ t("enemy.defenseLevel.enemyDef") }}
        <span class="text-secondary font-bold">{{ formatPlain(context.enemyDef) }}</span>
        = <span class="text-primary">{{ formatPlain(context.enemyBaseDef) }}</span>
        × (1 + 1% × (<span class="text-primary">{{ formatPlain(context.enemyLevel) }}</span> - 1)){{ t("enemy.defenseLevel.roundedDown") }}
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
/** The "Defense modifier" line of the damage breakdown, shared by every damage type that uses DEF. */
import { computed } from "vue";
import { formatPercent, formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";

const { t } = useUiText();

const props = defineProps<{
  /** A damage result's `totalDamageContext`. */
  context: Record<string, any>;
}>();

const ignoresDef = computed(() => props.context.defIgnore >= 1);
</script>
