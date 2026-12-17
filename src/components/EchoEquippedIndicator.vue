<template>
  <span
    v-if="equippedBy.onActive"
    class="badge badge-sm badge-success badge-outline text-nowrap"
    :data-test-optimizer-result-echo-equipped="echoId"
    v-tooltip="t('echoes.alreadyEquippedTip')">
    {{ t("echoes.alreadyEquipped") }}
  </span>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { useEchoEquippedBy } from "../composables/useEchoEquippedBy";

const { t } = useUiText();

const props = defineProps<{
  echoId: string | null | undefined;
}>();

const equippedBy = useEchoEquippedBy(() => props.echoId);
</script>
