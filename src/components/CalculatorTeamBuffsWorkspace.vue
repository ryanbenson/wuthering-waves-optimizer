<template>
  <div class="team-buffs-workspace">
    <WorkspaceSplitLayout :label="t('teamBuffs.splitLabel')" :count="activeTrayEntries.length">
    <div
      class="team-buffs-workspace__header flex flex-wrap items-center gap-2 mb-4 rounded-lg bg-base-200 p-1 pl-3"
      data-test-current-team>
      <h3 class="text-sm font-semibold">{{ t("teamBuffs.title") }}</h3>
      <span class="opacity-30" aria-hidden="true">|</span>
      <template v-if="nameMode">
        <input
          ref="nameInputEl"
          v-model="nameDraft"
          type="text"
          maxlength="60"
          class="input input-bordered input-sm w-56"
          :aria-label="nameMode === 'rename' ? t('teamBuffs.teamName') : t('teamBuffs.newTeamName')"
          data-test-current-team-name-input
          @keydown.enter.prevent="confirmName"
          @keydown.esc.prevent="cancelName" />
        <button
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="!nameDraft.trim()"
          data-test-current-team-name-confirm
          @click="confirmName">
          {{ nameMode === "rename" ? t("common.save") : t("teamBuffs.saveTeam") }}
        </button>
        <button type="button" class="btn btn-ghost btn-sm" data-test-current-team-name-cancel @click="cancelName">
          {{ t("common.cancel") }}
        </button>
      </template>
      <!-- Nothing to name when the team is unsaved and truly empty (#758). -->
      <template v-else-if="activeTeam || !liveTeamEmpty">
        <span class="text-sm opacity-70">{{ t("teamBuffs.team") }}</span>
        <span class="text-sm font-bold truncate max-w-[16rem]" data-test-current-team-label>{{ currentTeamName }}</span>
        <template v-if="activeTeam">
          <span class="badge badge-sm badge-outline badge-primary" data-test-current-team-saved>{{ t("teamBuffs.saved") }}</span>
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :aria-label="t('teamBuffs.renameTeam')"
            data-test-current-team-rename
            @click="startRename">
            <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16z" stroke-linejoin="round" />
            </svg>
          </button>
        </template>
        <span v-else-if="!liveTeamEmpty" class="badge badge-sm badge-outline badge-warning" data-test-current-team-unsaved>
          {{ t("teamBuffs.notSaved") }}
        </span>
      </template>
      <div class="ml-auto flex gap-1.5">
        <button
          v-if="!nameMode && !activeTeam && !liveTeamEmpty"
          type="button"
          class="btn btn-primary btn-sm"
          data-test-current-team-save
          @click="startSave">
          {{ t("teamBuffs.saveTeam") }}
        </button>
        <button
          v-if="!nameMode && activeTeam"
          type="button"
          class="btn btn-sm"
          data-test-current-team-save-as-new
          @click="startSave">
          {{ t("teamBuffs.saveAsNew") }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          :disabled="!activeTeam && liveTeamEmpty"
          data-test-current-team-new
          @click="startNewTeam">
          {{ t("teamBuffs.newTeam") }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          @click="handleResetAll"
          data-test-team-buffs-workspace-reset>
          {{ t("teamBuffs.resetAll") }}
        </button>
      </div>
    </div>

    <div class="bg-base-200 rounded-xl p-3 flex flex-col gap-3 mb-3">
      <div class="flex flex-wrap items-center gap-2">
        <label class="input input-bordered input-sm flex-1 min-w-[10rem] flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-3.5 opacity-50" fill="none">
            <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="2" />
            <path d="M20 20l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <input
            v-model="query"
            type="search"
            :placeholder="t('teamBuffs.searchAll', { n: totalBuffCount })"
            class="grow"
            data-test-team-buffs-workspace-search />
        </label>
        <label class="flex items-center gap-2 text-xs cursor-pointer shrink-0 opacity-70 hover:opacity-100">
          <input
            v-model="hideUnused"
            type="checkbox"
            class="toggle toggle-primary toggle-xs"
            data-test-team-buffs-hide-unused />
          {{ t("teamBuffs.hideUnused") }}
        </label>
        <label
          class="flex items-center gap-2 text-xs cursor-pointer shrink-0 opacity-70 hover:opacity-100"
          :title="t('teamBuffs.hideImpossibleTitle')">
          <input
            v-model="hideImpossible"
            type="checkbox"
            class="toggle toggle-primary toggle-xs"
            data-test-team-buffs-hide-impossible />
          {{ t("teamBuffs.hideImpossible") }}
        </label>
      </div>

    </div>

    <p v-if="query && !anySearchMatch" class="text-sm opacity-50 text-center py-8">{{ t("teamBuffs.noMatch", { query }) }}</p>

    <!-- Teammate 1 -->
    <div
      class="bg-base-200 border border-base-300 rounded-xl mb-1 transition"
      :class="[
        teammateDropIndex === 0 && teammateDragIndex !== null && teammateDragIndex !== 0 ? 'ring-2 ring-primary' : '',
        teammateDragIndex === 0 ? 'opacity-40' : '',
      ]"
      data-test-team-buffs-teammate-card="1"
      @dragover.prevent="onTeammateDragOver(0, $event)"
      @dragenter.prevent="onTeammateDragEnter(0)"
      @drop.prevent="onTeammateDrop(0)">
      <div
        class="p-3 flex items-center gap-3"
        :class="{ 'cursor-pointer': selectedCharacter1 }"
        @click="selectedCharacter1 && (openTeam1 = !openTeam1)">
        <span
          v-if="selectedCharacter1"
          class="inline-flex items-center justify-center w-5 h-10 -ml-1 -mr-1 shrink-0 rounded cursor-grab active:cursor-grabbing text-base-content/50 hover:text-base-content select-none"
          draggable="true"
          :aria-label="`Drag ${partyMember1DisplayName} to swap teammates`"
          :title="t('teamBuffs.dragToSwap')"
          data-test-team-buffs-teammate-handle="1"
          @click.stop
          @dragstart="onTeammateHandleDragStart(0, $event)"
          @dragend="onTeammateDragEnd">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="size-4 pointer-events-none" aria-hidden="true">
            <path d="M7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
          </svg>
        </span>
        <AppHoverZoomAvatar
          class="team-buffs-workspace__avatar shrink-0"
          :class="{
            'border-amber-300': partyMember1Rarity === 5,
            'border-violet-600': partyMember1Rarity === 4,
          }"
          :image="selectedCharacter1 ? getCharacterImage(selectedCharacter1) : null"
          :title="selectedCharacter1 ? t('teamBuffs.changeMember') : t('teamBuffs.chooseMember')"
          data-test-team-buffs-slot-avatar="1"
          @click.stop="openPartyMember1Browser" />
        <span class="text-sm font-medium truncate" data-test-team-buffs-slot-name="1">{{
          partyMember1DisplayName || t("common.none")
        }}</span>
        <span v-if="section1.length && activeCount(char1Buffs)" class="badge badge-sm badge-primary font-mono">{{
          activeCount(char1Buffs)
        }}</span>
        <button v-if="selectedCharacter1" type="button" class="btn btn-xs btn-ghost" @click.stop="clearCharacter1">
          {{ t("common.clear") }}
        </button>
        <button
          v-if="selectedCharacter1"
          type="button"
          class="btn btn-xs btn-ghost btn-square ml-auto shrink-0"
          :aria-expanded="openTeam1"
          data-test-team-buffs-section="team1"
          @click.stop="openTeam1 = !openTeam1">
          <svg
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048"
            class="size-2.5 opacity-60 fill-current transition-transform"
            :class="{ 'rotate-180': openTeam1 }" aria-hidden="true">
            <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
          </svg>
        </button>
      </div>

      <div
        v-if="selectedCharacter1"
        class="team-buffs-workspace__collapse"
        :class="{ 'team-buffs-workspace__collapse--open': openTeam1 }">
        <div class="team-buffs-workspace__collapse-inner">
          <p v-if="!char1Buffs.length" class="px-3 pb-3 text-xs opacity-50">
            {{ t("teamBuffs.noBuffsFor", { name: partyMember1DisplayName }) }}
          </p>
          <div v-else class="flex flex-col gap-1 px-2 pb-2">
            <BuffRow
              v-for="def in section1"
              :key="def.key"
              :text-source="{ kind: 'character', characterKey: selectedCharacter1 }"
              :ref="(el) => setRowRef(def.key, el)"
              :def="def"
              :enabled="isBuffEnabled(def)"
              :stacks="stacksFor(def.key)"
              :refinement="refinementFor(def.key)"
              :base-attr-value="baseAttrValueFor(def.key)"
              :contribution="contributionLabel(def)"
              @toggle="toggleBuff(def)"
              @set-stacks="setStacks(def, $event)"
              @set-max-stacks="setMaxStacksFor(def)"
              @set-refinement="setRefinementFor(def, $event)"
              @set-base-attr-value="setBaseAttrValueFor(def, $event)" />
          </div>
        </div>
      </div>

      <!-- Kept outside the toggle row above: the "Use character" button
      inside this dialog is a DOM descendant of wherever this tag sits, and a
      click there bubbles like any other — nested inside the row, it would
      also trigger that row's own click-to-toggle handler right after
      picking a character, collapsing the section that click was meant to
      populate. -->
      <WorkspaceCharacterBrowser
        :character="character"
        :filter-scope-character="character"
        ref="partyMemberBrowser1Ref"
        @character-browser:chosen-character="handlePartyMember1Chosen" />
    </div>

    <!-- Issue #760: swap teammates without dragging (touch, keyboard). -->
    <div class="flex justify-center mb-1">
      <button
        type="button"
        class="btn btn-ghost btn-xs gap-1 font-normal opacity-80"
        :disabled="!selectedCharacter1 && !selectedCharacter2"
        data-test-team-buffs-swap-teammates
        @click="swapTeammates">
        <svg class="size-3.5 rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M7 4l-4 4 4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
        </svg>
        {{ t("teamBuffs.swapTeammates") }}
      </button>
    </div>

    <!-- Teammate 2 -->
    <div
      class="bg-base-200 border border-base-300 rounded-xl mb-3 transition"
      :class="[
        teammateDropIndex === 1 && teammateDragIndex !== null && teammateDragIndex !== 1 ? 'ring-2 ring-primary' : '',
        teammateDragIndex === 1 ? 'opacity-40' : '',
      ]"
      data-test-team-buffs-teammate-card="2"
      @dragover.prevent="onTeammateDragOver(1, $event)"
      @dragenter.prevent="onTeammateDragEnter(1)"
      @drop.prevent="onTeammateDrop(1)">
      <div
        class="p-3 flex items-center gap-3"
        :class="{ 'cursor-pointer': selectedCharacter2 }"
        @click="selectedCharacter2 && (openTeam2 = !openTeam2)">
        <span
          v-if="selectedCharacter2"
          class="inline-flex items-center justify-center w-5 h-10 -ml-1 -mr-1 shrink-0 rounded cursor-grab active:cursor-grabbing text-base-content/50 hover:text-base-content select-none"
          draggable="true"
          :aria-label="`Drag ${partyMember2DisplayName} to swap teammates`"
          :title="t('teamBuffs.dragToSwap')"
          data-test-team-buffs-teammate-handle="2"
          @click.stop
          @dragstart="onTeammateHandleDragStart(1, $event)"
          @dragend="onTeammateDragEnd">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="size-4 pointer-events-none" aria-hidden="true">
            <path d="M7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
          </svg>
        </span>
        <AppHoverZoomAvatar
          class="team-buffs-workspace__avatar shrink-0"
          :class="{
            'border-amber-300': partyMember2Rarity === 5,
            'border-violet-600': partyMember2Rarity === 4,
          }"
          :image="selectedCharacter2 ? getCharacterImage(selectedCharacter2) : null"
          :title="selectedCharacter2 ? t('teamBuffs.changeMember') : t('teamBuffs.chooseMember')"
          data-test-team-buffs-slot-avatar="2"
          @click.stop="openPartyMember2Browser" />
        <span class="text-sm font-medium truncate" data-test-team-buffs-slot-name="2">{{
          partyMember2DisplayName || t("common.none")
        }}</span>
        <span v-if="section2.length && activeCount(char2Buffs)" class="badge badge-sm badge-primary font-mono">{{
          activeCount(char2Buffs)
        }}</span>
        <button v-if="selectedCharacter2" type="button" class="btn btn-xs btn-ghost" @click.stop="clearCharacter2">
          {{ t("common.clear") }}
        </button>
        <button
          v-if="selectedCharacter2"
          type="button"
          class="btn btn-xs btn-ghost btn-square ml-auto shrink-0"
          :aria-expanded="openTeam2"
          data-test-team-buffs-section="team2"
          @click.stop="openTeam2 = !openTeam2">
          <svg
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048"
            class="size-2.5 opacity-60 fill-current transition-transform"
            :class="{ 'rotate-180': openTeam2 }" aria-hidden="true">
            <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
          </svg>
        </button>
      </div>

      <div
        v-if="selectedCharacter2"
        class="team-buffs-workspace__collapse"
        :class="{ 'team-buffs-workspace__collapse--open': openTeam2 }">
        <div class="team-buffs-workspace__collapse-inner">
          <p v-if="!char2Buffs.length" class="px-3 pb-3 text-xs opacity-50">
            {{ t("teamBuffs.noBuffsFor", { name: partyMember2DisplayName }) }}
          </p>
          <div v-else class="flex flex-col gap-1 px-2 pb-2">
            <BuffRow
              v-for="def in section2"
              :key="def.key"
              :text-source="{ kind: 'character', characterKey: selectedCharacter2 }"
              :ref="(el) => setRowRef(def.key, el)"
              :def="def"
              :enabled="isBuffEnabled(def)"
              :stacks="stacksFor(def.key)"
              :refinement="refinementFor(def.key)"
              :base-attr-value="baseAttrValueFor(def.key)"
              :contribution="contributionLabel(def)"
              @toggle="toggleBuff(def)"
              @set-stacks="setStacks(def, $event)"
              @set-max-stacks="setMaxStacksFor(def)"
              @set-refinement="setRefinementFor(def, $event)"
              @set-base-attr-value="setBaseAttrValueFor(def, $event)" />
          </div>
        </div>
      </div>

      <!-- Kept outside the toggle row above — see the matching comment on
      Teammate 1's browser instance. -->
      <WorkspaceCharacterBrowser
        :character="character"
        :filter-scope-character="character"
        ref="partyMemberBrowser2Ref"
        @character-browser:chosen-character="handlePartyMember2Chosen" />
    </div>

    <!-- Echo Buffs -->
    <div class="bg-base-200 border border-base-300 rounded-xl mb-3 overflow-hidden">
      <button
        type="button"
        class="w-full flex items-center gap-3 p-3 text-left"
        :aria-expanded="openEcho"
        data-test-team-buffs-section="echo"
        @click="openEcho = !openEcho">
        <span class="flex-1 min-w-0 flex items-center gap-2 text-sm font-semibold">
          {{ t("teamBuffs.echoBuffs") }}
          <span v-if="activeCount(echoBuffList)" class="badge badge-sm badge-primary font-mono">{{
            activeCount(echoBuffList)
          }}</span>
        </span>
        <span
          v-if="activeCount(echoBuffList)"
          class="btn btn-xs btn-ghost"
          @click.stop="clearSectionBuffs(echoBuffList)">
          {{ t("common.clear") }}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048"
          class="size-2.5 shrink-0 opacity-60 fill-current transition-transform"
          :class="{ 'rotate-180': openEcho }" aria-hidden="true">
          <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
        </svg>
      </button>
      <div class="team-buffs-workspace__collapse" :class="{ 'team-buffs-workspace__collapse--open': openEcho }">
        <div class="team-buffs-workspace__collapse-inner">
          <div class="flex flex-col gap-1 px-2 pb-2">
            <BuffRow
              v-for="def in sectionEcho"
              :key="def.key"
              :text-source="{ kind: 'echo' }"
              :ref="(el) => setRowRef(def.key, el)"
              :def="def"
              :enabled="isBuffEnabled(def)"
              :stacks="stacksFor(def.key)"
              :refinement="refinementFor(def.key)"
              :base-attr-value="baseAttrValueFor(def.key)"
              :contribution="contributionLabel(def)"
              @toggle="toggleBuff(def)"
              @set-stacks="setStacks(def, $event)"
              @set-max-stacks="setMaxStacksFor(def)"
              @set-refinement="setRefinementFor(def, $event)"
              @set-base-attr-value="setBaseAttrValueFor(def, $event)" />
          </div>
        </div>
      </div>
    </div>

    <!-- Weapon Buffs -->
    <div class="bg-base-200 border border-base-300 rounded-xl mb-3 overflow-hidden">
      <button
        type="button"
        class="w-full flex items-center gap-3 p-3 text-left"
        :aria-expanded="openWeapon"
        data-test-team-buffs-section="weapon"
        @click="openWeapon = !openWeapon">
        <span class="flex-1 min-w-0 flex items-center gap-2 text-sm font-semibold">
          {{ t("teamBuffs.weaponBuffs") }}
          <span v-if="activeCount(weaponTeamBuffList)" class="badge badge-sm badge-primary font-mono">{{
            activeCount(weaponTeamBuffList)
          }}</span>
        </span>
        <span
          v-if="activeCount(weaponTeamBuffList)"
          class="btn btn-xs btn-ghost"
          @click.stop="clearSectionBuffs(weaponTeamBuffList)">
          {{ t("common.clear") }}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2048 2048"
          class="size-2.5 shrink-0 opacity-60 fill-current transition-transform"
          :class="{ 'rotate-180': openWeapon }" aria-hidden="true">
          <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
        </svg>
      </button>
      <div class="team-buffs-workspace__collapse" :class="{ 'team-buffs-workspace__collapse--open': openWeapon }">
        <div class="team-buffs-workspace__collapse-inner">
          <div class="flex flex-col gap-1 px-2 pb-2">
            <BuffRow
              v-for="def in sectionWeapon"
              :key="def.key"
              :text-source="{ kind: 'weapon', weaponKey: teamBuffWeaponKey(def.imageUrl) }"
              :ref="(el) => setRowRef(def.key, el)"
              :def="def"
              :enabled="isBuffEnabled(def)"
              :stacks="stacksFor(def.key)"
              :refinement="refinementFor(def.key)"
              :base-attr-value="baseAttrValueFor(def.key)"
              :contribution="contributionLabel(def)"
              @toggle="toggleBuff(def)"
              @set-stacks="setStacks(def, $event)"
              @set-max-stacks="setMaxStacksFor(def)"
              @set-refinement="setRefinementFor(def, $event)"
              @set-base-attr-value="setBaseAttrValueFor(def, $event)" />
          </div>
        </div>
      </div>
    </div>
    <template #summary>
      <div class="bg-base-200 rounded-xl p-3 flex flex-col gap-3" data-test-team-buffs-summary>
        <div
          v-if="!activeTrayEntries.length"
          class="flex flex-col items-center gap-1.5 text-center py-8 px-4"
          data-test-team-buffs-empty>
          <span class="text-sm font-semibold">{{ t("teamBuffs.noneActive") }}</span>
          <p class="text-xs opacity-60 max-w-xs">
            {{ t("teamBuffs.noneActiveHint") }}
          </p>
        </div>
        <template v-else>
          <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
            {{ t("teamBuffs.activeBuffs") }}
            <span class="font-mono normal-case tracking-normal opacity-70">({{ activeTrayEntries.length }})</span>
          </div>

          <div class="flex flex-col gap-3" data-test-team-buffs-active-tray>
            <div
              v-for="group in activeTrayGroups"
              :key="group.id"
              class="flex flex-col gap-1.5"
              :data-test-team-buffs-tray-group="group.id">
              <div class="flex items-center gap-2 text-xs font-semibold">
                <span
                  v-if="group.image"
                  class="team-buffs-workspace__tray-avatar shrink-0"
                  :style="{ backgroundImage: `url(${group.image})` }"
                  aria-hidden="true" />
                <span class="truncate">{{ group.label }}</span>
                <span class="font-mono font-normal opacity-50">({{ group.entries.length }})</span>
              </div>
              <div class="flex flex-wrap gap-1.5">
                <div
                  v-for="entry in group.entries"
                  :key="entry.key"
                  class="btn btn-xs btn-primary gap-1.5 h-auto max-w-full flex-wrap justify-start text-left py-1 !pr-1">
                  <button type="button" class="flex flex-wrap items-center gap-1.5 min-w-0" @click="jumpTo(entry.key)">
                    {{ entry.label }}
                    <span v-for="c in entry.contributions" :key="c.label" class="font-mono"
                      >+{{ formatPct(c.value) }} {{ c.label }}</span
                    >
                  </button>
                  <button
                    type="button"
                    class="opacity-70 hover:opacity-100 shrink-0 px-1"
                    :aria-label="t('teamBuffs.remove', { name: entry.label })"
                    :data-test-team-buffs-tray-remove="entry.key"
                    @click="disableBuff(entry.key)">
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
      <TeamBuffsMyTeams
        class="mt-3"
        :teams="myTeamsEntries"
        :current-id="activeTeam?.id ?? null"
        :character-name="mainCharacterName"
        @apply="applySavedTeam"
        @delete="deleteSavedTeam" />
      <TeamBuffsRecommendedTeams
        v-if="showRecommendedTeams"
        class="mt-3"
        :teams="recommendedTeams"
        :character-name="mainCharacterName"
        :slot1="selectedCharacter1"
        :slot2="selectedCharacter2"
        :copies="teammateCopies"
        :has-active-buffs="activeTrayEntries.length > 0"
        @set-copy="setTeammateCopy"
        @use="useRecommendedTeam" />
    </template>
    </WorkspaceSplitLayout>
  </div>
