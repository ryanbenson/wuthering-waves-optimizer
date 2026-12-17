<template>
  <div class="formula bg-base-200 p-2 rounded-md font-mono" data-test-defense-modifier-breakdown>
    <span class="text-secondary font-bold">{{ displayPercentage(context.defenseModifier * 100, 10) }}</span>
    <template v-if="ignoresDef">
      <span data-test-defense-modifier-ignored> (Ignores DEF)</span>
    </template>
    <template v-else>
      = (800 + 8 × <span class="text-primary">{{ context.charLevel }}</span>
      ) / (800 + 8 × <span class="text-primary">{{ context.charLevel }}</span>
      + <span class="text-primary">{{ context.enemyDef }}</span>
      <template v-if="context.defIgnore !== undefined">
        × (1 - <span class="text-primary">{{ displayPercentage(context.defIgnore * 100) }}</span>)
      </template>
      × (1 - <span class="text-primary">{{ displayPercentage(context.defReduction * 100) }}</span>))
      <div class="mt-1" data-test-defense-modifier-enemy-def>
        Enemy DEF
        <span class="text-secondary font-bold">{{ context.enemyDef }}</span>
        = <span class="text-primary">{{ context.enemyBaseDef }}</span>
        × (1 + 1% × (<span class="text-primary">{{ context.enemyLevel }}</span> - 1)), rounded down
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
/** The "Defense modifier" line of the damage breakdown, shared by every damage type that uses DEF. */
import { computed } from "vue";
import { displayPercentage } from "../utils/numbers";

const props = defineProps<{
  /** A damage result's `totalDamageContext`. */
  context: Record<string, any>;
}>();

const ignoresDef = computed(() => props.context.defIgnore >= 1);
</script>
