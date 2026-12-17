<template>
  <div
    v-if="view"
    class="rounded-box border border-base-300 bg-base-200/60 p-2.5 flex items-center gap-3 text-sm"
    :data-test-agent-card="card.kind">
    <!-- Character -->
    <template v-if="view.kind === 'character'">
      <img :src="view.data.image" alt="" class="size-10 rounded-full bg-base-300 object-cover" :class="{ 'opacity-50': !view.data.owned }" />
      <div class="min-w-0 flex-1">
        <div class="font-semibold truncate">{{ view.data.name }}</div>
        <div class="text-xs text-base-content/70">{{ card.label ?? (view.data.owned ? "Owned" : "Not owned") }}</div>
      </div>
    </template>

    <!-- Weapon -->
    <template v-else-if="view.kind === 'weapon'">
      <span class="size-10 rounded-lg bg-base-300 overflow-hidden shrink-0">
        <img v-if="weaponImage" :src="weaponImage" alt="" class="size-full object-cover" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="font-semibold truncate">{{ view.data.name }}</div>
        <div class="text-xs text-base-content/70">
          {{ view.data.rarity }}★ · {{ view.data.mainStat }}<template v-if="card.label"> · {{ card.label }}</template>
        </div>
      </div>
    </template>

    <!-- Echo -->
    <template v-else-if="view.kind === 'echo'">
      <span class="size-10 rounded-lg bg-base-300 overflow-hidden shrink-0">
        <img v-if="view.data.image" :src="view.data.image" alt="" class="size-full object-cover" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="font-semibold truncate">{{ view.data.name }}</span>
          <!-- The same Substat Score badge as the echo tiles (CalculatorEchoCard.vue). -->
          <span
            v-if="view.data.grade && view.data.score !== null"
            class="badge badge-xs text-nowrap shrink-0"
            :class="view.data.gradeColor ? getRatingBadgeClasses(view.data.gradeColor) : 'badge-ghost'"
            title="Substat Score — this echo's rolls weighted for this character"
            data-test-agent-echo-grade>
            {{ view.data.grade }} {{ view.data.score }}%{{ view.data.provisional ? "*" : "" }}
          </span>
        </div>
        <div class="text-xs text-base-content/70 truncate">
          {{ view.data.cost }}-cost {{ view.data.mainStat }}<template v-if="view.data.set"> · {{ view.data.set }}</template>
        </div>
        <div class="text-xs text-base-content/70 truncate">
          {{ view.data.substats.map((s) => `${s.stat} ${s.value}`).join(" · ") || "No substats yet" }}
        </div>
        <div v-if="card.label || view.data.owner" class="text-xs text-base-content/60 truncate">
          {{ [card.label, view.data.owner ? `On ${view.data.owner}` : null].filter(Boolean).join(" · ") }}
        </div>
      </div>
    </template>

    <!-- Team -->
    <template v-else-if="view.kind === 'team'">
      <div class="flex -space-x-2 shrink-0">
        <img
          v-for="member in view.data.members"
          :key="member.key"
          :src="member.image"
          :alt="member.name"
          :title="member.owned ? member.name : `${member.name} (not owned)`"
          class="size-9 rounded-full ring-2 ring-base-100 bg-base-300 object-cover"
          :class="{ 'opacity-40': !member.owned }" />
      </div>
      <div class="min-w-0 flex-1">
        <div class="font-semibold truncate">{{ view.data.members.map((m) => m.name).join(" · ") }}</div>
        <div class="text-xs text-base-content/70 truncate">
          {{ [card.label, missing ? `Not owned: ${missing}` : null].filter(Boolean).join(" · ") || "You own all three" }}
        </div>
      </div>
    </template>

    <span
      v-if="card.deltaPct !== undefined"
      class="badge badge-sm font-mono shrink-0"
      :class="card.deltaPct >= 0 ? 'badge-success' : 'badge-error'"
      :title="card.kind === 'weapon' ? 'Rotation damage vs. your weapon (all passives on)' : 'Rotation damage vs. what you have equipped'">
      {{ card.deltaPct >= 0 ? "+" : "" }}{{ card.deltaPct.toFixed(1) }}%
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watchEffect } from "vue";
import { characterCard, echoCard, teamCard, weaponCard, type CharacterCardView, type EchoCardView, type TeamCardView, type WeaponCardView } from "../../agent/cards";
import type { AgentCard } from "../../agent/protocol";
import { getWeaponByName } from "../../weapons/weapons";
import { getRatingBadgeClasses } from "../../composables/useEchoRating";

// A card the assistant asked to show. Only its kind and key come from the
// server; everything drawn here comes from the app's own data (ADR 0065).
const props = defineProps<{
  card: AgentCard;
  characters: Record<string, any>;
  inventoryEchoes: any[];
  characterKey: string | null;
}>();

type View =
  | { kind: "character"; data: CharacterCardView }
  | { kind: "weapon"; data: WeaponCardView }
  | { kind: "echo"; data: EchoCardView }
  | { kind: "team"; data: TeamCardView };

const view = computed<View | null>(() => {
  const lookup = { characters: props.characters, inventoryEchoes: props.inventoryEchoes };
  const { kind, key } = props.card;
  if (kind === "character") {
    const data = characterCard(key, lookup);
    return data && { kind, data };
  }
  if (kind === "weapon") {
    const data = weaponCard(key);
    return data && { kind, data };
  }
  if (kind === "echo") {
    const data = echoCard(key, lookup, props.characterKey);
    return data && { kind, data };
  }
  if (kind === "team") {
    const data = teamCard(key, lookup);
    return data && { kind, data };
  }
  return null;
});

const missing = computed(() =>
  view.value?.kind === "team"
    ? view.value.data.members
        .filter((m) => !m.owned)
        .map((m) => m.name)
        .join(", ")
    : "",
);

const weaponImage = ref<string | null>(null);
watchEffect(async () => {
  const current = view.value;
  if (current?.kind !== "weapon") {
    weaponImage.value = null;
    return;
  }
  const found = await getWeaponByName(current.data.type, current.data.key).catch(() => null);
  weaponImage.value = found?.info?.image ?? null;
});
</script>
