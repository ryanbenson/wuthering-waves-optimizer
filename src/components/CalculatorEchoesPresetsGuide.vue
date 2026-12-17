<template>
  <AppModal
    ref="modalRef"
    :title="isV3 ? t('echoes.presets.howItWorks') : t('echoes.presetsHelp.titleClassic')"
    box-class="max-w-5xl"
    :lazy="false">
    <p class="mt-2">
      {{ t("echoes.presetsHelp.intro") }}
    </p>
    <p class="mt-2">
      <strong>{{ t("echoes.presetsHelp.importantLabel") }}</strong>
      {{ t("echoes.presetsHelp.importantBody") }}
    </p>
    <p class="mt-2">
      <strong>{{ t("echoes.presetsHelp.avoidLabel") }}</strong>
      {{ t("echoes.presetsHelp.avoidBody") }}
    </p>
    <h1 class="text-lg mt-4">{{ t("echoes.presetsHelp.managingTitle") }}</h1>
    <p v-if="isV3" class="mt-2">
      {{ t("echoes.presetsHelp.managingV3", { action: t("echoes.presets.menu.saveCurrent") }) }}
    </p>
    <p v-else class="mt-2">
      {{ t("echoes.presetsHelp.managingClassic") }}
    </p>
    <p class="mt-2">
      {{ t("echoes.presetsHelp.changes") }}
      <strong>{{ t("echoes.presetsHelp.changesStrong") }}</strong>
    </p>
    <p v-if="isV3" class="mt-2">
      {{ t("echoes.presetsHelp.removeV3") }}
    </p>
    <p v-else class="mt-2">
      {{ t("echoes.presetsHelp.removeClassic") }}
    </p>
    <p class="mt-2">
      {{ t("echoes.presetsHelp.inventoryNote") }}
    </p>
    <h1 class="text-lg mt-4">{{ t("echoes.presetsHelp.usingTitle") }}</h1>
    <template v-if="isV3">
      <p class="mt-2">
        {{
          t("echoes.presetsHelp.usingV3", {
            browse: t("echoes.presets.menu.browseAll"),
            mine: t("echoes.presets.mine"),
            community: t("echoes.presets.community"),
            apply: t("echoes.presets.apply"),
          })
        }}
      </p>
      <p class="mt-2">
        {{ t("echoes.presetsHelp.usingV3Note") }}
      </p>
    </template>
    <template v-else>
      <p class="mt-2">
        {{ t("echoes.presetsHelp.usingClassic", { apply: t("echoes.presets.apply") }) }}
      </p>
      <p class="mt-2">
        {{ t("echoes.presetsHelp.usingClassicNote") }}
      </p>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { computed, ref } from "vue";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

const settingsStore = useSettingsStore() as any;
const isV3 = computed(() => isV3UiEnabled(settingsStore));

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);

function triggerOpenModal() {
  modalRef.value?.triggerOpenModal();
}

function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });
</script>
