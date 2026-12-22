<template>
  <EnemySettingsPanel
    :model-value="enemySettings"
    :character-element="props.characterElement"
    :status-relevance="statusRelevance"
    @update:model-value="saveEnemySettings" />
</template>

<script setup lang="ts">
import { resolveEnemyBaseDef } from "../enemies/defenseLevel";
/**
 * The calculator's Enemy tab (v3 UI): the shared EnemySettingsPanel, saved on
 * the open character (#529). Emits the settings the calculator reads.
 */
import { computed, watchEffect } from "vue";
import { useCharacterStore } from "../stores/character";
import EnemySettingsPanel, { type EnemySettingsValue } from "./EnemySettingsPanel.vue";

const props = withDefaults(
  defineProps<{
    character: string;
    characterElement?: string;
    isSpectroFrazzleEnabled?: boolean;
    isAeroErosionEnabled?: boolean;
    isFusionBurstEnabled?: boolean;
    isElectroFlareEnabled?: boolean;
    isGlacioChafeEnabled?: boolean;
  }>(),
  {
    characterElement: "",
    isSpectroFrazzleEnabled: false,
    isAeroErosionEnabled: false,
    isFusionBurstEnabled: false,
    isElectroFlareEnabled: false,
    isGlacioChafeEnabled: false,
  },
);

const emit = defineEmits<{
  "updated-enemy-data": [payload: Record<string, unknown>];
}>();

const characterStore = useCharacterStore();

const FIELDS = [
  "enemyBrowserKey",
  "enemyLevel",
  "enemyBaseDef",
  "enemyResist",
  "enemyType",
  "strainStacks",
  "havocBaneStacks",
  "spectroFrazzleStacks",
  "aeroErosionStacks",
  "fusionBurstStacks",
  "electroFlareStacks",
  "electroRageStacks",
  "glacioChafeStacks",
] as const;

const currentCharacter = computed(
  () => (characterStore.characters?.[props.character] ?? {}) as Record<string, unknown>,
);

const enemySettings = computed<EnemySettingsValue>(() => {
  const record = currentCharacter.value;
  return Object.fromEntries(FIELDS.map((key) => [key, record[key]])) as EnemySettingsValue;
});

const statusRelevance = computed(() => ({
  spectroFrazzle: props.isSpectroFrazzleEnabled,
  aeroErosion: props.isAeroErosionEnabled,
  fusionBurst: props.isFusionBurstEnabled,
  electroFlare: props.isElectroFlareEnabled,
  glacioChafe: props.isGlacioChafeEnabled,
}));

// Saves only the fields that changed, in one write.
function saveEnemySettings(next: EnemySettingsValue) {
  const changed: Record<string, unknown> = {};
  for (const key of FIELDS) {
    if (next[key] !== enemySettings.value[key]) changed[key] = next[key];
  }
  if (Object.keys(changed).length) void characterStore.setCharacterData(props.character, changed);
}

watchEffect(() => {
  const value = enemySettings.value;
  emit("updated-enemy-data", {
    enemyBrowserKey: value.enemyBrowserKey ?? null,
    enemyLevel: value.enemyLevel ?? 90,
    enemyBaseDef: resolveEnemyBaseDef(value.enemyBaseDef),
    enemyResist: value.enemyResist ?? 0.1,
    enemyType: value.enemyType ?? "Calamity",
    spectroFrazzleStacks: value.spectroFrazzleStacks ?? 0,
    aeroErosionStacks: value.aeroErosionStacks ?? 0,
    havocBaneStacks: value.havocBaneStacks ?? 0,
    strainStacks: value.strainStacks ?? 0,
    fusionBurstStacks: value.fusionBurstStacks ?? 0,
    electroFlareStacks: value.electroFlareStacks ?? 0,
    electroRageStacks: value.electroRageStacks ?? 0,
    glacioChafeStacks: value.glacioChafeStacks ?? 0,
  });
});
</script>
