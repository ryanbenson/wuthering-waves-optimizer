<template>
  <AppRichSelect
    v-model="optimizationTarget"
    :options="targetSelectOptions"
    searchable
    :placeholder="t('optimizer.target.select')"
    :aria-label="t('optimizer.target.aria')"
    class="w-full max-w-xs" />
</template>

<script setup lang="ts">
import { statDisplayName } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { kitAttack } from "../i18n/kitText";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useCharacterStore } from "../stores/character";
import { getCharByName } from "../characters/characters.ts";
import AppRichSelect, {
  type AppRichSelectOption,
} from "./AppRichSelect.vue";
import { FALLBACK_ATTACK_GROUP_PRIORITY } from "../calculator/liveResultBar";

const { t } = useUiText();

defineOptions({ name: "CalculatorOptimizerTarget" });

const props = defineProps<{
  character: string;
  currentOptimizationTarget?: string | null | unknown;
}>();

const emit = defineEmits<{
  "optimizer:target-updated": [target: string | null];
}>();

type AttackEntry = { key: string; label: string };
type AttackBlock = { attacks?: AttackEntry[] };
type RotationEntry = { id: string; name: string };

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);

const characterData = ref<Record<string, AttackBlock | undefined>>({});
const optimizationTarget = ref<string | null>(null);

const currentCharacter = computed(
  () => (characters.value[props.character] ?? {}) as Record<string, unknown>,
);

const optimizationTargets = computed(() => ({
  Stats: [
    { key: "totalHp", label: "HP" },
    { key: "totalAtk", label: "ATK" },
    { key: "totalDef", label: "DEF" },
    { key: "totalCritRate", label: "Crit Rate" },
    { key: "totalCritDMG", label: "Crit DMG" },
    { key: "energyRegen", label: "Energy Regen" },
  ],
}));

const basicAttacksList = computed(
  () => characterData.value.basicAttacks?.attacks ?? [],
);
const skillAttacksList = computed(
  () => characterData.value.skillAttacks?.attacks ?? [],
);
const forteCircuitAttacksList = computed(
  () => characterData.value.forteCircuitAttacks?.attacks ?? [],
);
const liberationAttacksList = computed(
  () => characterData.value.liberationAttacks?.attacks ?? [],
);
const introAttacksList = computed(
  () => characterData.value.introAttacks?.attacks ?? [],
);
const outroAttacksList = computed(
  () => characterData.value.outroAttacks?.attacks ?? [],
);
const tuneBreakAttacksList = computed(
  () => characterData.value.tuneBreakAttacks?.attacks ?? [],
);
const rotations = computed(
  () => (currentCharacter.value.rotations ?? []) as RotationEntry[],
);

const targetSelectOptions = computed((): AppRichSelectOption[] => {
  const options: AppRichSelectOption[] = [];

  for (const [, targets] of Object.entries(optimizationTargets.value)) {
    for (const target of targets) {
      options.push({
        value: `Stat:${target.key}`,
        label: statDisplayName(target.label),
        group: t("optimizer.target.stats"),
      });
    }
  }

  const attackGroups: Array<{ label: string; attacks: AttackEntry[]; textKey: string }> = [
    { label: "Basic", attacks: basicAttacksList.value, textKey: "basic" },
    { label: "Skill", attacks: skillAttacksList.value, textKey: "skill" },
    { label: "Forte Circuit", attacks: forteCircuitAttacksList.value, textKey: "forteCircuit" },
    { label: "Liberation", attacks: liberationAttacksList.value, textKey: "liberation" },
    { label: "Intro", attacks: introAttacksList.value, textKey: "intro" },
    { label: "Outro", attacks: outroAttacksList.value, textKey: "outro" },
    { label: "TuneBreak", attacks: tuneBreakAttacksList.value, textKey: "tuneBreak" },
  ];

  const attackKeyByGroup: Record<string, string> = {
    Basic: "basicAttacks",
    Skill: "skillAttacks",
    "Forte Circuit": "forteCircuitAttacks",
    Liberation: "liberationAttacks",
    Intro: "introAttacks",
    Outro: "outroAttacks",
    TuneBreak: "tuneBreakAttacks",
  };

  for (const { label, attacks, textKey } of attackGroups) {
    if (!attacks.length) continue;
    const attackKey = attackKeyByGroup[label];
    for (const attack of attacks) {
      options.push({
        value: `Attack:${attackKey}|${attack.key}`,
        // In the chosen language (#783); the search still finds the English name.
        label: kitAttack(props.character, attack.key, attack.label),
        searchText: attack.label,
        group: t(`rotations.group.${textKey}`),
      });
    }
  }

  if (rotations.value.length > 0) {
    for (const rotation of rotations.value) {
      options.push({
        value: `Rotation:${rotation.id}`,
        label: rotation.name,
        group: t("optimizer.target.rotations"),
      });
    }
  }

  return options;
});

const attackListByGroup: Record<LiveResultBarAttackGroup, () => AttackEntry[]> = {
  basicAttacks: () => basicAttacksList.value,
  skillAttacks: () => skillAttacksList.value,
  forteCircuitAttacks: () => forteCircuitAttacksList.value,
  liberationAttacks: () => liberationAttacksList.value,
  introAttacks: () => introAttacksList.value,
  outroAttacks: () => outroAttacksList.value,
  tuneBreakAttacks: () => tuneBreakAttacksList.value,
};

// Same cross-character fallback order as the Live Result Bar
// (fallbackLiveResultBarTarget in liveResultBar.ts) — the first attack in
// the highest-priority non-empty group. Duplicated here (rather than
// reusing that function directly) because it expects allDamages' computed
// `{ group: [...] }` shape, while this component only has the raw
// character-data `{ group: { attacks: [...] } }` shape available.
function fallbackAttackTarget(): string | null {
  for (const group of FALLBACK_ATTACK_GROUP_PRIORITY) {
    const list = attackListByGroup[group]();
    if (list.length) return `Attack:${group}|${list[0].key}`;
  }
  return null;
}

function updatedTarget() {
  emit("optimizer:target-updated", optimizationTarget.value);
}

watch(optimizationTarget, () => {
  updatedTarget();
});

// currentOptimizationTarget can arrive after mount (e.g. the Live Result
// Bar resolves its default target asynchronously) — the Optimizer's own
// usage only ever has this available synchronously at mount, so this was
// previously read once in onMounted and never watched.
watch(
  () => props.currentOptimizationTarget,
  (t) => {
    const next = typeof t === "string" ? t : null;
    if (next !== optimizationTarget.value) optimizationTarget.value = next;
  },
);

onMounted(async () => {
  const t = props.currentOptimizationTarget;
  if (typeof t === "string") {
    optimizationTarget.value = t;
  } else if (rotations.value.length) {
    // No persisted target yet — prefer this character's first saved
    // rotation over a single attack, same rule the Live Result Bar uses
    // (defaultLiveResultBarTarget in liveResultBar.ts).
    optimizationTarget.value = `Rotation:${rotations.value[0].id}`;
  } else {
    optimizationTarget.value = null;
  }
  const data = await getCharByName(props.character);
  characterData.value = (data ?? {}) as Record<string, AttackBlock | undefined>;
  if (optimizationTarget.value === null) {
    optimizationTarget.value = fallbackAttackTarget();
  }
});

onBeforeUnmount(() => {
  characterData.value = {};
});
</script>
