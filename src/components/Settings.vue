<template>
  <div class="import-export">
    <h1 class="text-2xl mb-4">{{ t("nav.settings") }}</h1>

    <!-- Main container switches from vertical to horizontal layout -->
    <div class="tab-group flex flex-col sm:flex-row w-full">
      <!-- Tabs switch from horizontal to vertical depending on screen -->
      <div
        role="tablist"
        class="relative flex flex-row sm:flex-col border-b border-base-300 sm:border-b-0">
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('preferences')"
          @click="setTab('preferences')"
          data-test-settings-preferences>
          {{ t("nav.preferences") }}
        </a>
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('export')"
          @click="setTab('export')"
          data-test-settings-export>
          {{ t("settings.export") }}
        </a>
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('import')"
          @click="setTab('import')"
          data-test-settings-import>
          {{ t("settings.import") }}
        </a>
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('wavescan')"
          @click="setTab('wavescan')"
          data-test-settings-wavescan>
          {{ t("nav.wavescan") }}
        </a>
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('advanced')"
          @click="setTab('advanced')"
          data-test-settings-advanced>
          {{ t("settings.advanced") }}
        </a>
        <a
          href="#"
          class="tab-link text-base-content px-4 py-2"
          :class="getActiveClasses('labs')"
          @click="setTab('labs')"
          data-test-settings-labs>
          {{ t("nav.labs") }}
        </a>
      </div>

      <!-- Content area switches from stacked (mobile) to right-aligned (sm+) -->
      <div class="import-export-content mt-8 sm:ml-12 sm:mt-0">
        <SettingsPreferences v-if="tab === 'preferences'" />
        <SettingsExport v-if="tab === 'export'" />
        <SettingsImport v-if="tab === 'import'" />
        <SettingsWavescan v-if="tab === 'wavescan'" />
        <SettingsDelete v-if="tab === 'advanced'" />
        <SettingsLabs v-if="tab === 'labs'" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { ref } from "vue";
import { useRoute } from "vue-router";
import SettingsDelete from "./SettingsDelete.vue";
import SettingsExport from "./SettingsExport.vue";
import SettingsImport from "./SettingsImport.vue";
import SettingsLabs from "./SettingsLabs.vue";
import SettingsPreferences from "./SettingsPreferences.vue";
import SettingsWavescan from "./SettingsWavescan.vue";

const { t } = useUiText();

type SettingsTab =
  | "preferences"
  | "export"
  | "import"
  | "wavescan"
  | "advanced"
  | "labs";

// /settings?section=wavescan (the Scanners page's import link) opens that tab.
const tab = ref<SettingsTab>(useRoute()?.query.section === "wavescan" ? "wavescan" : "preferences");

function setTab(next: SettingsTab) {
  tab.value = next;
}

function getActiveClasses(t: SettingsTab) {
  if (tab.value === t) {
    return `
          relative 
          before:content-[''] 
          before:absolute 
          before:left-0 
          before:top-auto 
          before:bottom-0 
          before:h-0.5 
          before:w-full 
          before:bg-primary

          sm:before:top-0 
          sm:before:bottom-0 
          sm:before:left-0 
          sm:before:w-0.5 
          sm:before:h-full 
          sm:before:bg-primary 
        `;
  }
  return "";
}
</script>
