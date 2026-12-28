<template>
  <Nav cur-page="transducer" :disable-mobile-nav="true"></Nav>
  <div class="w-full max-w-[1400px] px-4 py-6 md:px-6 lg:px-10 text-base-content flex flex-col gap-5" data-test-transducer-page>
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-bold">{{ t("echoes.transducer.page.title") }}</h1>
      <p class="text-sm opacity-70 max-w-3xl">{{ t("echoes.transducer.page.intro") }}</p>
    </div>

    <div class="grid items-start gap-4 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)_21rem]">
      <section class="rounded-xl border border-base-300 bg-base-100 p-4 flex flex-col gap-4 lg:row-span-2 xl:row-span-1">
        <h2 class="text-lg font-semibold">{{ t("echoes.transducer.page.yourEcho") }}</h2>
        <div role="tablist" class="tabs tabs-boxed grid grid-cols-2 items-stretch">
          <button
            v-for="tab in SOURCES"
            :key="tab.key"
            type="button"
            role="tab"
            class="tab h-auto min-h-8 leading-tight px-1.5 text-sm"
            :class="{ 'tab-active': source === tab.key }"
            :aria-selected="source === tab.key"
            :data-test-transducer-source="tab.key"
            @click="setSource(tab.key)">
            {{ t(tab.label) }}
          </button>
        </div>
        <TransducerEchoMaker v-if="source === 'draft'" :draft="draft" />
        <TransducerInventoryEcho v-else :selected-id="inventoryEchoId" @select="selectEcho" />
      </section>

      <section class="rounded-xl border border-base-300 bg-base-100 p-4 flex flex-col gap-4 min-w-0">
        <h2 class="text-lg font-semibold">{{ t(isSaving ? "echoes.transducer.saveTitle" : "echoes.transducer.reroll") }}</h2>
        <p v-if="!session.current.length" class="text-sm opacity-70" data-test-transducer-pick-one>
          {{ t("echoes.transducer.page.pickOne") }}
        </p>
        <TransducerSaveStep
          v-else-if="isSaving"
          :substats="session.result"
          :equipped-on="session.equippedOn"
          :echo-locked="session.isEchoLocked"
          @back="isSaving = false"
          @save="saveInventoryEcho" />
        <template v-else>
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="font-bold truncate" data-test-transducer-echo-name>{{ session.echoName }}</div>
              <div class="text-xs opacity-70">
                {{ echoStatText(session.stat) }} {{ formatPlain(session.mainStatValue) }}%
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="text-xl font-bold tabular-nums leading-tight" data-test-transducer-spent>
                {{ formatNumber(session.spent) }}
              </div>
              <div class="text-xs opacity-70">{{ t("echoes.transducer.used") }}</div>
            </div>
          </div>
          <TransducerRerollPanel
            :current="session.current"
            :rolled="session.rolled"
            :locked="session.locked"
            :cost="session.cost"
            @toggle-lock="session.toggleLock"
            @reroll="session.reroll"
            @keep="session.keepRoll" />
          <div class="flex flex-wrap justify-between gap-2 border-t border-base-300 pt-3">
            <button type="button" class="btn btn-ghost" data-test-transducer-start-over @click="session.startOver">
              {{ t("echoes.transducer.startOver") }}
            </button>
            <button
              v-if="source === 'draft'"
              type="button"
              class="btn btn-outline"
              data-test-transducer-save-draft
              @click="saveDraft">
              {{ t("echoes.transducer.page.saveToInventory") }}
            </button>
            <button
              v-else
              type="button"
              class="btn btn-outline"
              :disabled="!session.hasChanges"
              data-test-transducer-save
              @click="isSaving = true">
              {{ t("echoes.transducer.save") }}
            </button>
          </div>
        </template>
      </section>

      <section class="rounded-xl border border-base-300 bg-base-100 p-4 flex flex-col gap-4 min-w-0 lg:col-start-2 xl:col-start-auto">
        <h2 class="text-lg font-semibold">{{ t("echoes.transducer.goalTab") }}</h2>
        <TransducerGoalPanel v-if="session.current.length" :current="session.current" />
        <p v-else class="text-sm opacity-70">{{ t("echoes.transducer.page.pickOne") }}</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
// The Transducer simulator as its own page (ADR 0072): an echo from the
// inventory or a made-up one, with the same panels as TransducerDialog.
import { computed, reactive, ref, watch } from "vue";
import { useDocumentTitle } from "../composables/useDocumentTitle";
import type { DraftEcho, EchoEditTarget } from "../composables/useEchoEditFields";
import { useToast } from "../composables/useToast";
import { useTransducer } from "../composables/useTransducer";
import { randomSubstats, substatFields } from "../echoes/transducer";
import { formatNumber, formatPlain } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { echoStatText } from "../i18n/ui/labels";
import Nav from "../components/navigation/Nav.vue";
import TransducerInventoryEcho from "../components/TransducerInventoryEcho.vue";
import TransducerEchoMaker from "../components/TransducerEchoMaker.vue";
import TransducerGoalPanel from "../components/TransducerGoalPanel.vue";
import TransducerRerollPanel from "../components/TransducerRerollPanel.vue";
import TransducerSaveStep from "../components/TransducerSaveStep.vue";

const { t } = useUiText();
const { showToast } = useToast();

defineOptions({ name: "TransducerView" });

useDocumentTitle(
  "Transducer simulator — Wuthering Waves Calculator & Optimizer",
  "Reroll a Wuthering Waves echo's substats with simulated Transducers, and see how many it takes to get the ones you want.",
);

const SOURCES = [
  { key: "inventory", label: "echoes.transducer.page.fromInventory" },
  { key: "draft", label: "echoes.transducer.page.makeOne" },
] as const;
type Source = (typeof SOURCES)[number]["key"];

const source = ref<Source>("draft");
const isSaving = ref(false);

const draft = reactive<DraftEcho>({
  echo: "Jué",
  echoSet: "CelestialLight",
  rank: 5,
  stat: "CritRate",
  type: 4,
  ...substatFields(randomSubstats()),
});
const inventoryEchoId = ref<string | null>(null);

// One session each, so looking at the other tab doesn't lose a roll.
const draftTarget: EchoEditTarget = { context: "draft", draft };
const sessions = {
  draft: reactive(useTransducer(() => draftTarget)),
  inventory: reactive(useTransducer(() => ({ context: "inventory", echoId: inventoryEchoId.value }))),
};
const session = computed(() => sessions[source.value]);

// Editing the made-up substats starts over from them. The echo and main stat don't affect rolls.
watch(
  () => sessions.draft.slots.map((slot) => `${slot.type}:${slot.value}`).join(),
  () => sessions.draft.start(),
  { immediate: true, flush: "sync" },
);

function setSource(next: Source) {
  source.value = next;
  isSaving.value = false;
}

function selectEcho(echoId: string) {
  inventoryEchoId.value = echoId;
  isSaving.value = false;
  sessions.inventory.start();
}

function saveDraft() {
  sessions.draft.saveCopy();
  showToast(t("echoes.transducer.page.added"), "success");
}

function saveInventoryEcho(mode: "copy" | "replace") {
  if (mode === "copy") {
    sessions.inventory.saveCopy();
    showToast(t("echoes.transducer.copySaved"), "success");
  } else if (sessions.inventory.replaceOriginal()) {
    showToast(t("echoes.transducer.replaced"), "success");
    // The echo now has these substats, so the next session starts from them.
    sessions.inventory.start();
  } else {
    return;
  }
  isSaving.value = false;
}
</script>
