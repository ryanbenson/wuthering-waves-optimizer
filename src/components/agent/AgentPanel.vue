<template>
  <!-- The private build assistant (ADR 0065): a side panel that leaves the app usable
       beside it on wide screens and covers it on phones. Not modal, so no overlay. -->
  <aside
    v-if="canUse && isOpen"
    class="agent-panel fixed inset-y-0 right-0 z-[60] w-full sm:w-[420px] bg-base-100 text-base-content border-l border-base-300 shadow-2xl flex flex-col"
    aria-labelledby="agent-panel-title"
    data-test-agent-panel
    @keydown.esc="close">
    <header class="flex items-center gap-3 px-4 py-3 border-b border-base-300">
      <NavIcon :icon="NAV_ICONS.assistant" class="size-5 text-primary" />
      <div class="min-w-0 flex-1">
        <h2 id="agent-panel-title" class="font-bold leading-tight">Build assistant</h2>
        <div v-if="characterKey" class="flex items-center gap-1.5 text-xs text-base-content/70" data-test-agent-character>
          <img :src="characterPortraitUrl(characterKey)" alt="" class="size-4 rounded-full bg-base-300 object-cover" />
          <span class="truncate">{{ characterName }} · Lv {{ characterLevel }}<template v-if="sequence !== null"> · S{{ sequence }}</template></span>
        </div>
        <div v-else class="text-xs text-base-content/70">Open a character to ask about their build</div>
      </div>
      <button
        type="button"
        class="btn btn-ghost btn-sm"
        :disabled="!turns.length"
        title="New chat"
        data-test-agent-new-chat
        @click="newChat">
        New chat
      </button>
      <button
        type="button"
        class="btn btn-ghost btn-sm btn-circle"
        aria-label="Close build assistant"
        data-test-agent-close
        @click="close">
        ✕
      </button>
    </header>

    <div ref="scroller" class="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4" aria-live="polite" data-test-agent-messages>
      <div v-if="!turns.length" class="flex flex-col gap-3 my-auto" data-test-agent-empty>
        <p class="text-sm text-base-content/80">
          Ask about <strong>{{ characterName ?? "your characters" }}</strong>: how they work, what to upgrade next, or which substat to roll for. Answers use
          your saved build and the calculator's numbers.
        </p>
        <div class="flex flex-col gap-2">
          <button
            v-for="question in starters"
            :key="question.text"
            type="button"
            class="btn btn-outline btn-sm justify-start text-left h-auto py-2 normal-case font-normal"
            data-test-agent-starter
            @click="askSuggested(question)">
            {{ question.text }}
          </button>
        </div>
        <p class="text-xs text-base-content/60">
          Read-only: it can't change your builds. Chats aren't saved, and it can make mistakes, so check anything important in the calculator.
        </p>
      </div>

      <AgentMessage
        v-for="turn in turns"
        :key="turn.id"
        :turn="turn"
        :can-retry="turn === lastTurn"
        :characters="characters"
        :inventory-echoes="inventoryEchoes"
        :character-key="characterKey"
        @retry="retry" />

      <!-- Follow-ups under the latest finished answer (#781): fixed questions, no model call. -->
      <div v-if="followUps.length" class="flex flex-col gap-2" aria-label="Suggested questions" role="group" data-test-agent-followups>
        <button
          v-for="question in followUps"
          :key="question.text"
          type="button"
          class="btn btn-outline btn-sm justify-start text-left h-auto py-2 normal-case font-normal"
          data-test-agent-followup
          @click="askSuggested(question)">
          {{ question.text }}
        </button>
      </div>
    </div>

    <footer class="border-t border-base-300 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col gap-2">
      <AgentComposer
        ref="composer"
        :running="running"
        :notice="remainingText"
        :placeholder="characterName ? `Ask about ${characterName}…` : 'Ask about your characters…'"
        @send="ask"
        @stop="stop" />
      <div v-if="totalUsage.requests" class="text-[11px] text-base-content/50 text-right" data-test-agent-usage>
        {{ formatTokens(totalUsage.inputTokens + totalUsage.outputTokens) }} tokens this chat<template v-if="totalUsage.costUsd !== null">
          · ≈ ${{ totalUsage.costUsd.toFixed(totalUsage.costUsd < 0.01 ? 4 : 2) }}</template
        >
      </div>
    </footer>
  </aside>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { buildAgentSnapshot, snapshotFingerprint, type SnapshotInputs } from "../../agent/snapshot";
import {
  NO_FOLLOW_UP_FACTS,
  pickFollowUps,
  starterQuestions,
  type FollowUpFacts,
  type SuggestedQuestion,
} from "../../agent/followUps";
import type { AgentSnapshot } from "../../agent/protocol";
import { characterPortraitUrl, getCharacterRosterDisplayName } from "../../characters/characters";
import { remainingNotice, useAgentChat } from "../../composables/useAgentChat";
import { useAgentPanel } from "../../composables/useAgentPanel";
import { useCharacterStore } from "../../stores/character";
import { useInventoryStore } from "../../stores/inventory";
import { useSettingsStore } from "../../stores/settings";
import NavIcon from "../navigation/NavIcon.vue";
import { NAV_ICONS } from "../navigation/navSections";
import AgentComposer from "./AgentComposer.vue";
import AgentMessage from "./AgentMessage.vue";

const { isOpen, canUse, close } = useAgentPanel();
const characterStore = useCharacterStore();
const inventoryStore = useInventoryStore();
const settingsStore = useSettingsStore();
const { characters, activeCharacter } = storeToRefs(characterStore);
const inventoryEchoes = computed<any[]>(() => (inventoryStore.echoes as any[]) ?? []);

const characterKey = computed<string | null>(() => {
  const key = activeCharacter.value;
  return key && characters.value?.[key] ? key : null;
});
const characterName = computed(() => (characterKey.value ? getCharacterRosterDisplayName(characterKey.value) : null));
const characterLevel = computed(() => (characterKey.value ? (characters.value[characterKey.value]?.characterLevel ?? "90") : null));

// The snapshot is rebuilt only when something it reads has changed (it runs the calculator).
let cached: { fingerprint: string; snapshot: AgentSnapshot } | null = null;
const sequence = ref<number | null>(null);
// What the latest snapshot can answer, for the follow-up questions.
const followUpFacts = ref<FollowUpFacts>(NO_FOLLOW_UP_FACTS);

function snapshotInputs(): SnapshotInputs {
  return {
    characterKey: characterKey.value,
    characters: characters.value ?? {},
    inventoryEchoes: inventoryEchoes.value,
    settingsConfig: (settingsStore as any).config ?? null,
    inventoryEquipped: (inventoryStore as any).equipped ?? null,
  };
}

async function buildSnapshot(): Promise<AgentSnapshot> {
  const inputs = snapshotInputs();
  const fingerprint = snapshotFingerprint(inputs);
  if (cached?.fingerprint !== fingerprint) {
    cached = { fingerprint, snapshot: await buildAgentSnapshot(inputs) };
  }
  const snapshot = cached.snapshot;
  sequence.value = snapshot.build?.sequence ?? null;
  followUpFacts.value = {
    hasRotationBreakdown: Boolean(snapshot.build?.rotation?.topAttacks?.length),
    hasSubstatRolls: snapshot.substatRolls.length > 0,
    nextSequence: snapshot.nextSequence?.sequence ?? null,
  };
  return snapshot;
}

watch(characterKey, () => {
  sequence.value = null;
  followUpFacts.value = NO_FOLLOW_UP_FACTS;
});

const { turns, running, totalUsage, remaining, send, stop, retry, reset } = useAgentChat({ fetchFn: (...args) => fetch(...args), buildSnapshot });
const remainingText = computed(() => remainingNotice(remaining.value));
const lastTurn = computed(() => turns.value[turns.value.length - 1]);

const suggestionCharacter = computed(() =>
  characterKey.value && characterName.value ? { key: characterKey.value, name: characterName.value } : null,
);
const starters = computed(() => starterQuestions(suggestionCharacter.value));

// Only under a finished answer: not while one runs, after an error (limits included) or a stop.
const followUps = computed(() => {
  const last = lastTurn.value;
  if (running.value || last?.role !== "assistant" || last.status !== "done" || !last.text.trim()) return [];
  const asked = turns.value.filter((t) => t.role === "user").map((t) => t.text);
  return pickFollowUps(suggestionCharacter.value, asked, followUpFacts.value);
});

const scroller = ref<HTMLElement | null>(null);
const composer = ref<InstanceType<typeof AgentComposer> | null>(null);

function ask(text: string) {
  void send(text);
}

function askSuggested(question: SuggestedQuestion) {
  void send(question.text, question.intent);
}

function newChat() {
  reset();
  composer.value?.focus();
}

function formatTokens(count: number): string {
  return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count);
}

// Follow the answer as it streams, unless the reader has scrolled up.
watch(
  () => {
    const last = lastTurn.value;
    return [turns.value.length, last?.text.length, last?.steps.length, last?.cards.length, last?.status];
  },
  async () => {
    const el = scroller.value;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    await nextTick();
    if (nearBottom || lastTurn.value?.role === "user" || lastTurn.value?.status === "pending") el.scrollTop = el.scrollHeight;
  },
);

// Focus goes to the composer on open and back to the opener on close.
let returnFocusTo: HTMLElement | null = null;
watch(
  () => canUse.value && isOpen.value,
  async (open) => {
    if (open) {
      returnFocusTo = document.activeElement as HTMLElement | null;
      await nextTick();
      composer.value?.focus();
    } else {
      returnFocusTo?.focus?.();
      returnFocusTo = null;
    }
  },
  { immediate: true },
);

// Signing out (or losing the grant) ends the conversation.
watch(canUse, (allowed) => {
  if (!allowed) {
    reset();
    close();
  }
});

onBeforeUnmount(() => stop());
</script>