</template>

<script setup lang="ts">
import { modifierLabelText } from "../i18n/ui/teamBuffLabels";
import { formatNumber } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { teamBuffText, teamBuffWeaponKey, type TeamBuffSource } from "../i18n/teamBuffText";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import WorkspaceSplitLayout from "./characterWorkspace/WorkspaceSplitLayout.vue";
import { buffsByCharacter, allEchoBuffs, allWeaponTeamBuffs } from "../buffs/index.ts";
import { allCharactersList } from "../characters/characters.ts";
import AppHoverZoomAvatar from "./AppHoverZoomAvatar.vue";
import WorkspaceCharacterBrowser from "./characterWorkspace/WorkspaceCharacterBrowser.vue";
import BuffRow from "./teamBuffsWorkspace/TeamBuffsWorkspaceRow.vue";
import { useCharacterStore } from "../stores/character";
import { useConfirm } from "../composables/useConfirm";
import {
  resolveTeamBuffInstance,
  getExclusiveTeamBuffKeys,
  aggregateTeamBuffStats,
  type PartyBuffModifier,
} from "../buffs/teamBuffs";
import { buffIsPossibleForTeam, buffIsUsed, buffMatchesSearch, resolveHideImpossible } from "../buffs/buffFilters";
import { useFilterPanelOpen } from "../composables/useFilterPanelOpen";
import { setDragPreview, useDragReorder } from "../composables/useDragReorder";
import { getRealisticMaxStacks } from "../characters/effectiveBuffStacks";
import TeamBuffsRecommendedTeams, { type UseTeamRequest } from "./teamBuffsWorkspace/TeamBuffsRecommendedTeams.vue";
import TeamBuffsMyTeams, { type MyTeamsEntry } from "./teamBuffsWorkspace/TeamBuffsMyTeams.vue";
import { useToast } from "../composables/useToast";
import {
  defaultTeamName,
  groupTeamPreview,
  isTeamEmpty,
  teamFromTeamBuffs,
  type SavedTeam,
} from "../characters/savedTeams";
import {
  buildRecommendedTeamBuffs,
  parseTeammateCopy,
  type TeammateCopy,
} from "../buffs/recommendedTeamBuffs";
import { getRecommendedTeams, type SuggestedTeam } from "../characters/recommendedTeams";
import { useSettingsStore } from "../stores/settings";
import { isRecommendedTeamsEnabled } from "../utils/labs";

