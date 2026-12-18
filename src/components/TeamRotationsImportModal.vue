<template>
  <AppModal
    ref="modalRef"
    :title="t('teamRotations.importTeamModal.title')"
    box-class="max-w-lg"
    :lazy="false"
    :sheet="false"
    close-test-attr="data-test-team-rotations-import-cancel"
    data-test-team-rotations-import-modal
    @close="isOpen = false">
    <div data-test-team-rotations-import>
      <div class="flex flex-col gap-4">
        <div>
          <h4 class="font-semibold text-sm mb-1">{{ t("rotations.importModal.fromText") }}</h4>
          <p class="text-sm opacity-80">
            {{ t("teamRotations.importTeamModal.fromTextHint") }}
          </p>
          <textarea
            v-model="importText"
            class="textarea textarea-bordered w-full mt-2"
            rows="4"
            data-test-team-rotations-import-text></textarea>
          <button
            type="button"
            class="btn btn-primary btn-sm mt-2"
            data-test-team-rotations-import-text-button
            @click="handleImportFromText">
            {{ t("rotations.import") }}
          </button>
        </div>
        <div>
          <h4 class="font-semibold text-sm mb-1">{{ t("rotations.importModal.fromFile") }}</h4>
          <p class="text-sm opacity-80">{{ t("teamRotations.importTeamModal.fromFileHint") }}</p>
          <input
            type="file"
            accept=".json"
            class="file-input file-input-bordered file-input-sm w-full max-w-xs mt-2"
            data-test-team-rotations-import-file
            @change="handleImportFileSelected" />
        </div>
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { ref, watch } from "vue";
import { useToast } from "../composables/useToast";
import { parseTeamImportPayload, type TeamExportData } from "../teamRotations/exportImport";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

const emit = defineEmits<{
  import: [data: TeamExportData];
}>();

const isOpen = defineModel<boolean>("open", { default: false });
const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
const importText = ref("");
const { showToast } = useToast();

watch(isOpen, (open) => {
  if (open) {
    modalRef.value?.triggerOpenModal();
  } else {
    modalRef.value?.triggerCloseModal();
    importText.value = "";
  }
});

function handleImportFromText() {
  if (!importText.value.trim()) {
    showToast(t("teamRotations.importTeamModal.pasteFirst"), "error");
    return;
  }
  try {
    emit("import", parseTeamImportPayload(importText.value));
  } catch (e) {
    showToast(e instanceof Error ? e.message : t("teamRotations.importTeamModal.failed"), "error");
  }
}

function handleImportFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const raw = e.target?.result;
    if (typeof raw !== "string") {
      showToast(t("rotations.importModal.unreadable"), "error");
      return;
    }
    try {
      emit("import", parseTeamImportPayload(raw));
    } catch (err) {
      showToast(err instanceof Error ? err.message : t("teamRotations.importTeamModal.failed"), "error");
    }
  };
  reader.readAsText(file);
  input.value = "";
}
</script>
