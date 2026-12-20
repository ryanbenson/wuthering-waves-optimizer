<template>
  <div class="card bg-base-100 p-3 flex flex-col gap-2 text-sm" data-test-rotation-action-end-editor @click.stop>
    <div class="flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1">
        <span class="text-xs opacity-70">{{ t("rotations.end.endsWith") }}</span>
        <select
          class="select select-bordered select-sm"
          :value="end?.type ?? 'full'"
          data-test-rotation-action-end-type
          @change="onTypeChange(($event.target as HTMLSelectElement).value as ActionEnd['type'])">
          <option v-for="option in typeOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </label>
      <label v-if="end && end.type !== 'full'" class="flex flex-col gap-1">
        <span class="text-xs opacity-70">{{ t("rotations.end.atFrame") }}</span>
        <input
          type="number"
          min="0"
          class="input input-bordered input-sm w-24"
          :value="end.frame ?? ''"
          :placeholder="String(defaultFrame(end.type))"
          data-test-rotation-action-end-frame
          @change="onFrameChange(($event.target as HTMLInputElement).value)" />
      </label>
      <label class="flex flex-col gap-1">
        <span class="text-xs opacity-70">{{ t("rotations.end.wait") }}</span>
        <input
          type="number"
          min="0"
          class="input input-bordered input-sm w-24"
          :value="end?.wait ?? ''"
          placeholder="0"
          data-test-rotation-action-end-wait
          @change="onWaitChange(($event.target as HTMLInputElement).value)" />
      </label>
      <button
        v-if="end"
        type="button"
        class="btn btn-ghost btn-xs"
        data-test-rotation-action-end-reset
        @click="emit('update:end', null)">
        {{ t("customBuffs.reset") }}
      </button>
    </div>
    <div v-if="frames" class="text-xs opacity-70 font-mono" data-test-rotation-action-end-hints>
      {{ t("rotations.end.full", { n: frames.total }) }}
      <template v-if="frames.cancel"> {{ t("rotations.end.cancel", { n: frames.cancel }) }}</template>
      <template v-if="frames.noSwap"> {{ t("rotations.end.swapFrom", { n: frames.noSwap }) }}</template>
      <template v-if="frames.timeStop"> {{ t("rotations.end.timeStop", { from: frames.timeStop[0], to: frames.timeStop[1] }) }}</template>
    </div>
    <div v-else class="text-xs text-warning">{{ t("rotations.end.noFrames") }}</div>
    <div class="text-xs opacity-60">
      {{ t("rotations.end.hint", { dash: DASH_CANCEL_FRAMES, jump: JUMP_CANCEL_FRAMES }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { actionEndText } from "../i18n/ui/rotationLabels";
import { useUiText } from "../i18n/ui";
import type { AttackFrames } from "../calculator/frameData";
import {
  ACTION_END_LABELS,
  DASH_CANCEL_FRAMES,
  DEFAULT_SWAP_FRAME,
  JUMP_CANCEL_FRAMES,
  normalizeActionEnd,
  type ActionEnd,
} from "../calculator/rotationTiming";

const { t } = useUiText();

const props = defineProps<{
  end: ActionEnd | null;
  frames: AttackFrames | null;
}>();

const emit = defineEmits<{ "update:end": [end: ActionEnd | null] }>();

const typeOptions = computed(() =>
  (Object.keys(ACTION_END_LABELS) as ActionEnd["type"][]).map((value) => ({
    value,
    label: actionEndText(value),
  })),
);

function defaultFrame(type: ActionEnd["type"]): number {
  if (type === "swap") return DEFAULT_SWAP_FRAME;
  return props.frames?.cancel || props.frames?.total || 0;
}

function update(patch: Partial<ActionEnd>) {
  const next = normalizeActionEnd({ type: "full", ...props.end, ...patch });
  // A plain "plays out" with no wait is the default: store nothing.
  emit("update:end", next && (next.type !== "full" || next.wait) ? next : null);
}

function onTypeChange(type: ActionEnd["type"]) {
  // Frames mean different things per type, so a new type starts on its default.
  update({ type, frame: undefined });
}

function onFrameChange(value: string) {
  update({ frame: value === "" ? undefined : Number(value) });
}

function onWaitChange(value: string) {
  update({ wait: value === "" ? undefined : Number(value) });
}
</script>