const { t } = useUiText();

export interface PartyBuffDef {
  key: string;
  name: string;
  details: string;
  imageUrl?: string;
  hasStacks: boolean;
  modifiers: PartyBuffModifier[];
  minStacks: number;
  maxStacks: number;
  realisticMaxStacks?: number;
  alwaysEnabled: boolean;
  inputBase?: boolean;
  modifierBasedOn?: string | null;
  realisticBaseAttrValue?: number;
  hasRefinements?: boolean;
  weaponType?: string;
}

interface Props {
  character: string;
  /** The character's curated `suggestedTeams` from `basic.ts` (issue #663). */
  suggestedTeams?: SuggestedTeam[];
}
const props = defineProps<Props>();

const emit = defineEmits<{
  "updated-team-buffs": [payload: Record<string, unknown>];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const { setCharacterData } = characterStore;

const currentCharacter = computed(
  () => characters.value[props.character] ?? ({} as Record<string, unknown>),
);

const buffsByCharacterIndex = buffsByCharacter as Record<string, PartyBuffDef[]>;
const echoBuffList = allEchoBuffs as PartyBuffDef[];
// Weapon team buffs don't carry their own `hasRefinements` field — the
// legacy page hardcodes `:has-refinements="true"` for the whole weapon
// section instead (CalculatorPartyBuffs.vue). Mirror that here rather than
// mutating the shared `allWeaponTeamBuffs` singleton in place.
const weaponTeamBuffList = (allWeaponTeamBuffs as PartyBuffDef[]).map((def) => ({
  ...def,
  hasRefinements: true,
}));

const selectedCharacter1 = computed({
  get() {
    return (
      (currentCharacter.value as { teamBuffs?: { selectedCharacter1?: string | null } })
        ?.teamBuffs?.selectedCharacter1 ?? null
    );
  },
  set(value: string | null) {
    void setCharacterData(props.character, { teamBuffs: { selectedCharacter1: value } });
  },
});

const selectedCharacter2 = computed({
  get() {
    return (
      (currentCharacter.value as { teamBuffs?: { selectedCharacter2?: string | null } })
        ?.teamBuffs?.selectedCharacter2 ?? null
    );
  },
  set(value: string | null) {
    void setCharacterData(props.character, { teamBuffs: { selectedCharacter2: value } });
  },
});

const char1Buffs = computed(() =>
  selectedCharacter1.value ? (buffsByCharacterIndex[selectedCharacter1.value] ?? []) : [],
);
const char2Buffs = computed(() =>
  selectedCharacter2.value ? (buffsByCharacterIndex[selectedCharacter2.value] ?? []) : [],
);

/**
 * `talentData` is intentionally always empty here — mirrors
 * CalculatorPartyBuffs.vue exactly (see resolveTeamBuffInstance's
 * docstring). Any `Talent`-modifier team buff always resolves against
 * level "10" as a result; that's a pre-existing quirk, preserved on
 * purpose so this workspace produces numbers identical to the legacy page.
 */
const talentData: Record<string, string> = {};

interface StoredBuffEntry {
  isEnabled?: boolean;
  stacks?: number;
  refinement?: string | number;
  baseAttrValue?: number;
}

const storedBuffsMap = computed(
  () =>
    ((currentCharacter.value as { teamBuffs?: { buffs?: Record<string, StoredBuffEntry> } })
      ?.teamBuffs?.buffs ?? {}) as Record<string, StoredBuffEntry>,
);

function buffConfig(key: string): StoredBuffEntry {
  return storedBuffsMap.value[key] ?? {};
}

function isBuffEnabled(def: PartyBuffDef): boolean {
  return def.alwaysEnabled ? true : Boolean(buffConfig(def.key).isEnabled);
}

function setBuffField(key: string, field: keyof StoredBuffEntry, value: unknown) {
  void setCharacterData(props.character, {
    teamBuffs: { buffs: { [key]: { [field]: value } } },
  });
}

// Enabled/stacks/refinement/baseAttrValue are deliberately independent —
// matching CalculatorPartyBuff.vue exactly. Checking a stacking buff does
// NOT jump its stacks to max (a user reports the stacks they actually saw
// in-game); the Max button is the explicit shortcut for that.
function toggleBuff(def: PartyBuffDef) {
  if (def.alwaysEnabled) return;
  const enabling = !isBuffEnabled(def);
  const buffs: Record<string, { isEnabled: boolean }> = {
    [def.key]: { isEnabled: enabling },
  };
  if (enabling) {
    for (const key of getExclusiveTeamBuffKeys(def.key)) {
      buffs[key] = { isEnabled: false };
    }
  }
  void setCharacterData(props.character, { teamBuffs: { buffs } });
}

function disableBuff(key: string) {
  setBuffField(key, "isEnabled", false);
}

function stacksFor(key: string): number {
  return buffConfig(key).stacks ?? 0;
}

function setStacks(def: PartyBuffDef, raw: string | number) {
  const v = Math.max(def.minStacks ?? 0, Math.min(def.maxStacks ?? 0, Number(raw) || 0));
  setBuffField(def.key, "stacks", v);
}

function setMaxStacksFor(def: PartyBuffDef) {
  setBuffField(def.key, "stacks", getRealisticMaxStacks(def.maxStacks, def.realisticMaxStacks));
}

function refinementFor(key: string): string {
  const r = buffConfig(key).refinement;
  return r != null ? String(r) : "1";
}

function setRefinementFor(def: PartyBuffDef, value: string) {
  setBuffField(def.key, "refinement", value);
}

function baseAttrValueFor(key: string): number {
  return buffConfig(key).baseAttrValue ?? 0;
}

function setBaseAttrValueFor(def: PartyBuffDef, raw: string | number) {
  setBuffField(def.key, "baseAttrValue", Number(raw) || 0);
}

function resolveDef(def: PartyBuffDef) {
  return resolveTeamBuffInstance(
    {
      key: def.key,
      alwaysEnabled: def.alwaysEnabled,
      hasStacks: def.hasStacks,
      hasRefinements: def.hasRefinements,
      inputBase: def.inputBase,
      modifierBasedOn: def.modifierBasedOn,
      modifiers: def.modifiers,
    },
    {
      isEnabled: isBuffEnabled(def),
      stacks: stacksFor(def.key),
      refinement: refinementFor(def.key),
      baseAttrValue: baseAttrValueFor(def.key),
    },
    props.character,
    talentData,
    storedBuffsMap.value as Record<string, { isEnabled?: boolean }>,
  );
}

const allRelevantDefs = computed(() => [
  ...char1Buffs.value,
  ...char2Buffs.value,
  ...echoBuffList,
  ...weaponTeamBuffList,
]);

const totalBuffCount = computed(() => allRelevantDefs.value.length);

const teamBuffsData = computed(() => aggregateTeamBuffStats(allRelevantDefs.value.map(resolveDef)));

watch(teamBuffsData, (data) => emit("updated-team-buffs", data), { immediate: true });
onBeforeUnmount(() => emit("updated-team-buffs", {}));

function formatPct(v: number): string {
  const p = Math.round(v * 10000) / 100;
  return `${formatNumber(p, { minimumFractionDigits: p % 1 === 0 ? 0 : 1, maximumFractionDigits: p % 1 === 0 ? 0 : 1 })}%`;
}

/**
 * A resolved buff's own numeric outputs as {label, value} pairs — a purely
 * cosmetic per-row and tray readout. Never feeds back into `teamBuffsData`
 * (the value actually passed to the calculator), so a display
 * miscategorization here can't produce a wrong damage/stat number.
 */
function resolvedContributions(def: PartyBuffDef): { label: string; value: number }[] {
  const data = resolveDef(def).data;
  return Object.entries(data)
    .filter((entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] !== 0)
    .map(([key, value]) => ({ label: modifierLabelText(key), value }));
}

function resolvedTotalFor(def: PartyBuffDef): number {
  return resolvedContributions(def).reduce((sum, c) => sum + c.value, 0);
}

function contributionLabel(def: PartyBuffDef): string {
  const total = resolvedTotalFor(def);
  if (!isBuffEnabled(def) || total === 0) return "—";
  return `+${formatPct(total)}`;
}

function activeCount(defs: PartyBuffDef[]): number {
  return defs.filter(isBuffEnabled).length;
}

function trayEntriesFor(defs: PartyBuffDef[], source: TeamBuffSource | ((def: PartyBuffDef) => TeamBuffSource)) {
  return defs.filter(isBuffEnabled).map((def) => ({
    key: def.key,
    // In the chosen language (#783 PR 3e).
    label: teamBuffText(typeof source === "function" ? source(def) : source, def)
      .name.replace(/^Sequence Node \d+: /, "")
      .replace(/^Outro( Skill)?:\s*/, ""),
    contributions: resolvedContributions(def),
  }));
}

/**
 * Active buffs grouped by source (teammate 1, teammate 2, echoes, weapons)
 * so a long list reads as a few short labelled rows instead of one wall of
 * chips. Empty groups are dropped.
 */
const activeTrayGroups = computed(() =>
  [
    {
      id: "team1",
      label: partyMember1DisplayName.value,
      image: selectedCharacter1.value ? getCharacterImage(selectedCharacter1.value) : null,
      entries: trayEntriesFor(char1Buffs.value, { kind: "character", characterKey: selectedCharacter1.value }),
    },
    {
      id: "team2",
      label: partyMember2DisplayName.value,
      image: selectedCharacter2.value ? getCharacterImage(selectedCharacter2.value) : null,
      entries: trayEntriesFor(char2Buffs.value, { kind: "character", characterKey: selectedCharacter2.value }),
    },
    { id: "echo", label: t("teamBuffs.echoBuffs"), image: null, entries: trayEntriesFor(echoBuffList, { kind: "echo" }) },
    { id: "weapon", label: t("teamBuffs.weaponBuffs"), image: null, entries: trayEntriesFor(weaponTeamBuffList, (def) => ({ kind: "weapon", weaponKey: teamBuffWeaponKey(def.imageUrl) })) },
  ].filter((group) => group.entries.length > 0),
);

const activeTrayEntries = computed(() => activeTrayGroups.value.flatMap((group) => group.entries));

const hideUnused = computed({
  get() {
    return (
      (currentCharacter.value as { teamBuffs?: { hideUnused?: boolean } })?.teamBuffs?.hideUnused ?? false
    );
  },
  set(value: boolean) {
    void setCharacterData(props.character, { teamBuffs: { hideUnused: value } });
  },
});

const hideImpossible = computed({
  get() {
    return resolveHideImpossible(
      (currentCharacter.value as { teamBuffs?: { hideImpossible?: boolean } })?.teamBuffs?.hideImpossible,
    );
  },
  set(value: boolean) {
    void setCharacterData(props.character, { teamBuffs: { hideImpossible: value } });
  },
});

// Weapon types the selected teammates can equip — what "Hide impossible"
// checks weapon buffs against. Empty (no teammates) rules nothing out.
const teamWeaponTypes = computed(() => {
  const types = new Set<string>();
  [selectedCharacter1.value, selectedCharacter2.value].forEach((key) => {
    const weapon = key ? allCharactersList.find((c) => c.key === key)?.weapon : undefined;
    if (weapon) types.add(weapon);
  });
  return [...types];
});

function computeSection(defs: PartyBuffDef[], rawQuery: string): PartyBuffDef[] {
  const q = rawQuery.trim();
  return defs.filter((d) => {
    const enabled = isBuffEnabled(d);
    if (hideUnused.value && !buffIsUsed(d, enabled)) return false;
    // An enabled buff stays visible even when impossible, so it can't keep
    // applying to the calculation from a row the user can no longer see.
    if (hideImpossible.value && !enabled && !buffIsPossibleForTeam(d, teamWeaponTypes.value)) return false;
    return buffMatchesSearch(d, q);
  });
}

const query = ref("");
const section1 = computed(() => computeSection(char1Buffs.value, query.value));
const section2 = computed(() => computeSection(char2Buffs.value, query.value));
const sectionEcho = computed(() => computeSection(echoBuffList, query.value));
const sectionWeapon = computed(() => computeSection(weaponTeamBuffList, query.value));

const anySearchMatch = computed(() => {
  if (!query.value.trim()) return true;
  return [section1.value, section2.value, sectionEcho.value, sectionWeapon.value].some(
    (s) => s.length > 0,
  );
});

const openTeam1 = useFilterPanelOpen("team-buffs-team1");
const openTeam2 = useFilterPanelOpen("team-buffs-team2");
const openEcho = useFilterPanelOpen("team-buffs-echo");
const openWeapon = useFilterPanelOpen("team-buffs-weapon");

const { confirm, ask } = useConfirm();
const { showToast } = useToast();

async function handleResetAll() {
  const saved = activeTeam.value;
  const confirmed = await confirm(
    saved
      ? t("teamBuffs.resetConfirmSaved", { name: characterDisplayName(props.character), team: saved.name })
      : t("teamBuffs.resetConfirm", { name: characterDisplayName(props.character) }),
    {
      title: t("teamBuffs.resetTitle"),
      confirmLabel: t("teamBuffs.resetAll"),
      variant: "warning",
    },
  );
  if (!confirmed) {
    return;
  }
  characterStore.clearAllTeamBuffs(props.character);
  if (saved) {
    showToast(t("teamBuffs.startedUnsaved", { team: saved.name }));
  }
}

// --- Saved teams (issue #756, ADR 0063) ---
// The store keeps a saved team in step with the live team; this section is
// the tab's controls: name, save, rename, apply, delete.
const activeTeam = computed<SavedTeam | null>(() => characterStore.getActiveTeam(props.character));
const savedTeams = computed<SavedTeam[]>(() => characterStore.getSavedTeams(props.character));
const liveTeam = computed(() =>
  teamFromTeamBuffs((currentCharacter.value as { teamBuffs?: Parameters<typeof teamFromTeamBuffs>[0] }).teamBuffs),
);
const liveTeamEmpty = computed(() => isTeamEmpty(liveTeam.value));
const currentTeamName = computed(() => activeTeam.value?.name ?? t("teamBuffs.unsavedTeam"));

function liveDefaultName(): string {
  return defaultTeamName([partyMember1DisplayName.value, partyMember2DisplayName.value]) || t("teamBuffs.newTeam");
}

const nameMode = ref<"save" | "rename" | null>(null);
const nameDraft = ref("");
const nameInputEl = ref<HTMLInputElement | null>(null);

async function openNameInput(mode: "save" | "rename", draft: string) {
  nameMode.value = mode;
  nameDraft.value = draft;
  await nextTick();
  nameInputEl.value?.select();
}
function startSave() {
  void openNameInput("save", liveDefaultName());
}
function startRename() {
  if (activeTeam.value) void openNameInput("rename", activeTeam.value.name);
}
function cancelName() {
  nameMode.value = null;
}
function confirmName() {
  const name = nameDraft.value.trim();
  if (!name) return;
  if (nameMode.value === "rename" && activeTeam.value) {
    characterStore.renameTeam(props.character, activeTeam.value.id, name);
  } else if (nameMode.value === "save") {
    characterStore.saveTeam(props.character, name);
  }
  nameMode.value = null;
}
watch(
  () => props.character,
  () => cancelName(),
);

/**
 * Before replacing the live team: false when the player cancels. Asks only
 * when the current team is unsaved and not empty; a saved current team is
 * already synced, so nothing is lost by switching.
 */
async function keepUnsavedTeam(message: string): Promise<boolean> {
  if (activeTeam.value || liveTeamEmpty.value) return true;
  const choice = await ask(message, {
    title: t("teamBuffs.keepTitle"),
    confirmLabel: t("teamBuffs.saveFirst"),
    discardLabel: t("common.discard"),
    cancelLabel: t("common.cancel"),
  });
  if (choice === "cancel") return false;
  if (choice === "confirm") characterStore.saveTeam(props.character, liveDefaultName());
  return true;
}

async function applySavedTeam(teamId: string) {
  const target = savedTeams.value.find((team) => team.id === teamId);
  if (!target) return;
  if (!(await keepUnsavedTeam(t("teamBuffs.keepApply", { team: target.name })))) return;
  cancelName();
  characterStore.applyTeam(props.character, teamId);
}

// Issue #758: start an empty, unsaved team. Same result as Reset all, but
// asks to save an unsaved team first instead of a plain confirm.
async function startNewTeam() {
  const saved = activeTeam.value;
  if (!(await keepUnsavedTeam(t("teamBuffs.keepNew")))) return;
  cancelName();
  characterStore.clearAllTeamBuffs(props.character);
  if (saved) {
    showToast(t("teamBuffs.startedNew", { team: saved.name }));
  }
}

async function deleteSavedTeam(teamId: string) {
  const target = savedTeams.value.find((team) => team.id === teamId);
  if (!target) return;
  const isCurrent = activeTeam.value?.id === teamId;
  const confirmed = await confirm(
    isCurrent
      ? t("teamBuffs.deleteCurrent", { team: target.name })
      : t("teamBuffs.deleteOther", { team: target.name }),
    { title: t("teamBuffs.deleteTeam"), confirmLabel: t("teamBuffs.deleteTeam"), variant: "error" },
  );
  if (!confirmed) return;
  if (isCurrent) cancelName();
  characterStore.deleteTeam(props.character, teamId);
}

function memberSummary(key: string | null) {
  if (!key) return null;
  return {
    key,
    name: characterDisplayName(key),
    rarity: allCharactersList.find((c) => c.key === key)?.rarity ?? null,
  };
}

const myTeamsEntries = computed<MyTeamsEntry[]>(() =>
  savedTeams.value.map((saved) => {
    const groups = groupTeamPreview(saved.team, {
      buffsByCharacter: buffsByCharacterIndex,
      echoBuffs: echoBuffList,
      weaponBuffs: weaponTeamBuffList,
      displayName: (key: string) => characterDisplayName(key),
      modifierLabel: modifierLabelText,
      echoLabel: t("teamBuffs.echoBuffs"),
      weaponLabel: t("teamBuffs.weaponBuffs"),
      buffName: (def, groupId, memberKey) =>
        teamBuffText(
          groupId === "echo"
            ? { kind: "echo" }
            : groupId === "weapon"
              ? { kind: "weapon", weaponKey: teamBuffWeaponKey((def as PartyBuffDef).imageUrl) }
              : { kind: "character", characterKey: memberKey },
          def as PartyBuffDef,
        ).name,
    });
    return {
      id: saved.id,
      name: saved.name,
      members: [saved.team.selectedCharacter1, saved.team.selectedCharacter2]
        .map(memberSummary)
        .filter((m): m is NonNullable<ReturnType<typeof memberSummary>> => m !== null),
      groups,
      buffCount: groups.reduce((sum, group) => sum + group.entries.length, 0),
    };
  }),
);

function clearSectionBuffs(defs: PartyBuffDef[]) {
  characterStore.removeTeamBuffKeys(
    props.character,
    defs.map((d) => d.key),
  );
}

const rowRefs: Record<string, { $el: HTMLElement } | HTMLElement> = {};
function setRowRef(key: string, el: unknown) {
  if (el) rowRefs[key] = el as { $el: HTMLElement } | HTMLElement;
}

async function jumpTo(key: string) {
  type Owner = { open: typeof openTeam1; defs: PartyBuffDef[] };
  let owner: Owner | null = null;
  if (char1Buffs.value.some((d) => d.key === key)) owner = { open: openTeam1, defs: char1Buffs.value };
  else if (char2Buffs.value.some((d) => d.key === key)) owner = { open: openTeam2, defs: char2Buffs.value };
  else if (echoBuffList.some((d) => d.key === key)) owner = { open: openEcho, defs: echoBuffList };
  else if (weaponTeamBuffList.some((d) => d.key === key)) owner = { open: openWeapon, defs: weaponTeamBuffList };
  if (!owner) return;

  owner.open.value = true;
  await nextTick();
  const target = rowRefs[key];
  const el = target && "$el" in target ? target.$el : target;
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
}

// --- Teammate picker: clicking the avatar opens the v3
// WorkspaceCharacterBrowser modal — consistent with the icon-click pattern
// used elsewhere in v3 (weapon panel, party page, Command Bar avatar), and
// replaces the AppRichSelect dropdown this used to pair the avatar with.

const partyMemberBrowser1Ref = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);
const partyMemberBrowser2Ref = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

