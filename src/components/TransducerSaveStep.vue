<template>
  <div class="flex flex-col gap-4" data-test-transducer-save-step>
    <div class="flex flex-col gap-1.5">
      <TransducerSubstat v-for="substat in substats" :key="substat[0]" :substat="substat" />
    </div>

    <fieldset class="flex flex-col gap-2">
      <legend class="sr-only">{{ t("echoes.transducer.saveTitle") }}</legend>
      <label
        class="flex items-start gap-3 rounded-lg border-2 p-3 cursor-pointer"
        :class="mode === 'copy' ? 'border-primary bg-primary/10' : 'border-base-300'">
        <input v-model="mode" type="radio" value="copy" class="radio radio-primary radio-sm mt-0.5" data-test-transducer-mode-copy />
        <span class="flex flex-col gap-0.5 text-sm">
          <span class="font-semibold">{{ t("echoes.transducer.copyTitle") }}</span>
          <span class="opacity-80">{{ t("echoes.transducer.copyBody") }}</span>
        </span>
      </label>
      <label
        class="flex items-start gap-3 rounded-lg border-2 p-3"
        :class="[
          mode === 'replace' ? 'border-primary bg-primary/10' : 'border-base-300',
          echoLocked ? 'cursor-not-allowed' : 'cursor-pointer',
        ]">
        <input
          v-model="mode"
          type="radio"
          value="replace"
          class="radio radio-primary radio-sm mt-0.5"
          :disabled="echoLocked"
          data-test-transducer-mode-replace />
        <span class="flex flex-col gap-0.5 text-sm">
          <span class="font-semibold" :class="{ 'opacity-60': echoLocked }">{{ t("echoes.transducer.replaceTitle") }}</span>
          <span v-if="echoLocked" class="opacity-80">{{ t("echoes.transducer.echoLocked") }}</span>
          <template v-else>
            <span class="opacity-80">{{ t("echoes.transducer.replaceBody") }}</span>
            <span v-if="equippedOn.length" class="font-semibold" data-test-transducer-equipped-on>
              {{ t("echoes.transducer.equippedOn", { names: equippedNames }) }}
            </span>
          </template>
        </span>
      </label>
    </fieldset>

    <div class="flex justify-end gap-2">
      <button type="button" class="btn btn-ghost" data-test-transducer-save-back @click="emit('back')">
        {{ t("common.back") }}
      </button>
      <button type="button" class="btn btn-primary" data-test-transducer-save-confirm @click="emit('save', mode)">
        {{ t(mode === "copy" ? "echoes.transducer.saveCopy" : "echoes.transducer.replaceAction") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// Where a reroll goes: a copy (the default), or over the original echo.
import { computed, ref } from "vue";
import type { EchoSubstat } from "../echoes/transducer";
import { characterDisplayName } from "../i18n/displayNames";
import { useUiText } from "../i18n/ui";
import { listText } from "../i18n/ui/labels";
import TransducerSubstat from "./TransducerSubstat.vue";

const { t } = useUiText();

defineOptions({ name: "TransducerSaveStep" });

const props = defineProps<{
  substats: EchoSubstat[];
  /** Characters wearing the original. */
  equippedOn: string[];
  /** Locked in the inventory, so it can't be replaced. */
  echoLocked: boolean;
}>();

const emit = defineEmits<{ back: []; save: [mode: "copy" | "replace"] }>();

const equippedNames = computed(() => listText(props.equippedOn.map((key) => characterDisplayName(key))));

const mode = ref<"copy" | "replace">("copy");
</script>
