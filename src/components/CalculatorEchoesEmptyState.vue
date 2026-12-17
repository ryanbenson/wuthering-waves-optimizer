<template>
  <div
    class="echoes-empty-state flex flex-col gap-4 rounded-lg border border-dashed border-primary/50 bg-base-100 p-4"
    data-test-echoes-empty-state>
    <div class="flex flex-col gap-1">
      <h4 class="text-sm font-semibold">{{ t("echoes.emptyState.title") }}</h4>
      <p class="text-xs opacity-70">
        {{ t("echoes.emptyState.hint") }}
      </p>
    </div>
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="btn btn-sm btn-primary"
        data-test-echoes-empty-import
        @click="emit('import')">
        {{ t("echoes.emptyState.import") }}
      </button>
      <button
        type="button"
        class="btn btn-sm"
        data-test-echoes-empty-inventory
        @click="emit('browse-inventory')">
        {{ t("echoes.emptyState.inventory") }}
      </button>
      <button
        v-if="savedPresetCount > 0"
        type="button"
        class="btn btn-sm"
        data-test-echoes-empty-saved-presets
        @click="emit('open-saved-presets')">
        {{ t("echoes.emptyState.savedPreset") }}
        <span class="badge badge-sm">{{ savedPresetCount }}</span>
      </button>
      <button
        v-if="communityPresetCount > 0"
        type="button"
        class="btn btn-sm"
        data-test-echoes-empty-community
        @click="emit('open-community-builds')">
        {{ t("echoes.emptyState.theorycrafter") }}
        <span class="badge badge-sm">{{ communityPresetCount }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";

const { t } = useUiText();
defineProps<{
  savedPresetCount: number;
  communityPresetCount: number;
}>();

const emit = defineEmits<{
  import: [];
  "browse-inventory": [];
  "open-saved-presets": [];
  "open-community-builds": [];
}>();
</script>
