<template>
  <template v-if="variant === 'v3'">
    <p class="text-sm opacity-60 mb-4 max-w-xl">
      Features that are still in progress. Turn any of these on to try them
      early — expect rough edges, and drop what you find in the Discord.
    </p>
    <div class="flex flex-col gap-3">
      <SettingsLab
        v-for="lab in labsFeatures"
        :key="lab.key"
        :lab-key="lab.key"
        :label="lab.label"
        :details="lab.details"
        variant="v3"></SettingsLab>
      <div
        class="bg-base-200/50 rounded-xl p-4 border border-dashed border-base-300"
        data-test-settings-labs-empty>
        <p class="text-xs opacity-40 text-center">
          {{
            labsFeatures.length
              ? "More experiments will land here as they're ready."
              : "No experiments running right now. New ones will land here as they're ready."
          }}
        </p>
      </div>
    </div>
  </template>
  <template v-else>
    <h3 class="text-2xl font-bold mb-4">Labs</h3>
    <h4 class="text-lg">Features that are in progress</h4>
    <p>
      Enable any of these features if you want to test them out. Know that they
      are a in progress and may have bugs or issues.
      <br />
      If you find anything, communicate them in the Discord.
    </p>
    <template v-if="!labsFeatures.length">
      <div role="alert" class="alert shadow-lg mt-4">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          class="stroke-info h-6 w-6 shrink-0">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div>
          <h3 class="font-bold">
            No labs are currently running, check back soon!
          </h3>
        </div>
      </div>
    </template>
    <template v-else>
      <SettingsLab
        v-for="lab in labsFeatures"
        :key="lab.key"
        :lab-key="lab.key"
        :label="lab.label"
        :details="lab.details"></SettingsLab>
    </template>
  </template>
</template>

<script setup lang="ts">
import { ref } from "vue";
import SettingsLab from "./SettingsLab.vue";
import { CONTENT_LANGUAGE_LAB, RECOMMENDED_TEAMS_LAB } from "../utils/labs";

withDefaults(defineProps<{ variant?: "legacy" | "v3" }>(), {
  variant: "legacy",
});

type LabFeature = { key: string; label: string; details: string };

// Echo scanning graduated on 2026-10-27 and frame timing on 2026-11-06; any
// stored `labs.echoScanning` or `labs.frameTiming` is simply ignored now. The
// team optimizer was parked on the `labs/team-optimizer` branch on 2026-11-23
// (#748), so a stored `labs.teamOptimizer` is ignored too.
const labsFeatures = ref<LabFeature[]>([
  {
    key: RECOMMENDED_TEAMS_LAB,
    label: "Recommended teams",
    details:
      "Adds suggested teams to the Team Buffs tab. Pick one to fill both teammate slots in one click. Only a few characters have teams so far.",
  },
  {
    key: CONTENT_LANGUAGE_LAB,
    label: "Languages",
    details:
      "Shows game names in Chinese, Japanese, Korean, German, French or Spanish. Pick one in Settings → Preferences. Character names come first; kits, weapons, echoes and the app's own text will follow.",
  },
]);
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
