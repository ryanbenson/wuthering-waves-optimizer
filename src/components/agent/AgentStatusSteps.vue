<template>
  <div v-if="steps.length" class="text-xs text-base-content/70" data-test-agent-steps>
    <button
      v-if="collapsed"
      type="button"
      class="link link-hover"
      data-test-agent-steps-toggle
      @click="expanded = true">
      {{ steps.length }} {{ steps.length === 1 ? "step" : "steps" }} · show
    </button>
    <ul v-else class="flex flex-col gap-1">
      <li
        v-for="step in steps"
        :key="step.id"
        class="flex items-center gap-2"
        :class="{ 'pl-5': step.parentId }"
        data-test-agent-step>
        <span v-if="step.done" class="text-success" aria-hidden="true">✓</span>
        <span v-else class="loading loading-spinner loading-xs" aria-hidden="true"></span>
        <span :class="{ 'text-base-content': !step.done }">{{ step.label }}</span>
      </li>
      <li v-if="finished && expanded">
        <button type="button" class="link link-hover" @click="expanded = false">hide</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import type { ChatStep } from "../../composables/useAgentChat";

// The "what it's doing" list: live while the answer runs, folded to one line after.
const props = defineProps<{ steps: ChatStep[]; finished: boolean }>();
const expanded = ref(false);
const collapsed = computed(() => props.finished && !expanded.value);
</script>
