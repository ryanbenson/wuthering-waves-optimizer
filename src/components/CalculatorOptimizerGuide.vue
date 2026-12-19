<template>
  <AppModal ref="modalRef" :title="t('guides.optimizer.title')" box-class="max-w-5xl" :lazy="false">
    <p class="mt-2">
      {{ t("guides.optimizer.intro") }}
    </p>
    <div class="mt-2">
      <strong>{{ t("guides.optimizer.importantLabel") }}</strong>
      <ul>
        <li>
          {{ t("guides.optimizer.inventory") }}
        </li>

        <li v-if="!isV3">
          {{ t("guides.optimizer.classicBonuses") }}
          <strong>{{ t("guides.optimizer.classicSoon") }}</strong>
        </li>

        <li>
          <template v-for="(part, i) in slowParts" :key="i">
            <strong v-if="part.slot === 'slow'">{{ t("guides.optimizer.slowStrong") }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </li>
      </ul>
    </div>
    <div class="mt-2">
      {{ t("guides.optimizer.howLabel") }}
      <ul>
        <li>
          {{ t("guides.optimizer.stepCharacter") }}
        </li>
        <li>
          {{ t("guides.optimizer.stepSettings") }}
        </li>
        <li>
          <template v-for="(part, i) in minimumParts" :key="i">
            <strong v-if="part.slot === 'minimum'">{{ t("guides.optimizer.minimumStrong") }}</strong>
            <em v-else-if="part.slot === 'all'">{{ t("guides.optimizer.minimumAll") }}</em>
            <template v-else>{{ part.text }}</template>
          </template>
        </li>
        <li>
          <template v-for="(part, i) in runParts" :key="i">
            <strong v-if="part.slot === 'button'">{{ isV3 ? t("optimizer.runBar.runOptimizer") : t("guides.optimizer.optimizeClassic") }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </li>
        <li>
          {{ t("guides.optimizer.stepResults") }}
        </li>
      </ul>
    </div>
    <div class="optimizer-images divide">
      <h3 class="text-lg mt-4">{{ t("guides.optimizer.example") }}</h3>
      <img
        src="https://ryanbenson.github.io/wuthering-waves-assets/wt-info/optimizer-guide-setup.png"
        :alt="t('guides.optimizer.imageSetup')"
        class="shadow rounded my-4 block info-image" />
      <img
        src="https://ryanbenson.github.io/wuthering-waves-assets/wt-info/optimizer-guide-results.png"
        :alt="t('guides.optimizer.imageResults')"
        class="shadow rounded my-4 block info-image" />
    </div>
    <p class="mt-2">
      <strong>{{ t("guides.optimizer.fillingTitle") }}</strong>
      <br />
      <template v-for="(part, i) in fillingParts" :key="i">
        <RouterLink v-if="part.slot === 'scanners'" to="/scanners" class="link link-primary">{{ t("guides.optimizer.scannersLink") }}</RouterLink>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>
    <p v-if="isV3" class="mt-2">
      <RouterLink to="/info/guides/best-loadout" class="link link-primary" data-test-optimizer-guide-full>
        {{ t("guides.optimizer.fullGuide") }}
      </RouterLink>
    </p>
  </AppModal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import AppModal from "./AppModal.vue";
import { useUiText } from "../i18n/ui";
import { messageParts } from "../i18n/ui/messageParts";

defineOptions({ name: "CalculatorOptimizerGuide" });

const { t } = useUiText();
const slowParts = computed(() => messageParts((values) => t("guides.optimizer.slow", values), ["slow"]));
const minimumParts = computed(() => messageParts((values) => t("guides.optimizer.minimum", values), ["minimum", "all"]));
const runParts = computed(() => messageParts((values) => t("guides.optimizer.run", values), ["button"]));
const fillingParts = computed(() => messageParts((values) => t("guides.optimizer.filling", values), ["scanners"]));

const settingsStore = useSettingsStore() as any;
const isV3 = computed(() => isV3UiEnabled(settingsStore));

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);

function triggerOpenModal() {
  modalRef.value?.triggerOpenModal();
}

function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

defineExpose({
  triggerOpenModal,
  triggerCloseModal,
});
</script>

<style lang="scss" scoped>
ul {
  display: block;
  li {
    margin-left: 1.5rem;
    list-style-type: disc;
    margin-top: 0.25rem;
  }
}
.divide {
  border-bottom: 1px dotted oklch(var(--p));
  padding-bottom: 1rem;
  margin-bottom: 1rem;
}
.info-image {
  margin-left: auto;
  margin-right: auto;
}
</style>
