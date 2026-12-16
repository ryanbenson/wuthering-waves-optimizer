<template>
  <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-4">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold">{{ t("character.forteTitle") }}</h3>
      <button type="button" class="btn btn-xs" data-test-workspace-forte-max-all @click="maxAll">
        {{ t("common.maxAllTitle") }}
      </button>
    </div>

    <div
      v-for="track in tracks"
      :key="track.key"
      class="flex flex-col gap-1.5">
      <div class="flex items-center gap-2 text-sm font-medium">
        <button
          type="button"
          class="size-5 rounded overflow-hidden shrink-0 flex items-center justify-center"
          :title="track.description ? t('character.viewDetails', { name: track.label }) : undefined"
          :data-test-workspace-forte-details="track.key"
          @click="openDetails(track.key)">
          <img v-if="track.icon" :src="track.icon" alt="" class="w-full h-full object-contain" />
          <span v-else v-html="FALLBACK_ICON"></span>
        </button>
        <button type="button" class="flex-1 text-left hover:underline" @click="openDetails(track.key)">
          {{ track.label }}
        </button>
        <span class="font-mono text-xs text-primary">{{ track.value }}</span>
      </div>
      <input
        type="range"
        min="1"
        max="10"
        step="1"
        class="range range-xs range-primary"
        :value="track.value"
        :data-test-workspace-forte-slider="track.key"
        @input="update(track.key, ($event.target as HTMLInputElement).value)" />
    </div>

    <WorkspaceForteDetailsModal ref="detailsModalRef" :attack-info="shownAttackInfo" />
  </div>
</template>

<script setup lang="ts">
import { FORTE_BRANCHES, forteBranchText } from "../../i18n/ui/labels";
import { useUiText } from "../../i18n/ui";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useCharacterStore } from "../../stores/character";
import WorkspaceForteDetailsModal from "./WorkspaceForteDetailsModal.vue";
import { kitSkill } from "../../i18n/kitText";

const { t } = useUiText();

interface AttackInfo {
  name?: string;
  icon?: string;
  description?: string;
}

interface Props {
  character: string;
  attackInfo?: {
    basic?: AttackInfo;
    skill?: AttackInfo;
    forte?: AttackInfo;
    liberation?: AttackInfo;
    intro?: AttackInfo;
  };
}

const props = withDefaults(defineProps<Props>(), { attackInfo: () => ({}) });
const emit = defineEmits<{
  "character-talent-updated": [payload: { type: string; value: string }];
}>();

type TrackKey = "basic" | "skill" | "forte" | "liberation" | "intro";

/** Attack file export for each track, as the kit text files are keyed. */
const TRACK_EXPORTS: Record<TrackKey, string> = {
  basic: "basicAttacks",
  skill: "skillAttacks",
  forte: "forteCircuitAttacks",
  liberation: "liberationAttacks",
  intro: "introAttacks",
};

// Skill headings and descriptions in the chosen language (#783), English otherwise.
const shownAttackInfo = computed(() => {
  const shown: Partial<Record<TrackKey, AttackInfo>> = {};
  for (const key of Object.keys(TRACK_EXPORTS) as TrackKey[]) {
    const info = props.attackInfo[key];
    if (info) shown[key] = { ...info, ...kitSkill(props.character, TRACK_EXPORTS[key], info) };
  }
  return shown;
});

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const { setCharacterData } = characterStore;

const currentCharacter = computed(
  () => characters.value[props.character] ?? ({} as Record<string, unknown>),
);

const talents = computed(
  () => (currentCharacter.value as { talents?: Record<string, number> }).talents ?? {},
);

// Shown only if a character's attack data is missing an icon — shouldn't
// normally happen, just a defensive fallback so the row never looks broken.
const FALLBACK_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="opacity-50"><circle cx="12" cy="12" r="8"/></svg>';

const TRACK_DEFS: { key: TrackKey }[] = FORTE_BRANCHES.map((key) => ({ key }));

const tracks = computed(() =>
  TRACK_DEFS.map((def) => ({
    ...def,
    label: forteBranchText(def.key),
    icon: props.attackInfo[def.key]?.icon,
    description: shownAttackInfo.value[def.key]?.description,
    value: talents.value[def.key] ?? 10,
  })),
);

const detailsModalRef = ref<{ triggerOpenModal: (tab?: string) => void } | null>(null);

function openDetails(key: string) {
  detailsModalRef.value?.triggerOpenModal(key);
}

function update(type: string, rawValue: string) {
  const value = Number(rawValue);
  void setCharacterData(props.character, { talents: { [type]: value } });
  emit("character-talent-updated", { type, value: rawValue });
}

function maxAll() {
  const updates: Record<string, number> = {};
  for (const def of TRACK_DEFS) {
    updates[def.key] = 10;
  }
  void setCharacterData(props.character, { talents: updates });
  for (const def of TRACK_DEFS) {
    emit("character-talent-updated", { type: def.key, value: "10" });
  }
}
</script>
