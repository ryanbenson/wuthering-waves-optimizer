<template>
  <div class="flex flex-col gap-4">
    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
      <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
        {{ t("settings.backup") }}
      </div>
      <p class="text-sm opacity-70">
        {{ t("settings.backupDescription") }}
      </p>
      <div class="flex gap-2">
        <button
          @click="copyCharacterData"
          class="btn btn-sm btn-primary"
          data-test-settings-export-copy>
          {{ t("settings.copyToClipboard") }}
        </button>
        <button
          @click="downloadCharacterData"
          class="btn btn-sm btn-primary"
          data-test-settings-export-download>
          {{ t("settings.downloadJson") }}
        </button>
      </div>
    </div>

    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
      <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
        {{ t("settings.importEchoes") }}
      </div>
      <p class="text-sm opacity-70">
        {{ t("settings.importEchoesAddDescription") }}
      </p>
      <textarea
        v-model="importEchoesAddRawText"
        class="textarea textarea-bordered"
        data-test-import-raw-text-echoes></textarea>
      <button
        @click="importEchoesAddRaw"
        class="btn btn-sm btn-primary self-start"
        data-test-import-raw-echoes-button>
        {{ t("settings.importEchoes") }}
      </button>
    </div>

    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
          {{ t("settings.importOverwrite") }}
        </div>
      </div>
      <div role="alert" class="alert alert-warning py-2 text-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="h-5 w-5 shrink-0 stroke-current">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4m0 4h.01" />
        </svg>
        <span>{{ t("settings.overwriteWarning") }}</span>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="flex flex-col gap-2">
          <p class="text-sm opacity-70">{{ t("settings.pasteBackup") }}</p>
          <textarea
            v-model="importedRawCharacterData"
            class="textarea textarea-bordered"
            data-test-import-raw-text></textarea>
          <button
            @click="importRawCharacterData"
            class="btn btn-sm btn-error self-start"
            data-test-import-raw-button>
            {{ t("settings.overwriteFromText") }}
          </button>
        </div>

        <div class="flex flex-col gap-2">
          <p class="text-sm opacity-70">{{ t("settings.uploadBackup") }}</p>
          <input
            type="file"
            @change="handleFileUpload"
            accept=".json"
            class="file-input file-input-bordered file-input-sm"
            data-test-import-file-input />
          <textarea
            v-model="fileData"
            readonly
            class="textarea textarea-bordered"></textarea>
          <button
            @click="confirmUpload"
            class="btn btn-sm btn-error self-start"
            data-test-import-file-confirm>
            {{ t("settings.overwriteFromFile") }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
/**
 * v3.0 "Backup & Restore" panel — merges legacy's separate Export and
 * Import tabs into one, and adds an explicit warning banner above the
 * destructive overwrite-import controls (legacy has no such warning).
 * All data logic is shared with legacy via src/utils/settingsBackup.ts —
 * see docs/adr/0022-settings-page-redesign.md.
 */
import { ref } from "vue";
import { useInventoryStore } from "../stores/inventory";
import { useToast } from "../composables/useToast";
import { downloadBlob } from "../utils/downloadFile";
import {
  applyImportedDatabase,
  generateExportFilename,
  getExportData,
  importEchoesFromRaw,
  isJsonString,
} from "../utils/settingsBackup";

const { t } = useUiText();

const { showToast } = useToast();

const importedRawCharacterData = ref("");
const importEchoesAddRawText = ref("");
const fileData = ref<string | null>(null);

const inventoryStore = useInventoryStore();

function copyCharacterData() {
  const data = getExportData();
  navigator.clipboard.writeText(JSON.stringify(data));
  showToast(t("settings.toast.copied"), "success");
}

function downloadCharacterData() {
  const data = getExportData();
  downloadBlob(JSON.stringify(data), generateExportFilename());
  showToast(t("settings.toast.downloaded"), "success");
}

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
