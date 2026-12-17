<template>
  <h3 class="text-2xl font-bold mb-4">{{ t("settings.overwriteTitle") }}</h3>

  <div class="card card-bordered card-compact bg-base-100 shadow mb-2">
    <div class="card-body">
      <h3 class="card-title">{{ t("settings.importFromText") }}</h3>
      <p>
        {{ t("settings.importTextDescription") }}
      </p>
      <textarea
        v-model="importedRawCharacterData"
        class="textarea textarea-bordered"
        data-test-import-raw-text></textarea>
      <button @click="importRawCharacterData" class="btn btn-error" data-test-import-raw-button>
        {{ t("settings.confirmImport") }}
      </button>
    </div>
  </div>

  <div class="card card-bordered card-compact bg-base-100 shadow mb-2">
    <div class="card-body">
      <h3 class="card-title">{{ t("settings.importFromFile") }}</h3>
      <p>{{ t("settings.importFileDescription") }}</p>
      <input
        type="file"
        @change="handleFileUpload"
        accept=".json"
        class="file-input file-input-bordered" />
      <textarea
        v-model="fileData"
        readonly
        class="textarea textarea-bordered"></textarea>
      <button @click="confirmUpload" class="btn btn-error">
        {{ t("settings.confirmOverwriteFile") }}
      </button>
    </div>
  </div>

  <h3 class="text-2xl font-bold mb-4">{{ t("settings.importEchoes") }}</h3>

  <div class="card card-bordered card-compact bg-base-100 shadow mb-2">
    <div class="card-body">
      <h3 class="card-title">{{ t("settings.importFromText") }}</h3>
      <p>
        {{ t("settings.importEchoesDescription") }}
      </p>
      <textarea
        v-model="importEchoesAddRawText"
        class="textarea textarea-bordered"
        data-test-import-raw-text-echoes></textarea>
      <button @click="importEchoesAddRaw" class="btn btn-primary" data-test-import-raw-echoes-button>
        {{ t("settings.confirmImportEchoes") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
/**
 * On import we apply pending transforms from meta.version, then mark current.
 * See src/utils/settingsBackup.ts for the shared import/export/version logic.
 */
import { ref } from "vue";
import { useInventoryStore } from "../stores/inventory";
import { useToast } from "../composables/useToast";
import {
  applyImportedDatabase,
  importEchoesFromRaw,
  isJsonString,
} from "../utils/settingsBackup";

const { t } = useUiText();

const { showToast } = useToast();

const importedRawCharacterData = ref("");
const importEchoesAddRawText = ref("");
const fileData = ref<string | null>(null);

const inventoryStore = useInventoryStore();

/**
 * Imports the raw character data through a given string in the input
 */
function importRawCharacterData() {
  if (!importedRawCharacterData.value) {
    return showToast(t("settings.toast.noData"), "error");
  }
  if (isJsonString(importedRawCharacterData.value) === false) {
    return showToast(t("settings.toast.invalid"), "error");
  }
  applyImportedDatabase(importedRawCharacterData.value);
  showToast(t("settings.toast.overwritten"), "success");
  importedRawCharacterData.value = "";
  window.setTimeout(() => location.reload(), 1500);
}

/**
 * Process the file and store the data
 */
function handleFileUpload(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (file && file.type === "application/json") {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        fileData.value = typeof data === "string" ? data : null;
      } catch {
        showToast(t("settings.toast.parseError"), "error");
        fileData.value = null;
      }
    };
    reader.readAsText(file);
  } else {
    showToast(t("settings.toast.invalidFile"), "error");
    fileData.value = null;
  }
}

/**
 * Confirms the file upload and overwrite the data
 */
function confirmUpload() {
  if (!fileData.value) {
    showToast(t("settings.toast.noData"), "error");
    return;
  }
  if (isJsonString(fileData.value) === false) {
    showToast(t("settings.toast.invalid"), "error");
    return;
  }
  applyImportedDatabase(fileData.value);
  showToast(t("settings.toast.overwritten"), "success");
  fileData.value = null;
  window.setTimeout(() => location.reload(), 1500);
}

async function importEchoesAddRaw() {
  try {
    const amount = await importEchoesFromRaw(
      importEchoesAddRawText.value,
      inventoryStore,
    );
    showToast(t("settings.toast.importedEchoes", { count: amount }, amount), "success");
  } catch (e) {
    showToast(`Failed to import echoes: ${e}`, "error");
  }
}
</script>

<style scoped lang="scss">
.actions {
  display: flex;
  gap: 2rem;

  @media (max-width: 660px) {
    flex-direction: column;
  }
}
textarea {
  min-width: 320px;
  min-height: 3rem;
  display: block;

  @media (max-width: 900px) {
    min-width: 240px;
  }
}
.notification {
  background: #045c04;
  border-radius: 6px;
  padding: 0.5rem 1rem;
  margin-bottom: 1rem;
  position: sticky;
  top: 0;
  left: 0;
  width: 100%;
  height: 1.5rem;

  &.notification--error {
    background: #890725;
  }
}
input[type="file"] {
  margin-bottom: 1rem;
}
.mb-1 {
  margin-bottom: 1rem;
}
</style>
