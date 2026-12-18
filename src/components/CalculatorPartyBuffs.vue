<template>
  <div>
    <div class="party-buffs__header flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg bg-base-200 p-1 pl-3">
      <h3 class="text-sm font-semibold">{{ t("teamBuffs.title") }}</h3>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="btn btn-sm"
          data-test-party-buffs-clear-all
          @click="clearAllPartyBuffs">
          {{ t("teamBuffs.classic.clearAll") }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          data-test-party-buffs-clear-weapons
          @click="clearWeaponPartyBuffs">
          {{ t("teamBuffs.classic.clearWeapons") }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          data-test-party-buffs-clear-echoes
          @click="clearEchoPartyBuffs">
          {{ t("teamBuffs.classic.clearEchoes") }}
        </button>
      </div>
    </div>
    <div class="party-buffs__filters flex flex-wrap items-center gap-2 mb-4">
      <input
        v-model="searchQuery"
        type="search"
        :placeholder="t('teamBuffs.classic.search')"
        class="input input-bordered input-sm w-full max-w-xs"
        data-test-party-buffs-search />
      <button
        type="button"
        class="btn btn-sm btn-ghost"
        data-test-party-buffs-search-clear
        @click="resetSearch">
        {{ t("common.clear") }}
      </button>
      <div class="form-control sm:ml-auto">
        <label class="label cursor-pointer flex gap-2 justify-start">
          <input
            v-model="hideUnusedBuffs"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
            data-test-party-buffs-hide-unused />
          <span class="label-text">{{ t("teamBuffs.classic.hideUnused") }}</span>
        </label>
      </div>
      <div class="form-control" :title="t('teamBuffs.hideImpossibleTitle')">
        <label class="label cursor-pointer flex gap-2 justify-start">
          <input
            v-model="hideImpossibleBuffs"
            type="checkbox"
            class="toggle toggle-primary toggle-sm"
            data-test-party-buffs-hide-impossible />
          <span class="label-text">{{ t("teamBuffs.classic.hideImpossible") }}</span>
        </label>
      </div>
    </div>
    <div class="teammate_selects flex justify-center">
      <div class="teammate__select rounded-lg bg-base-100 p-4">
        <div class="character__selection party-member__selection">
          <div class="character__selection__left flex flex-col gap-2">
            <div
              class="character__selection__avatar cursor-pointer"
              :class="{
                'border-amber-300': partyMember1Rarity === 5,
                'border-violet-600': partyMember1Rarity === 4,
              }"
              :style="{
                backgroundImage: `url(${getCharacterImage(selectedCharacter1)})`,
              }"
              data-test-party-member-1-avatar
              @click="openPartyMember1Browser">
              <div class="character__selection__avatar-overlay">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  class="character__selection__avatar-icon"
                  aria-hidden="true">
                  <path
                    d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"
                    fill="#FFFFFF" />
                </svg>
              </div>
            </div>
          </div>
          <div class="character__selection__form">
            <AppRichSelect
              v-model="selectedCharacter1"
              :options="partyMember1Options"
              searchable
              allow-empty
              :empty-label="t('common.none')"
              :search-placeholder="t('teamBuffs.classic.findCharacter')"
              :aria-label="t('teamBuffs.classic.chooseFirst')"
              data-test-party-member-1-input />
            <div class="btn btn-xs btn-primary mt-2" @click="clearCharacter1">
              {{ t("common.clear") }}
            </div>
          </div>
        </div>
        <CalculatorCharacterBrowser
          :character="character"
          :filter-scope-character="character"
          ref="partyMemberBrowser1Ref"
          @character-browser:chosen-character="handlePartyMember1Chosen" />
      </div>
      <div class="teammate__select rounded-lg bg-base-100 p-4">
        <div class="character__selection party-member__selection">
          <div class="character__selection__left flex flex-col gap-2">
            <div
              class="character__selection__avatar cursor-pointer"
              :class="{
                'border-amber-300': partyMember2Rarity === 5,
                'border-violet-600': partyMember2Rarity === 4,
              }"
              :style="{
                backgroundImage: `url(${getCharacterImage(selectedCharacter2)})`,
              }"
              data-test-party-member-2-avatar
              @click="openPartyMember2Browser">
              <div class="character__selection__avatar-overlay">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  class="character__selection__avatar-icon"
                  aria-hidden="true">
                  <path
                    d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"
                    fill="#FFFFFF" />
                </svg>
              </div>
            </div>
          </div>
          <div class="character__selection__form">
            <AppRichSelect
              v-model="selectedCharacter2"
              :options="partyMember2Options"
              searchable
              allow-empty
              :empty-label="t('common.none')"
              :search-placeholder="t('teamBuffs.classic.findCharacter')"
              :aria-label="t('teamBuffs.classic.chooseSecond')"
              data-test-party-member-2-input />
            <div class="btn btn-xs btn-primary mt-2" @click="clearCharacter2">
              {{ t("common.clear") }}
            </div>
          </div>
        </div>
        <CalculatorCharacterBrowser
          :character="character"
          :filter-scope-character="character"
          ref="partyMemberBrowser2Ref"
          @character-browser:chosen-character="handlePartyMember2Chosen" />
      </div>
    </div>

    <div
      v-if="selectedCharacter1"
      class="collapse collapse-arrow bg-base-100 border-base-300 border my-4"
      data-test-party-buff-char-1-collapse-bar>
      <input type="checkbox" />
      <h3 class="collapse-title text-xl party-buffs__collapse-title" data-test-party-member-1-name>
        <span>{{ t("teamBuffs.classic.buffsFor", { name: partyMember1DisplayName }) }}</span>
        <span class="badge badge-neutral badge-sm shrink-0">
          {{ partyMember1BuffCount }}
        </span>
      </h3>
      <div class="collapse-content">
        <template v-if="!buffsByCharacterIndex[selectedCharacter1]">
          <p>{{ t("teamBuffs.noBuffsFor", { name: partyMember1DisplayName }) }}</p>
        </template>
        <template v-else-if="filteredChar1Buffs.length === 0">
          <p>{{ t("teamBuffs.classic.noMatch") }}</p>
        </template>
        <template v-else>
          <CalculatorPartyBuff
            v-for="buff in filteredChar1Buffs"
            :key="buff.key"
            :character="character"
            :unique-key="buff.key"
            :text-source="{ kind: 'character', characterKey: selectedCharacter1 }"
            :name="buff.name"
            :details="buff.details"
            :always-enabled="buff.alwaysEnabled"
            :has-stacks="buff.hasStacks"
            :min-stacks="buff.minStacks"
            :max-stacks="buff.maxStacks"
            :realistic-max-stacks="buff.realisticMaxStacks"
            :modifiers="buff.modifiers"
            :input-base="buff.inputBase"
            :modifier-based-on="buff.modifierBasedOn"
            :realistic-base-attr-value="buff.realisticBaseAttrValue"
            @updated-party-buff="handleUpdatedPartyBuff1"
            :talent-data="talentData"
            class="character__buff character__buffs__one"></CalculatorPartyBuff>
        </template>
      </div>
    </div>

    <div
      v-if="selectedCharacter2"
      class="collapse collapse-arrow bg-base-100 border-base-300 border my-4"
      data-test-party-buff-char-2-collapse-bar>
      <input type="checkbox" />
      <h3 class="collapse-title text-xl party-buffs__collapse-title" data-test-party-member-2-name>
        <span>{{ t("teamBuffs.classic.buffsFor", { name: partyMember2DisplayName }) }}</span>
        <span class="badge badge-neutral badge-sm shrink-0">
          {{ partyMember2BuffCount }}
        </span>
      </h3>
      <div class="collapse-content">
        <template v-if="!buffsByCharacterIndex[selectedCharacter2]">
          <p>{{ t("teamBuffs.noBuffsFor", { name: partyMember2DisplayName }) }}</p>
        </template>
        <template v-else-if="filteredChar2Buffs.length === 0">
          <p>{{ t("teamBuffs.classic.noMatch") }}</p>
        </template>
        <template v-else>
          <CalculatorPartyBuff
            v-for="buff in filteredChar2Buffs"
            :key="buff.key"
            :character="character"
            :unique-key="buff.key"
            :text-source="{ kind: 'character', characterKey: selectedCharacter2 }"
            :name="buff.name"
            :details="buff.details"
            :always-enabled="buff.alwaysEnabled"
            :has-stacks="buff.hasStacks"
            :min-stacks="buff.minStacks"
            :max-stacks="buff.maxStacks"
            :realistic-max-stacks="buff.realisticMaxStacks"
            :modifiers="buff.modifiers"
            :input-base="buff.inputBase"
            :modifier-based-on="buff.modifierBasedOn"
            :realistic-base-attr-value="buff.realisticBaseAttrValue"
            @updated-party-buff="handleUpdatedPartyBuff2"
            :talent-data="talentData"
            class="character__buff character__buffs__two"></CalculatorPartyBuff>
        </template>
      </div>
    </div>

    <div
      class="collapse collapse-arrow bg-base-100 border-base-300 border my-4"
      data-test-party-buff-echoes-collapse-bar>
      <input type="checkbox" v-model="echoBuffsExpanded" />
      <h3 class="collapse-title text-xl party-buffs__collapse-title">
        <span>{{ t("teamBuffs.echoBuffs") }}</span>
        <span class="badge badge-neutral badge-sm shrink-0">
          {{ echoBuffCount }}
        </span>
      </h3>
      <div class="collapse-content">
        <p v-if="filteredEchoBuffs.length === 0" class="text-sm opacity-70">{{ t("teamBuffs.classic.noMatch") }}</p>
        <CalculatorPartyBuff
          v-for="buff in filteredEchoBuffs"
          :key="buff.key"
          :character="character"
          :unique-key="buff.key"
          :text-source="{ kind: 'echo' }"
          :name="buff.name"
          :details="buff.details"
          :always-enabled="buff.alwaysEnabled"
          :has-stacks="buff.hasStacks"
          :min-stacks="buff.minStacks"
          :max-stacks="buff.maxStacks"
          :realistic-max-stacks="buff.realisticMaxStacks"
          :modifiers="buff.modifiers"
          :buff-image-url="echoBuffsExpanded ? buff.imageUrl : ''"
          :input-base="buff.inputBase"
          :modifier-based-on="buff.modifierBasedOn ?? null"
          :realistic-base-attr-value="buff.realisticBaseAttrValue"
          @updated-party-buff="handleUpdatedPartyBuffEcho"
          :talent-data="talentData"
          class="character__buff character__buffs__echoes"></CalculatorPartyBuff>
      </div>
    </div>

    <div
      class="collapse collapse-arrow bg-base-100 border-base-300 border my-4"
      data-test-party-buff-weapons-collapse-bar>
      <input type="checkbox" v-model="weaponBuffsExpanded" />
      <h3 class="collapse-title text-xl party-buffs__collapse-title">
        <span>{{ t("teamBuffs.weaponBuffs") }}</span>
        <span class="badge badge-neutral badge-sm shrink-0">
          {{ weaponBuffCount }}
        </span>
      </h3>
      <div class="collapse-content">
        <p v-if="filteredWeaponBuffs.length === 0" class="text-sm opacity-70">{{ t("teamBuffs.classic.noMatch") }}</p>
        <CalculatorPartyBuff
          v-for="buff in filteredWeaponBuffs"
          :key="buff.key"
          :character="character"
          :unique-key="buff.key"
          :text-source="{ kind: 'weapon', weaponKey: teamBuffWeaponKey(buff.imageUrl) }"
          :name="buff.name"
          :details="buff.details"
          :always-enabled="buff.alwaysEnabled"
          :has-stacks="buff.hasStacks"
          :min-stacks="buff.minStacks"
          :max-stacks="buff.maxStacks"
          :realistic-max-stacks="buff.realisticMaxStacks"
          :modifiers="buff.modifiers"
          :buff-image-url="weaponBuffsExpanded ? buff.imageUrl : ''"
          :input-base="buff.inputBase"
          :modifier-based-on="buff.modifierBasedOn ?? null"
          :realistic-base-attr-value="buff.realisticBaseAttrValue"
          @updated-party-buff="handleUpdatedPartyBuffEcho"
          :talent-data="talentData"
          :has-refinements="true"
          class="character__buff character__buffs__weapons"></CalculatorPartyBuff>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { teamBuffWeaponKey } from "../i18n/teamBuffText";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import {
  buffsByCharacter,
  allEchoBuffs,
  allWeaponTeamBuffs,
} from "../buffs/index.ts";
import {
  allCharactersList,
  characterPickerRoster,
  getCharactersAvailable,
} from "../characters/characters.ts";
import AppRichSelect, {
  type AppRichSelectOption,
} from "./AppRichSelect.vue";
import CalculatorCharacterBrowser from "./CalculatorCharacterBrowser.vue";
import CalculatorPartyBuff from "./CalculatorPartyBuff.vue";
import { useCharacterStore } from "../stores/character";
import { useConfirm } from "../composables/useConfirm";
import type { PartyBuffModifier } from "./CalculatorPartyBuff.vue";
import { aggregateTeamBuffStats } from "../buffs/teamBuffs";
import { buffIsPossibleForTeam, buffIsUsed, buffMatchesSearch, resolveHideImpossible } from "../buffs/buffFilters";

