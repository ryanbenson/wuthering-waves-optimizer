<template>
  <AppModal
    ref="modalElementRef"
    :title="t('weapon.browse')"
    box-class="max-w-5xl"
    close-test-attr="data-test-weapon-browser-close"
    data-test-weapon-browser>
    <AppFilterPanel
      panel-key="calculator-weapons"
      class="mb-6"
      :active-count="activeFilterCount"
      :clear-disabled="!activeFilterCount"
      data-test-weapon-browser-filters
      @clear="resetFilters">
      <div class="weapons__filters__rarity flex flex-wrap gap-2">
        <button
          class="rounded mr-1 inline-flex justify-center size-8 items-center"
          @click="toggleRarityFilter(5)"
          :class="{
            'btn-active': isRarityFilterActive(5),
          }"
          data-test-weapon-browser-filter-rarity="5">
          5✦
        </button>
        <button
          class="rounded mr-1 inline-flex justify-center size-8 items-center"
          @click="toggleRarityFilter(4)"
          :class="{
            'btn-active': isRarityFilterActive(4),
          }"
          data-test-weapon-browser-filter-rarity="4">
          4✦
        </button>
        <button
          class="rounded mr-1 inline-flex justify-center size-8 items-center"
          @click="toggleRarityFilter(3)"
          :class="{
            'btn-active': isRarityFilterActive(3),
          }"
          data-test-weapon-browser-filter-rarity="3">
          3✦
        </button>
        <button
          class="rounded mr-1 inline-flex justify-center size-8 items-center"
          @click="toggleRarityFilter(2)"
          :class="{
            'btn-active': isRarityFilterActive(2),
          }"
          data-test-weapon-browser-filter-rarity="2">
          2✦
        </button>
        <button
          class="rounded mr-1 inline-flex justify-center size-8 items-center"
          @click="toggleRarityFilter(1)"
          :class="{
            'btn-active': isRarityFilterActive(1),
          }"
          data-test-weapon-browser-filter-rarity="1">
          1✦
        </button>
      </div>
    </AppFilterPanel>

    <div class="weapons__list">
      <template v-if="!weaponsListed.length">
        <div class="weapons__list--empty py-12 text-center w-full" data-test-weapon-browser-empty>
          {{ t("weapon.noneFound") }}
        </div>
      </template>
      <template v-else>
        <div
          class="weapons__list__items grid grid-cols-1 md:grid-cols-4 gap-4" data-test-weapon-browser-list>
          <CalculatorWeaponCard
            v-for="weapon in weaponsListed"
            :key="weapon.key"
            :name="weaponDisplayName(weapon.key, weapon.name)"
            :name-key="weapon.key"
            :rarity="weapon.rarity ?? 1"
            :is-active="false"
            :is-signature="weapon.key === props.signatureWeapon"
            @click="chooseWeapon(weapon)"
            class="cursor-pointer"
            :data-test-weapon-browser-list="weapon.key"
          >
            <button
              @click="chooseWeapon(weapon)"
              class="btn btn-sm btn-primary"
              :data-test-weapon-browser-list-cta="weapon.key">
              {{ t("weapon.use") }}
            </button>
          </CalculatorWeaponCard>
        </div>
      </template>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { weaponDisplayName } from "../i18n/displayNames";
import { computed, ref } from "vue";
import CalculatorWeaponCard from "./CalculatorWeaponCard.vue";
import AppFilterPanel from "./AppFilterPanel.vue";
import AppModal from "./AppModal.vue";
import { sortWeaponsWithSignatureFirst } from "../weapons/weaponSort";
import { useWeaponBrowserFilters } from "../composables/useWeaponBrowserFilters";

const { t } = useUiText();

type WeaponRow = { key: string; name: string; rarity?: number; [k: string]: unknown };

const props = defineProps<{
  character: string;
  weaponsList: {
    five?: WeaponRow[];
    four?: WeaponRow[];
    three?: WeaponRow[];
    two?: WeaponRow[];
    one?: WeaponRow[];
  };
  signatureWeapon?: string;
}>();

const emit = defineEmits<{
  "weapon-browser:chosen-weapon": [key: string];
}>();

const modalElementRef = ref<InstanceType<typeof AppModal> | null>(null);
// Remembered per character (see useWeaponBrowserFilters); this classic
// browser only has the rarity filter.
const { rarityFilter: filterRarity, resetWeaponBrowserFilters } = useWeaponBrowserFilters(
  () => props.character,
);

const weaponsListFormatted = computed(() => {
  const weapons: WeaponRow[] = [];
  const fiveStar = props.weaponsList?.five ?? [];
  const fourStar = props.weaponsList?.four ?? [];
  const threeStar = props.weaponsList?.three ?? [];
  const twoStar = props.weaponsList?.two ?? [];
  const oneStar = props.weaponsList?.one ?? [];
  fiveStar.forEach((weapon) => {
    weapons.push({ ...weapon, rarity: 5 });
  });
  fourStar.forEach((weapon) => {
    weapons.push({ ...weapon, rarity: 4 });
  });
  threeStar.forEach((weapon) => {
    weapons.push({ ...weapon, rarity: 3 });
  });
  twoStar.forEach((weapon) => {
    weapons.push({ ...weapon, rarity: 2 });
  });
  oneStar.forEach((weapon) => {
    weapons.push({ ...weapon, rarity: 1 });
  });
  return weapons;
});

const activeFilterCount = computed(() =>
  filterRarity.value !== null && filterRarity.value !== undefined ? 1 : 0,
);

const weaponsListed = computed(() => {
  let weapons = JSON.parse(JSON.stringify(weaponsListFormatted.value)) as WeaponRow[];
  if (filterRarity.value !== null && filterRarity.value !== undefined) {
    weapons = weapons.filter((weapon) => weapon.rarity === filterRarity.value);
  }
  return sortWeaponsWithSignatureFirst(weapons, props.signatureWeapon);
});

async function triggerOpenModal() {
  await modalElementRef.value?.triggerOpenModal();
}

function triggerCloseModal() {
  modalElementRef.value?.triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });

function handleClose() {
  triggerCloseModal();
}

function toggleRarityFilter(rarity: number) {
  filterRarity.value = filterRarity.value === rarity ? null : rarity;
}

function isRarityFilterActive(rarity: number) {
  return filterRarity.value === rarity;
}

function resetFilters() {
  resetWeaponBrowserFilters();
}

function chooseWeapon(weapon: WeaponRow) {
  emit("weapon-browser:chosen-weapon", weapon.key);
  handleClose();
  triggerCloseModal();
}
</script>

<style lang="scss" scoped>
html[data-theme-style="light"] {
  .weapons__filter__weapon img {
    filter: invert(1);
  }
}
</style>
