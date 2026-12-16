<template>
  <h3 v-if="variant !== 'v3'" class="text-2xl font-bold mb-4">{{ t("settings.delete.title") }}</h3>

  <div :class="variant === 'v3' ? 'bg-base-200 rounded-xl p-4' : 'card card-bordered card-compact bg-base-100 shadow mb-2'">
    <div :class="variant === 'v3' ? 'flex flex-col gap-2' : 'card-body'">
      <h3 v-if="variant !== 'v3'" class="card-title">{{ t("settings.delete.title") }}</h3>
      <span v-else class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
        {{ t("nav.dangerZone") }}
      </span>
      <p :class="{ 'text-sm opacity-70': variant === 'v3' }">{{ t("settings.delete.description") }}</p>
      <button @click="confirmDelete" class="btn btn-error" :class="{ 'btn-sm self-start': variant === 'v3' }">
        {{ t("settings.delete.button") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { useToast } from "../composables/useToast";
import { useConfirm } from "../composables/useConfirm";
import { clearAllUserData } from "../utils/settingsBackup";

const { t } = useUiText();

withDefaults(defineProps<{ variant?: "legacy" | "v3" }>(), {
  variant: "legacy",
});

const { showToast } = useToast();
const { confirm } = useConfirm();

/**
 * Confirms the deletion of user data
 */
async function confirmDelete() {
  const confirmed = await confirm(t("settings.delete.confirm"), {
    title: t("settings.delete.title"),
    confirmLabel: "Delete",
    variant: "error",
  });
  if (!confirmed) return;

  clearAllUserData();
  showToast(t("settings.toast.deleted"), "success");
  window.setTimeout(() => location.reload(), 1500);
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