const { t } = useUiText();

type PartyBuffEmit = { key: string; data: Record<string, unknown> };

const props = defineProps<{
  character: string;
}>();

const emit = defineEmits<{
  "updated-team-buffs": [payload: Record<string, unknown>];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const { setCharacterData } = characterStore;

const buffsDataChar1 = ref<PartyBuffEmit[]>([]);
const buffsDataChar2 = ref<PartyBuffEmit[]>([]);
const buffsDataEcho = ref<PartyBuffEmit[]>([]);
const talentData = ref<Record<string, string>>({});
const echoBuffsExpanded = ref(false);
const weaponBuffsExpanded = ref(false);
const searchQuery = ref("");

type PartyBuffDef = {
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
};

const buffsByCharacterIndex = buffsByCharacter as Record<string, PartyBuffDef[]>;
const echoBuffList = allEchoBuffs as PartyBuffDef[];
const weaponTeamBuffList = allWeaponTeamBuffs as PartyBuffDef[];

const echoBuffKeys = allEchoBuffs.map((buff) => buff.key);
const weaponBuffKeys = allWeaponTeamBuffs.map((buff) => buff.key);

const currentCharacter = computed(
  () => characters.value[props.character] ?? ({} as Record<string, unknown>),
);

const selectedCharacter1 = computed({
  get() {
    return (
      (currentCharacter.value as { teamBuffs?: { selectedCharacter1?: string | null } })
        ?.teamBuffs?.selectedCharacter1 ?? null
    );
  },
  set(value: string | null) {
    void setCharacterData(props.character, {
      teamBuffs: { selectedCharacter1: value },
    });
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
    void setCharacterData(props.character, {
      teamBuffs: { selectedCharacter2: value },
    });
  },
});

const hideUnusedBuffs = computed({
  get() {
    return (
      (currentCharacter.value as { teamBuffs?: { hideUnused?: boolean } })?.teamBuffs
        ?.hideUnused ?? false
    );
  },
  set(value: boolean) {
    void setCharacterData(props.character, {
      teamBuffs: { hideUnused: value },
    });
  },
});

// Same persisted key and semantics as CalculatorTeamBuffsWorkspace.vue's
// "Hide impossible" (ADR 0033).
const hideImpossibleBuffs = computed({
  get() {
    return resolveHideImpossible(
      (currentCharacter.value as { teamBuffs?: { hideImpossible?: boolean } })?.teamBuffs
        ?.hideImpossible,
    );
  },
  set(value: boolean) {
    void setCharacterData(props.character, {
      teamBuffs: { hideImpossible: value },
    });
  },
});

// Weapon types the selected teammates can equip. Empty rules nothing out.
const teamWeaponTypes = computed(() => {
  const types = new Set<string>();
  [selectedCharacter1.value, selectedCharacter2.value].forEach((key) => {
    const weapon = key ? allCharactersList.find((c) => c.key === key)?.weapon : undefined;
    if (weapon) types.add(weapon);
  });
  return [...types];
});

function resetSearch() {
  searchQuery.value = "";
}

const partyMemberBrowser1Ref = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

const partyMemberBrowser2Ref = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

type CharacterPickerList = ReturnType<typeof getCharactersAvailable>;

const charactersList = ref<CharacterPickerList>({ five: [], four: [] });

const rosterKeySet = computed(
  () =>
    new Set([
      ...characterPickerRoster.five.map((c) => c.key),
      ...characterPickerRoster.four.map((c) => c.key),
    ]),
);

const partyMember1NotOnRoster = computed(() => {
  const k = selectedCharacter1.value;
  if (!k || rosterKeySet.value.has(k)) {
    return null;
  }
  return { key: k, name: characterDisplayName(k) };
});

const partyMember2NotOnRoster = computed(() => {
  const k = selectedCharacter2.value;
  if (!k || rosterKeySet.value.has(k)) {
    return null;
  }
  return { key: k, name: characterDisplayName(k) };
});

function buildPartyMemberOptions(
  offRosterMember: { key: string; name: string } | null,
): AppRichSelectOption[] {
  const mapBucket = (
    chars: CharacterPickerList["five"],
    group: string,
  ): AppRichSelectOption[] =>
    chars.map((char) => ({
      value: char.key,
      label: characterDisplayName(char.key, char.name),
      group,
      image: getCharacterImage(char.key),
    }));

  const options = [
    ...mapBucket(charactersList.value.five, "5 Star"),
    ...mapBucket(charactersList.value.four, "4 Star"),
  ];

  if (offRosterMember) {
    options.push({
      value: offRosterMember.key,
      label: offRosterMember.name,
      group: "Other",
      image: getCharacterImage(offRosterMember.key),
    });
  }

  return options;
}

const partyMember1Options = computed(() =>
  buildPartyMemberOptions(partyMember1NotOnRoster.value),
);

const partyMember2Options = computed(() =>
  buildPartyMemberOptions(partyMember2NotOnRoster.value),
);

const partyMember1DisplayName = computed(() =>
  selectedCharacter1.value
    ? characterDisplayName(selectedCharacter1.value)
    : "",
);

const partyMember2DisplayName = computed(() =>
  selectedCharacter2.value
    ? characterDisplayName(selectedCharacter2.value)
    : "",
);

const partyMember1Rarity = computed(() => {
  const key = selectedCharacter1.value;
  if (!key) {
    return null;
  }
  return allCharactersList.find((c) => c.key === key)?.rarity ?? null;
});

const partyMember2Rarity = computed(() => {
  const key = selectedCharacter2.value;
  if (!key) {
    return null;
  }
  return allCharactersList.find((c) => c.key === key)?.rarity ?? null;
});

const storedTeamBuffs = computed(
  () =>
    (
      currentCharacter.value as {
        teamBuffs?: { buffs?: Record<string, { isEnabled?: boolean }> };
      }
    )?.teamBuffs?.buffs ?? {},
);

function getEnabledBuffCount(keys: string[]): number {
  return keys.reduce((count, key) => {
    return storedTeamBuffs.value[key]?.isEnabled ? count + 1 : count;
  }, 0);
}

const partyMember1BuffCount = computed(() => {
  const key = selectedCharacter1.value;
  if (!key) {
    return 0;
  }
  const buffs = buffsByCharacterIndex[key] ?? [];
  return getEnabledBuffCount(buffs.map((buff) => buff.key));
});

const partyMember2BuffCount = computed(() => {
  const key = selectedCharacter2.value;
  if (!key) {
    return 0;
  }
  const buffs = buffsByCharacterIndex[key] ?? [];
  return getEnabledBuffCount(buffs.map((buff) => buff.key));
});

const echoBuffCount = computed(() => getEnabledBuffCount(echoBuffKeys));

const weaponBuffCount = computed(() => getEnabledBuffCount(weaponBuffKeys));

function buffMatchesFilters(buff: PartyBuffDef): boolean {
  const enabled = Boolean(storedTeamBuffs.value[buff.key]?.isEnabled);
  if (hideUnusedBuffs.value && !buffIsUsed(buff, enabled)) {
    return false;
  }
  // An enabled buff is never hidden, so it can't keep applying unseen.
  if (hideImpossibleBuffs.value && !enabled && !buffIsPossibleForTeam(buff, teamWeaponTypes.value)) {
    return false;
  }
  return buffMatchesSearch(buff, searchQuery.value);
}

const filteredChar1Buffs = computed(() => {
  const key = selectedCharacter1.value;
  if (!key) {
    return [];
  }
  return (buffsByCharacterIndex[key] ?? []).filter(buffMatchesFilters);
});

const filteredChar2Buffs = computed(() => {
  const key = selectedCharacter2.value;
  if (!key) {
    return [];
  }
  return (buffsByCharacterIndex[key] ?? []).filter(buffMatchesFilters);
});

const filteredEchoBuffs = computed(() => echoBuffList.filter(buffMatchesFilters));

const filteredWeaponBuffs = computed(() => weaponTeamBuffList.filter(buffMatchesFilters));

function openPartyMember1Browser() {
  partyMemberBrowser1Ref.value?.triggerOpenModal();
}

function openPartyMember2Browser() {
  partyMemberBrowser2Ref.value?.triggerOpenModal();
}

function handlePartyMember1Chosen(nextCharacter: string) {
  selectedCharacter1.value = nextCharacter;
}

function handlePartyMember2Chosen(nextCharacter: string) {
  selectedCharacter2.value = nextCharacter;
}

const buffsFormatted = computed(() =>
  aggregateTeamBuffStats([
    ...buffsDataChar1.value,
    ...buffsDataChar2.value,
    ...buffsDataEcho.value,
  ]),
);

function updatedStats() {
  emit("updated-team-buffs", buffsFormatted.value);
}

watch(
  selectedCharacter1,
  () => {
    buffsDataChar1.value = [];
    updatedStats();
  },
  { immediate: true },
);

watch(
  selectedCharacter2,
  () => {
    buffsDataChar2.value = [];
    updatedStats();
  },
  { immediate: true },
);

function getCharacterImage(character: string | null) {
  if (!character) {
    return `https://ryanbenson.github.io/wuthering-waves-assets/images/T_IconAchv_002.png`;
  }
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${character}.png`;
}

function handleUpdatedPartyBuff1(buffInfo: PartyBuffEmit) {
  const buffIndex = buffsDataChar1.value.findIndex((buff) => buff.key === buffInfo.key);
  if (buffIndex === -1) {
    buffsDataChar1.value.push(buffInfo);
  } else {
    buffsDataChar1.value[buffIndex] = buffInfo;
  }
  updatedStats();
}

function handleUpdatedPartyBuff2(buffInfo: PartyBuffEmit) {
  const buffIndex = buffsDataChar2.value.findIndex((buff) => buff.key === buffInfo.key);
  if (buffIndex === -1) {
    buffsDataChar2.value.push(buffInfo);
  } else {
    buffsDataChar2.value[buffIndex] = buffInfo;
  }
  updatedStats();
}

function handleUpdatedPartyBuffEcho(buffInfo: PartyBuffEmit) {
  const buffIndex = buffsDataEcho.value.findIndex((buff) => buff.key === buffInfo.key);
  if (buffIndex === -1) {
    buffsDataEcho.value.push(buffInfo);
  } else {
    buffsDataEcho.value[buffIndex] = buffInfo;
  }
  updatedStats();
}

function clearLocalBuffData(keys: Set<string>) {
  buffsDataChar1.value = buffsDataChar1.value.filter((buff) => !keys.has(buff.key));
  buffsDataChar2.value = buffsDataChar2.value.filter((buff) => !keys.has(buff.key));
  buffsDataEcho.value = buffsDataEcho.value.filter((buff) => !keys.has(buff.key));
  updatedStats();
}

const { confirm } = useConfirm();

async function clearAllPartyBuffs() {
  const confirmed = await confirm(t("teamBuffs.classic.clearConfirm", { name: characterDisplayName(props.character) }), {
    title: t("teamBuffs.classic.clearTitle"),
    confirmLabel: t("teamBuffs.classic.clearAll"),
    variant: "warning",
  });
  if (!confirmed) {
    return;
  }
  characterStore.clearAllTeamBuffs(props.character);
  buffsDataChar1.value = [];
  buffsDataChar2.value = [];
  buffsDataEcho.value = [];
  updatedStats();
}

function clearWeaponPartyBuffs() {
  characterStore.removeTeamBuffKeys(props.character, weaponBuffKeys);
  clearLocalBuffData(new Set(weaponBuffKeys));
}

function clearEchoPartyBuffs() {
  characterStore.removeTeamBuffKeys(props.character, echoBuffKeys);
  clearLocalBuffData(new Set(echoBuffKeys));
}

function clearCharacter1() {
  selectedCharacter1.value = null;
}

function clearCharacter2() {
  selectedCharacter2.value = null;
}

onMounted(() => {
  charactersList.value = getCharactersAvailable();
  updatedStats();
});

onBeforeUnmount(() => {
  emit("updated-team-buffs", {});
});
</script>

<style scoped lang="scss">
.skilldescription {
  display: inline-block;
}
.party-buffs__collapse-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-right: 2.5rem;
}
.teammate_selects {
  display: flex;
  gap: 0.5rem;

  @media (max-width: 1460px) {
    flex-direction: column;
  }
  @media (max-width: 768px) {
    flex-direction: column;
  }
  @media (max-width: 500px) {
    flex-direction: column;
  }
}
.teammate__select {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  label {
    display: none;
  }
}
.party-member__selection.character__selection {
  display: grid;
  grid-template-columns: 4rem 1fr;
  align-items: center;
  grid-gap: 2rem;
  width: 100%;
  max-width: 28rem;
}
.character__selection__form {
  min-width: 0;
}
@media (max-width: 480px) {
  .character__selection__form {
    --app-rich-select-min-width: 8rem;
  }
}
.character__selection__avatar {
  position: relative;
  width: 4rem;
  height: 4rem;
  background-repeat: no-repeat;
  display: block;
  background-size: contain;
  border-radius: 100%;
  border-width: 1px;
  border-style: solid;
  border-color: white;
  overflow: hidden;
}

.character__selection__avatar-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 100%;
  background: rgba(0, 0, 0, 0);
  opacity: 0;
  transition:
    opacity 0.15s ease,
    background-color 0.15s ease;
}

.character__selection__avatar-icon {
  width: 1.5rem;
  height: 1.5rem;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.character__selection__avatar:hover .character__selection__avatar-overlay {
  opacity: 1;
  background: rgba(0, 0, 0, 0.65);
}

.character__selection__avatar:hover .character__selection__avatar-icon {
  opacity: 1;
}

html[data-theme-style="light"] {
  .character__selection__avatar {
    border-color: oklch(var(--bc));
  }
}
</style>
