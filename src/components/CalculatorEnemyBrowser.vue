<template>
  <AppModal
    ref="modalElementRef"
    :title="t('enemy.browser.title')"
    box-class="max-w-5xl"
    @close="resetFilters">
    <p
      v-if="!characterElement"
      class="text-sm opacity-80 mb-4"
      data-test-enemy-browser-no-element>
      {{ t("enemy.browser.noElement") }}
    </p>
    <AppFilterPanel
      panel-key="calculator-enemies"
      class="mb-6"
      :active-count="activeFilterCount"
      :clear-disabled="!activeFilterCount"
      @clear="resetFilters">
      <template #bar>
        <input
          v-model="filterName"
          type="search"
          :placeholder="t('enemy.browser.searchPlaceholder')"
          class="input input-bordered input-sm w-full max-w-xs"
          data-test-enemy-browser-search />
      </template>
      <div class="flex flex-wrap gap-1 items-center">
        <span class="text-sm opacity-70 mr-1">{{ t("enemy.browser.type") }}</span>
        <button
          v-for="t in ENEMY_BROWSER_UI_TYPES"
          :key="t"
          type="button"
          class="btn btn-sm rounded"
          :class="{ 'btn-active': filterType === t }"
          @click="toggleTypeFilter(t)">
          {{ echoClassText(t) }}
        </button>
      </div>
    </AppFilterPanel>

    <div class="enemies__list">
      <template v-if="!enemiesFilteredSorted.length">
        <div class="enemies__list--empty py-12 text-center w-full">
          {{ t("enemy.browser.empty") }}
        </div>
      </template>
      <template v-else>
        <div
          class="enemies__list__items grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="enemy in enemiesFilteredSorted"
            :key="enemy.key"
            class="card card-bordered bg-base-200 shadow-sm overflow-hidden flex flex-row">
            <figure class="w-24 shrink-0 bg-base-300 m-0 self-stretch">
              <img
                :src="enemy.imageUrl"
                :alt="enemyDisplayName(enemy.key, enemy.name)"
                class="h-full w-full object-cover min-h-[5.5rem]"
                loading="lazy" />
            </figure>
            <div class="card-body p-3 gap-2 flex-1 min-w-0">
              <h3 class="card-title text-base leading-tight line-clamp-2">
                {{ enemyDisplayName(enemy.key, enemy.name) }}
              </h3>
              <p class="text-xs opacity-70">{{ echoClassText(enemy.browserType) }} · {{ t("enemy.defenseLevel.level", { n: getDefenseLevel(enemy.baseDef) }) }}</p>
              <EnemyVulnerabilityNote :vulnerability="enemy.vulnerability" />
              <button
                type="button"
                class="btn btn-sm btn-primary self-start"
                :data-test-enemy-browser-choose="enemy.key"
                @click="chooseEnemy(enemy)">
                {{ t("enemy.browser.choose") }}
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import EnemyVulnerabilityNote from "./EnemyVulnerabilityNote.vue";
import { getDefenseLevel } from "../enemies/defenseLevel";
import { echoClassText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { enemyDisplayName, enemyMatches } from "../i18n/displayNames";
import { computed, ref } from "vue";
import {
  ENEMY_BROWSER_UI_TYPES,
  allEnemiesList,
  type EnemyBrowserUiType,
  type ListedEnemy,
} from "../enemies/index";
import AppFilterPanel from "./AppFilterPanel.vue";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

interface Props {
  characterElement?: string;
}

withDefaults(defineProps<Props>(), {
  characterElement: "",
});

const emit = defineEmits<{
  "enemy-browser:chosen-enemy": [key: string];
}>();

const filterName = ref("");
const filterType = ref<EnemyBrowserUiType | null>(null);

const TYPE_SORT = {
  Calamity: 0,
  Overlord: 1,
  Elite: 2,
  Common: 3,
} as const;

const activeFilterCount = computed(() => {
  let count = 0;
  if (filterName.value.trim()) count += 1;
  if (filterType.value) count += 1;
  return count;
});

const enemiesFilteredSorted = computed((): ListedEnemy[] => {
  const q = filterName.value.trim().toLowerCase();
  let list = allEnemiesList.slice();
  if (q) {
    // The shown name or the English one (#783).
    list = list.filter((e) => enemyMatches(e, q));
  }
  if (filterType.value) {
    list = list.filter((e) => e.browserType === filterType.value);
  }
  list.sort((a, b) => {
    const ta = TYPE_SORT[a.browserType] ?? 99;
    const tb = TYPE_SORT[b.browserType] ?? 99;
    if (ta !== tb) return ta - tb;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
  return list;
});

const modalElementRef = ref<InstanceType<typeof AppModal> | null>(null);

async function triggerOpenModal() {
  await modalElementRef.value?.triggerOpenModal();
}

function triggerCloseModal() {
  modalElementRef.value?.triggerCloseModal();
}

function resetFilters() {
  filterName.value = "";
  filterType.value = null;
}

function handleClose() {
  resetFilters();
  triggerCloseModal();
}

function toggleTypeFilter(t: EnemyBrowserUiType) {
  filterType.value = filterType.value === t ? null : t;
}

function chooseEnemy(enemy: ListedEnemy) {
  emit("enemy-browser:chosen-enemy", enemy.key);
  handleClose();
  triggerCloseModal();
}

defineExpose({
  triggerOpenModal,
  triggerCloseModal,
});
</script>
