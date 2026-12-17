<template>
  <form class="flex flex-col gap-1" data-test-agent-composer @submit.prevent="submit">
    <div class="flex items-end gap-2">
      <label class="sr-only" for="agent-composer-input">Ask the build assistant</label>
      <textarea
        id="agent-composer-input"
        ref="input"
        v-model="text"
        rows="1"
        class="textarea textarea-bordered flex-1 resize-none leading-snug min-h-[2.75rem] max-h-40"
        :placeholder="placeholder"
        :maxlength="AGENT_MAX_MESSAGE_CHARS"
        data-test-agent-input
        @input="grow"
        @keydown.enter.exact.prevent="submit"></textarea>
      <button
        v-if="running"
        type="button"
        class="btn btn-square btn-outline"
        aria-label="Stop"
        title="Stop"
        data-test-agent-stop
        @click="emit('stop')">
        <span class="block size-3 bg-current rounded-sm" aria-hidden="true"></span>
      </button>
      <button
        v-else
        type="submit"
        class="btn btn-square btn-primary"
        aria-label="Send"
        title="Send"
        :disabled="!canSend"
        data-test-agent-send>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </div>
    <div class="flex justify-between text-[11px] text-base-content/60 px-1">
      <!-- One live region, so the warning is announced when it replaces the hint. -->
      <span
        aria-live="polite"
        :class="{ 'text-warning font-semibold': notice }"
        :data-test-agent-remaining="notice ? '' : undefined">{{ notice || "Enter to send · Shift+Enter for a new line" }}</span>
      <span :class="{ 'text-warning': text.length > AGENT_MAX_MESSAGE_CHARS * 0.9 }">{{ text.length }}/{{ AGENT_MAX_MESSAGE_CHARS }}</span>
    </div>
  </form>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { AGENT_MAX_MESSAGE_CHARS } from "../../agent/protocol";

/** `notice`: the "messages left" warning (#778); it replaces the keyboard hint. */
const props = defineProps<{ running: boolean; placeholder: string; notice?: string | null }>();
const emit = defineEmits<{ send: [text: string]; stop: [] }>();

const text = ref("");
const input = ref<HTMLTextAreaElement | null>(null);
const canSend = computed(() => !props.running && text.value.trim().length > 0);

function grow() {
  const el = input.value;
  if (!el) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight}px`;
}

function submit() {
  if (!canSend.value) return;
  emit("send", text.value);
  text.value = "";
  nextTick(grow);
}

defineExpose({ focus: () => input.value?.focus() });
</script>
