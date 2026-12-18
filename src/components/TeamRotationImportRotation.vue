<template>
  <AppModal
    ref="modalRef"
    :title="t('teamRotations.importRotation.title', { name: characterName })"
    box-class="max-w-lg"
    :lazy="false"
    :sheet="false"
    close-test-attr="data-test-team-rotation-import-cancel"
    data-test-team-rotation-import-modal
    @close="isOpen = false">
    <p class="py-1 text-sm opacity-80">
      {{ t("teamRotations.importRotation.intro") }}
    </p>

    <div class="flex flex-col gap-4 mt-2 max-h-[60vh] overflow-y-auto">
      <div>
        <h4 class="font-semibold text-sm mb-1">{{ t("teamRotations.importRotation.yours") }}</h4>
        <p v-if="!ownRotations.length" class="text-sm opacity-60">
          {{ t("teamRotations.importRotation.noneYours", { name: characterName }) }}
        </p>
        <div v-else class="flex flex-col gap-2">
          <div
            v-for="rotation in ownRotations"
            :key="rotation.id"
            class="card card-bordered card-compact bg-base-100"
            :data-test-team-rotation-import-own="rotation.id">
            <div class="card-body">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold truncate">{{ rotation.name }}</span>
                <span class="text-xs opacity-60 shrink-0">
                  {{ t("rotations.actions", { n: rotation.actions.length }, rotation.actions.length) }}
                </span>
              </div>
              <p v-if="rotation.description" class="text-xs opacity-70">{{ rotation.description }}</p>
              <div class="join self-end mt-1">
                <button
                  type="button"
                  class="btn btn-xs join-item"
                  data-test-team-rotation-import-append
                  @click="chooseSource(rotation.actions, 'append')">
                  {{ t("teamRotations.importRotation.append") }}
                </button>
                <button
                  type="button"
                  class="btn btn-xs btn-primary join-item"
                  data-test-team-rotation-import-overwrite
                  @click="chooseSource(rotation.actions, 'overwrite')">
                  {{ t("teamRotations.importRotation.overwrite") }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h4 class="font-semibold text-sm mb-1">{{ t("teamRotations.importRotation.presets") }}</h4>
        <p v-if="!presets.length" class="text-sm opacity-60">
          {{ t("rotations.presets.none", { name: characterName }) }}
        </p>
        <div v-else class="flex flex-col gap-2">
          <div
            v-for="preset in presets"
            :key="preset.name"
            class="card card-bordered card-compact bg-base-100"
            :data-test-team-rotation-import-preset="preset.name">
            <div class="card-body">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold truncate">{{ preset.name }}</span>
                <span class="text-xs opacity-60 shrink-0">
                  {{ t("rotations.actions", { n: preset.data.actions.length }, preset.data.actions.length) }}
                </span>
              </div>
              <p v-if="preset.description" class="text-xs opacity-70">{{ preset.description }}</p>
              <p v-if="preset.author" class="text-xs italic opacity-60">{{ t("rotations.presets.author", { name: preset.author }) }}</p>
              <div class="join self-end mt-1">
                <button
                  type="button"
                  class="btn btn-xs join-item"
                  data-test-team-rotation-import-append
                  @click="chooseSource(preset.data.actions, 'append')">
                  {{ t("teamRotations.importRotation.append") }}
                </button>
                <button
                  type="button"
                  class="btn btn-xs btn-primary join-item"
                  data-test-team-rotation-import-overwrite
                  @click="chooseSource(preset.data.actions, 'overwrite')">
                  {{ t("teamRotations.importRotation.overwrite") }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { ref, watch } from "vue";
import type { SourceRotationAction } from "../calculator/teamRotation";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

type RotationRow = {
  id?: string;
  name: string;
  description?: string | null;
  actions: SourceRotationAction[];
};

type RotationPreset = {
  name: string;
  description?: string;
  author?: string;
  data: RotationRow;
};

defineProps<{
  characterName: string;
  ownRotations: RotationRow[];
  presets: RotationPreset[];
}>();

const emit = defineEmits<{
  import: [actions: SourceRotationAction[], mode: "overwrite" | "append"];
}>();

const isOpen = defineModel<boolean>("open", { default: false });
const modalRef = ref<InstanceType<typeof AppModal> | null>(null);

watch(isOpen, (open) => {
  if (open) {
    modalRef.value?.triggerOpenModal();
  } else {
    modalRef.value?.triggerCloseModal();
  }
});

function chooseSource(actions: SourceRotationAction[], mode: "overwrite" | "append") {
  emit("import", actions, mode);
  isOpen.value = false;
}
</script>
