<template>
  <AppModal
    ref="modalRef"
    :title="t(isSaving ? 'echoes.transducer.saveTitle' : 'echoes.transducer.title')"
    box-class="max-w-xl"
    close-test-attr="data-test-transducer-close">
    <div class="flex flex-col gap-4" data-test-transducer-dialog>
      <div v-if="!isSaving" role="tablist" class="tabs tabs-boxed grid grid-cols-2">
        <button
          v-for="tab in TABS"
          :key="tab.key"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'tab-active': activeTab === tab.key }"
          :aria-selected="activeTab === tab.key"
          :data-test-transducer-tab="tab.key"
          @click="activeTab = tab.key">
          {{ t(tab.label) }}
        </button>
      </div>
      <div class="flex items-center gap-3">
        <div
          class="size-14 shrink-0 rounded-full border-2 border-amber-300 bg-cover"
          :style="{ backgroundImage: `url(${echoImage})` }"></div>
        <div class="flex-1 min-w-0">
          <div class="font-bold truncate">{{ echoName }}</div>
          <div class="flex flex-wrap items-center gap-x-1.5 text-xs opacity-70">
            <img v-if="echoSet" :src="getEchoSetIcon(echoSet)" alt="" class="size-4 rounded-full" />
            <span v-if="echoSet">{{ setDisplayName(echoSet, getEchoSetLabelByType(echoSet)) }}</span>
            <span v-if="mainStatValue">{{ echoStatText(stat) }} {{ formatPlain(mainStatValue) }}%</span>
          </div>
        </div>
        <div class="text-right">
          <div class="text-xl font-bold tabular-nums leading-tight" data-test-transducer-spent>{{ formatNumber(spent) }}</div>
          <div class="text-xs opacity-70">{{ t("echoes.transducer.used") }}</div>
        </div>
      </div>

      <TransducerSaveStep
        v-if="isSaving"
        :substats="result"
        :equipped-on="equippedOn"
        :echo-locked="isEchoLocked"
        @back="isSaving = false"
        @save="handleSave" />
      <TransducerGoalPanel v-else-if="activeTab === 'goal'" :current="current" />
      <template v-else>
        <TransducerRerollPanel
          :current="current"
          :rolled="rolled"
          :locked="locked"
          :cost="cost"
          @toggle-lock="toggleLock"
          @reroll="reroll"
          @keep="keepRoll" />
        <div class="flex justify-between gap-2 border-t border-base-300 pt-3">
          <button type="button" class="btn btn-ghost" data-test-transducer-start-over @click="startOver">
            {{ t("echoes.transducer.startOver") }}
          </button>
          <button
            type="button"
            class="btn btn-outline"
            :disabled="!hasChanges"
            data-test-transducer-save
            @click="isSaving = true">
            {{ t("echoes.transducer.save") }}
          </button>
        </div>
      </template>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
// The "Reroll" button on finished 5★ echo tiles opens this: a Transducer
// simulator for that echo. See docs/adr/0072-transducer-simulator.md.
import { ref } from "vue";
import type { EchoEditTarget } from "../composables/useEchoEditFields";
import { useToast } from "../composables/useToast";
import { useTransducer } from "../composables/useTransducer";
import { getEchoSetLabelByType } from "../echoes/stats";
import { setDisplayName } from "../i18n/displayNames";
import { formatNumber, formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { echoStatText } from "../i18n/ui/labels";
import AppModal from "./AppModal.vue";
import TransducerGoalPanel from "./TransducerGoalPanel.vue";
import TransducerRerollPanel from "./TransducerRerollPanel.vue";
import TransducerSaveStep from "./TransducerSaveStep.vue";

const { t } = useUiText();
const { showToast } = useToast();

defineOptions({ name: "TransducerDialog" });

const props = defineProps<{ target: EchoEditTarget }>();

const {
  echoName,
  echoImage,
  echoSet,
  getEchoSetIcon,
  stat,
  mainStatValue,
  current,
  rolled,
  locked,
  spent,
  cost,
  result,
  hasChanges,
  isEchoLocked,
  equippedOn,
  start,
  startOver,
  toggleLock,
  reroll,
  keepRoll,
  saveCopy,
  replaceOriginal,
} = useTransducer(() => props.target);

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
const isSaving = ref(false);

const TABS = [
  { key: "reroll", label: "echoes.transducer.reroll" },
  { key: "goal", label: "echoes.transducer.goalTab" },
] as const;
const activeTab = ref<(typeof TABS)[number]["key"]>("reroll");

function open() {
  start();
  isSaving.value = false;
  activeTab.value = "reroll";
  modalRef.value?.triggerOpenModal();
}

function handleSave(mode: "copy" | "replace") {
  if (mode === "copy") {
    saveCopy();
    showToast(t("echoes.transducer.copySaved"), "success");
  } else if (replaceOriginal()) {
    showToast(t("echoes.transducer.replaced"), "success");
  } else {
    return;
  }
  modalRef.value?.triggerCloseModal();
}

defineExpose({ open });
</script>
