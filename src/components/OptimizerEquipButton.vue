<template>
  <div
    v-if="pending"
    class="flex flex-wrap items-center justify-end gap-2"
    data-test-loadout-equip-pending>
    <span class="text-xs opacity-70" aria-live="polite">{{ t("optimizer.equip.equipping") }}</span>
    <button
      type="button"
      class="btn btn-sm btn-outline relative overflow-hidden"
      :style="{ '--equip-delay': `${delayMs}ms` }"
      v-tooltip="t('optimizer.equip.stopTip')"
      v-bind="dataTestAttrs"
      data-test-loadout-equip-cancel
      @click="cancel">
      <span
        class="optimizer-equip-drain absolute inset-0 bg-primary/30 origin-left"
        aria-hidden="true"></span>
      <span class="relative">{{ t("common.cancel") }}</span>
    </button>
  </div>
  <div v-else-if="isEquipped" class="flex flex-wrap items-center justify-end gap-2">
    <button
      v-if="hasBuffChanges"
      type="button"
      class="btn btn-sm btn-outline"
      v-tooltip="t('optimizer.equip.syncTip')"
      @click="syncBuffs"
      data-test-loadout-sync-buffs>
      {{ t("optimizer.equip.sync") }}
    </button>
    <span v-tooltip="t('optimizer.equip.equippedTip')">
      <button
        type="button"
        class="btn btn-primary btn-sm"
        disabled
        v-bind="dataTestAttrs"
        data-test-loadout-equipped>
        {{ t("optimizer.equip.equipped") }}
      </button>
    </span>
  </div>
  <button
    v-else
    type="button"
    class="btn btn-primary btn-sm"
    v-bind="dataTestAttrs"
    @click="equip">
    {{ label }}
  </button>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { computed, watch } from "vue";
import type { LoadoutEcho } from "../calculator/syncOptimizerBuffs";
import { useLoadoutEquipped } from "../composables/useEchoEquippedBy";
import { useOptimizerBuffSync } from "../composables/useOptimizerBuffSync";
import { useEquipOptimizerLoadout } from "../composables/useEquipOptimizerLoadout";
import { useDelayedLoadoutEquip } from "../composables/useDelayedLoadoutEquip";

const { t } = useUiText();

defineOptions({ name: "OptimizerEquipButton" });

/**
 * The equip control of an optimizer result (classic card and v3 spotlight).
 * Equip waits a few seconds showing Cancel before it changes the build
 * (issue #744); then it reads "Already equipped", with "Use optimizer buffs"
 * beside it when the build's buffs differ from the run's (issue #705).
 */
const props = defineProps<{
  character: string;
  loadout: LoadoutEcho[];
  /** The data-test attribute the button carries in every state, e.g. `data-test-optimizer-results-equip-btn`. */
  testAttr: string;
  label: string;
}>();

const dataTestAttrs = computed(() => ({ [props.testAttr]: "" }));

const loadoutEchoIds = computed(() => props.loadout.map((echo) => echo?.echoId));
const isEquipped = useLoadoutEquipped(loadoutEchoIds, () => props.character);
const { hasBuffChanges, syncBuffs } = useOptimizerBuffSync(
  () => props.character,
  () => props.loadout,
);
const { equipOptimizerLoadout } = useEquipOptimizerLoadout();
const { pending, delayMs, start, cancel, flush } = useDelayedLoadoutEquip();

function equip() {
  if (isEquipped.value) return;
  // Capture what was clicked: the card can be re-used for another result.
  const character = props.character;
  const loadout = props.loadout;
  start(() => equipOptimizerLoadout(character, loadout));
}

// The v3 spotlight shows another result in the same component: finish the
// clicked equip rather than leave a countdown on the wrong loadout.
watch(
  () => [props.character, props.loadout],
  () => flush(),
);
</script>

<style>
.optimizer-equip-drain {
  animation: optimizer-equip-drain var(--equip-delay, 3000ms) linear forwards;
}

@media (prefers-reduced-motion: reduce) {
  .optimizer-equip-drain {
    animation: none;
  }
}

@keyframes optimizer-equip-drain {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}
</style>
