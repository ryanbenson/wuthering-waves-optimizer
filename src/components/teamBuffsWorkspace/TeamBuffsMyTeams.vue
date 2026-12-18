<template>
  <div class="bg-base-200 rounded-xl p-3 flex flex-col gap-2" data-test-my-teams>
    <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
      {{ characterName ? t("teamBuffs.myTeams.titleFor", { name: characterName }) : t("teamBuffs.myTeams.title") }}
      <span class="font-mono normal-case tracking-normal opacity-70">({{ teams.length }})</span>
    </div>

    <p v-if="!teams.length" class="text-xs opacity-60" data-test-my-teams-empty>
      {{ t("teamBuffs.myTeams.empty") }}
    </p>

    <div
      v-for="team in teams"
      :key="team.id"
      class="card card-compact bg-base-100 shadow"
      :class="{ 'outline outline-2 -outline-offset-2 outline-primary': team.id === currentId }"
      :data-test-my-teams-row="team.id">
      <div class="card-body gap-1 py-2">
        <div class="flex items-center gap-3">
          <div class="flex shrink-0" aria-hidden="true">
            <span
              v-for="(member, i) in team.members"
              :key="member.key"
              class="size-8 rounded-full border-2 bg-cover bg-center bg-base-300"
              :class="[member.rarity === 5 ? 'border-amber-300' : 'border-violet-600', { '-ml-2.5': i > 0 }]"
              :style="{ backgroundImage: `url(${characterPortraitUrl(member.key)})` }"></span>
            <span v-if="!team.members.length" class="size-8 rounded-full border-2 border-dashed border-base-300"></span>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-sm font-semibold truncate" :data-test-my-teams-name="team.id">{{ team.name }}</div>
            <div class="text-xs opacity-60 truncate">
              {{ team.members.length ? memberNames(team.members) : t("teamBuffs.myTeams.noTeammates") }}
            </div>
          </div>
          <span
            v-if="team.id === currentId"
            class="text-xs font-semibold text-primary px-1 shrink-0"
            :data-test-my-teams-current="team.id">
            {{ t("teamBuffs.myTeams.current") }}
          </span>
          <button
            v-else
            type="button"
            class="btn btn-primary btn-xs shrink-0"
            :aria-label="t('teamBuffs.myTeams.applyAria', { name: team.name })"
            :data-test-my-teams-apply="team.id"
            @click="emit('apply', team.id)">
            {{ t("teamBuffs.myTeams.apply") }}
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-xs text-error shrink-0"
            :aria-label="t('teamBuffs.myTeams.deleteAria', { name: team.name })"
            :data-test-my-teams-delete="team.id"
            @click="emit('delete', team.id)">
            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          class="btn btn-ghost btn-xs w-fit font-normal opacity-80 px-1"
          :aria-expanded="openId === team.id"
          :data-test-my-teams-toggle="team.id"
          @click="openId = openId === team.id ? null : team.id">
          {{ openId === team.id ? "▾" : "▸" }} {{ t("teamBuffs.myTeams.buffs", { n: team.buffCount }) }}
        </button>

        <div v-if="openId === team.id" class="flex flex-col gap-2 px-1 pb-1" :data-test-my-teams-preview="team.id">
          <p v-if="!team.groups.length" class="text-xs opacity-60">{{ t("teamBuffs.myTeams.noBuffs") }}</p>
          <div v-for="group in team.groups" :key="group.id" class="flex flex-col gap-1">
            <div class="flex items-center gap-1.5 text-xs font-semibold">
              <span
                v-if="group.memberKey"
                class="size-4 rounded-full bg-cover bg-center bg-base-300"
                :style="{ backgroundImage: `url(${characterPortraitUrl(group.memberKey)})` }"
                aria-hidden="true"></span>
              {{ group.label }}
            </div>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="entry in group.entries"
                :key="entry.key"
                class="text-[.7rem] rounded-md px-1.5 py-0.5 bg-base-300">
                {{ entry.name }}<template v-if="entry.stats.length"> · {{ entry.stats.join(", ") }}</template>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
// Issue #756 (ADR 0063): the character's saved teams. Apply swaps one in;
// the parent asks first when the current team isn't saved. Each team can
// show a preview of its buffs, grouped by where they come from.
import { ref } from "vue";
import { characterPortraitUrl } from "../../characters/characters";
import type { TeamPreviewGroup } from "../../characters/savedTeams";

const { t } = useUiText();

const memberNames = (members: { name: string }[]) => members.map((m) => m.name).join(" · ");

defineOptions({ name: "TeamBuffsMyTeams" });

export interface MyTeamsEntry {
  id: string;
  name: string;
  members: { key: string; name: string; rarity: number | null }[];
  groups: TeamPreviewGroup[];
  buffCount: number;
}

defineProps<{
  teams: MyTeamsEntry[];
  currentId: string | null;
  characterName?: string;
}>();

const emit = defineEmits<{
  apply: [teamId: string];
  delete: [teamId: string];
}>();

const openId = ref<string | null>(null);
</script>
