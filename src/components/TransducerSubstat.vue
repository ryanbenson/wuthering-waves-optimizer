<template>
  <div class="transducer-substat min-w-0">
    <div
      class="transducer-substat__row flex items-center justify-between gap-2 h-full min-w-0 min-h-10 rounded-sm border-l-4 bg-base-200/60 px-2 py-1 text-sm"
      :class="[quality?.border ?? 'border-l-base-300', quality?.wash, { 'opacity-60': dimmed }]">
      <template v-if="substat">
        <span class="flex items-center gap-1.5 min-w-0" :class="quality?.text">
          <img :src="getSubStatIconByType(substat[0])" alt="" class="transducer-substat__icon size-4 shrink-0" />
          <span class="truncate" :title="echoStatText(substat[0])">{{ shortStatText(substat[0]) }}</span>
        </span>
        <span class="font-mono font-bold shrink-0" :class="quality?.text">{{ substatRollText(substat[0], substat[1]) }}</span>
      </template>
      <span v-else class="opacity-60">—</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { getSubstatRollQualityClasses } from "../composables/useEchoCardStats";
import { getSubStatIconByType } from "../echoes/stats";
import type { EchoSubstat } from "../echoes/transducer";
import { substatRollText } from "../i18n/ui/echoOdds";
import { echoStatText, shortStatText } from "../i18n/ui/labels";

defineOptions({ name: "TransducerSubstat" });

const props = defineProps<{
  /** null before the first reroll. */
  substat: EchoSubstat | null;
  dimmed?: boolean;
}>();

const quality = computed(() =>
  props.substat ? getSubstatRollQualityClasses(props.substat[0], props.substat[1]) : null,
);
</script>

<style scoped>
/* Narrow cells (phones, the page's three columns) stack the name over the value and drop the icon, so names fit. */
.transducer-substat {
  container-type: inline-size;
}
@container (max-width: 13rem) {
  .transducer-substat__row {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 0;
    min-height: 3rem;
  }
  .transducer-substat__icon {
    display: none;
  }
}

/* The icons are light glyphs; same light-theme fix as EchoCardSubstatList.vue. */
html[data-theme-style="light"] .transducer-substat__icon {
  filter: contrast(0);
}
</style>