const partyMember1DisplayName = computed(() =>
  selectedCharacter1.value ? characterDisplayName(selectedCharacter1.value) : "",
);
const partyMember2DisplayName = computed(() =>
  selectedCharacter2.value ? characterDisplayName(selectedCharacter2.value) : "",
);

const partyMember1Rarity = computed(() => {
  const key = selectedCharacter1.value;
  if (!key) return null;
  return allCharactersList.find((c) => c.key === key)?.rarity ?? null;
});
const partyMember2Rarity = computed(() => {
  const key = selectedCharacter2.value;
  if (!key) return null;
  return allCharactersList.find((c) => c.key === key)?.rarity ?? null;
});

function openPartyMember1Browser() {
  partyMemberBrowser1Ref.value?.triggerOpenModal();
}
function openPartyMember2Browser() {
  partyMemberBrowser2Ref.value?.triggerOpenModal();
}
// --- Recommended teams (Labs "recommendedTeams", issue #663) ---
const settingsStore = useSettingsStore();
const showRecommendedTeams = computed(() => isRecommendedTeamsEnabled(settingsStore));
const recommendedTeams = computed(() => getRecommendedTeams(props.character, props.suggestedTeams));
const mainCharacterName = computed(() => characterDisplayName(props.character));
// Each teammate's sequence and signature weapon, remembered across characters.
const teammateCopies = computed(() => {
  const saved = (settingsStore.config as { teammateCopies?: unknown })?.teammateCopies;
  return (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
});
// Replaced whole per teammate (ADR 0058's reason for not merging).
function setTeammateCopy(teammate: string, copy: TeammateCopy) {
  const config = settingsStore.config as { teammateCopies?: Record<string, TeammateCopy> };
  config.teammateCopies = { ...(teammateCopies.value as Record<string, TeammateCopy>), [teammate]: copy };
}
function elementOf(key: string): string {
  return allCharactersList.find((c) => c.key === key)?.element ?? "";
}
// Without buffs, the same as picking each teammate by hand: fills the slots,
// leaves buffs alone. With buffs, also saves their typical buffs (ADR 0059).
function useRecommendedTeam({ members: [first, second], withBuffs, mode }: UseTeamRequest) {
  // A different team is never written into a saved one (ADR 0063).
  const saved = activeTeam.value;
  if (saved) {
    characterStore.detachTeam(props.character);
    showToast(t("teamBuffs.startedUnsaved", { team: saved.name }));
  }
  selectedCharacter1.value = first;
  selectedCharacter2.value = second;
  if (!withBuffs) return;
  const buffs = buildRecommendedTeamBuffs({
    teammates: [first, second].map((key) => ({
      key,
      copy: parseTeammateCopy(teammateCopies.value[key]),
    })),
    teamElements: [props.character, first, second].map(elementOf),
    existing: storedBuffsMap.value,
    mode,
  });
  void setCharacterData(props.character, { teamBuffs: { buffs } });
}

function handlePartyMember1Chosen(nextCharacter: string) {
  selectedCharacter1.value = nextCharacter;
}
function handlePartyMember2Chosen(nextCharacter: string) {
  selectedCharacter2.value = nextCharacter;
}
function clearCharacter1() {
  selectedCharacter1.value = null;
}
function clearCharacter2() {
  selectedCharacter2.value = null;
}

// Issue #760: swap the two teammates, by dragging one card's handle onto the
// other or with the Swap teammates button. Both slots are read the same way
// by the calculator, so numbers don't change; one write, so a saved team in
// use syncs once. Each card's open/closed state goes with its teammate.
function swapTeammates() {
  const first = selectedCharacter1.value;
  const second = selectedCharacter2.value;
  if (!first && !second) return;
  void setCharacterData(props.character, { teamBuffs: { selectedCharacter1: second, selectedCharacter2: first } });
  const wasOpen1 = openTeam1.value;
  openTeam1.value = openTeam2.value;
  openTeam2.value = wasOpen1;
}

const {
  dragIndex: teammateDragIndex,
  dropIndex: teammateDropIndex,
  onDragStart: onTeammateDragStart,
  onDragEnter: onTeammateDragEnter,
  onDragOver: onTeammateDragOver,
  onDrop: onTeammateDrop,
  onDragEnd: onTeammateDragEnd,
} = useDragReorder(() => swapTeammates());

function onTeammateHandleDragStart(index: number, event: DragEvent) {
  // Must set dataTransfer during dragstart on the draggable node (esp. Safari/Firefox)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(index));
  }
  setDragPreview(
    event,
    (event.currentTarget as HTMLElement | null)?.closest<HTMLElement>("[data-test-team-buffs-teammate-card]"),
    { maxHeight: 64 },
  );
  onTeammateDragStart(index);
}

function getCharacterImage(character: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${character}.png`;
}
</script>

<style scoped>
.team-buffs-workspace__collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.2s ease;
}
.team-buffs-workspace__collapse--open {
  grid-template-rows: 1fr;
}
.team-buffs-workspace__collapse-inner {
  overflow: hidden;
  min-height: 0;
}
.team-buffs-workspace__tray-avatar {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 100%;
  background-size: contain;
  background-position: center;
  background-repeat: no-repeat;
  border: 1px solid oklch(var(--bc) / 0.2);
}
.team-buffs-workspace__avatar {
  position: relative;
  width: 3rem;
  height: 3rem;
  background-repeat: no-repeat;
  background-size: contain;
  background-position: center;
  border-radius: 100%;
  border-width: 1px;
  border-style: solid;
  border-color: oklch(var(--bc) / 0.2);
}
</style>
