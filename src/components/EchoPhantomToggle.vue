<template>
  <label
    v-if="hasPhantomSkin(echoKey)"
    class="inline-flex items-center gap-2 text-xs w-fit"
    :class="disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'"
    v-tooltip="t('echoes.phantomTip')">
    <input
      type="checkbox"
      class="toggle toggle-xs toggle-primary"
      :checked="isPhantomSkin(echoKey)"
      :disabled="disabled"
      data-test-echo-phantom-toggle
      @change="handleChange" />
    {{ t("echoes.phantom") }}
  </label>
</template>

<script setup lang="ts">
// Turns an echo's Phantom skin on or off (ADR 0071). Shows nothing for an
// echo without one. Shared by the v3 and classic echo editors.
import { useUiText } from "../i18n/ui";
import type { EchoEditTarget } from "../composables/useEchoEditFields";
import { useEchoSkin } from "../composables/useEchoSkin";
import { hasPhantomSkin, isPhantomSkin } from "../echoes/phantomSkins";

defineOptions({ name: "EchoPhantomToggle" });

const props = defineProps<{
  target: EchoEditTarget;
  echoKey: string | null | undefined;
  disabled?: boolean;
}>();

const { t } = useUiText();
const { setPhantomSkin } = useEchoSkin();

function handleChange(event: Event) {
  if (props.disabled || !props.echoKey) return;
  setPhantomSkin(props.target, props.echoKey, (event.target as HTMLInputElement).checked);
}
</script>
