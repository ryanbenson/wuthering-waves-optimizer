<template>
  <div v-if="turn.role === 'user'" class="flex justify-end" data-test-agent-message="user">
    <div class="max-w-[85%] rounded-2xl rounded-br-sm bg-primary text-primary-content px-3 py-2 whitespace-pre-wrap break-words text-sm">
      {{ turn.text }}
    </div>
  </div>

  <div v-else class="flex flex-col gap-2" data-test-agent-message="assistant">
    <AgentStatusSteps :steps="turn.steps" :finished="!isRunning" />

    <!-- Markdown rendered with raw HTML disabled and links filtered (src/agent/markdown.ts). -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="turn.text" class="agent-markdown text-sm leading-relaxed break-words" data-test-agent-text v-html="html"></div>
    <div v-else-if="isRunning" class="flex gap-1 py-1" aria-label="Thinking">
      <span class="loading loading-dots loading-sm"></span>
    </div>

    <div v-if="cards.length" class="flex flex-col gap-2">
      <AgentCard
        v-for="(card, index) in cards"
        :key="`${card.kind}:${card.key}:${index}`"
        :card="card"
        :characters="characters"
        :inventory-echoes="inventoryEchoes"
        :character-key="characterKey" />
    </div>

    <p v-if="turn.status === 'done' && turn.unverified?.length" class="text-xs text-warning" data-test-agent-unverified>
      Couldn't verify: {{ turn.unverified.join(", ") }}. Check these in the calculator.
    </p>

    <p v-if="turn.status === 'done' && turn.truncated" class="text-xs text-base-content/60" data-test-agent-truncated>
      This answer hit the length limit. Ask about one part for more.
    </p>

    <p v-if="turn.status === 'stopped'" class="text-xs text-base-content/60">Stopped.</p>
    <div v-if="turn.status === 'error' && turn.error" role="alert" class="alert alert-warning py-2 text-sm" data-test-agent-error>
      <span>{{ turn.error.message }}</span>
      <RouterLink v-if="turn.error.code === 'unauthorized'" to="/login" class="btn btn-xs">Sign in again</RouterLink>
      <!-- Retrying the same message would hit the same limit. -->
      <button v-else-if="canRetry && !NO_RETRY.has(turn.error.code)" type="button" class="btn btn-xs" data-test-agent-retry @click="emit('retry')">Retry</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { isDrawable } from "../../agent/cards";
import { renderAgentMarkdown } from "../../agent/markdown";
import type { ChatTurn } from "../../composables/useAgentChat";
import AgentCard from "./AgentCard.vue";
import AgentStatusSteps from "./AgentStatusSteps.vue";
import type { AgentErrorCode } from "../../agent/protocol";

const NO_RETRY = new Set<AgentErrorCode>(["user_rate_limited", "budget_exceeded"]);

const props = defineProps<{
  turn: ChatTurn;
  canRetry: boolean;
  characters: Record<string, any>;
  inventoryEchoes: any[];
  characterKey: string | null;
}>();
const emit = defineEmits<{ retry: [] }>();

const isRunning = computed(() => props.turn.status === "pending" || props.turn.status === "streaming");
const html = computed(() => renderAgentMarkdown(props.turn.text));
const cards = computed(() =>
  props.turn.cards.filter((card) =>
    isDrawable(card, { characters: props.characters, inventoryEchoes: props.inventoryEchoes }, props.characterKey),
  ),
);
</script>

<style scoped>
.agent-markdown :deep(p) {
  margin: 0 0 0.5rem;
}
.agent-markdown :deep(p:last-child) {
  margin-bottom: 0;
}
.agent-markdown :deep(ul),
.agent-markdown :deep(ol) {
  margin: 0 0 0.5rem;
  padding-left: 1.25rem;
}
.agent-markdown :deep(ul) {
  list-style: disc;
}
.agent-markdown :deep(ol) {
  list-style: decimal;
}
.agent-markdown :deep(a) {
  text-decoration: underline;
}
.agent-markdown :deep(h1),
.agent-markdown :deep(h2),
.agent-markdown :deep(h3) {
  font-weight: 600;
  margin: 0.5rem 0 0.25rem;
}
.agent-markdown :deep(code) {
  font-size: 0.85em;
}
</style>
