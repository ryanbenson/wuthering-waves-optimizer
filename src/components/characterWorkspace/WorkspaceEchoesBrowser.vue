<template>
  <AppModal
    ref="modalRef"
    :title="slotLabel"
    close-test-attr="data-test-workspace-echoes-browser-close">
    <template #toolbar>
      <AppFilterPanel
        panel-key="workspace-echoes"
        :active-count="activeFilterCount"
        :clear-disabled="!activeFilterCount"
        @clear="resetFilters">
        <template #bar>
          <input
            v-model="search"
            type="search"
            :placeholder="t('echoes.searchPlaceholder')"
            class="input input-bordered input-sm flex-1 min-w-40"
            :aria-label="t('echoes.search')"
            data-test-workspace-echoes-browser-search />
          <select
            v-model="sortBy"
            class="select select-bordered select-sm"
            :aria-label="t('echoes.browser.sort')"
            data-test-workspace-echoes-browser-sort>
            <option value="default">{{ t("echoes.browser.sortInventory") }}</option>
            <option v-if="character" value="impact">{{ t("echoes.browser.sortImpact") }}</option>
          </select>
        </template>

        <div class="flex flex-wrap items-center gap-2">
          <AppRichSelect
            v-model="costFilter"
            :options="costFilterOptions"
            allow-empty
            :empty-label="t('echoes.cost')"
            :aria-label="t('echoes.browser.costFilter')"
            class="w-fit min-w-[150px]" />
          <AppRichSelect
            v-model="mainStatFilter"
            :options="mainStatFilterOptions"
            allow-empty
            :empty-label="t('echoes.mainStat')"
            :aria-label="t('echoes.browser.mainStatFilter')"
            class="w-fit min-w-[150px]" />
          <AppRichSelect
            v-model="equippedFilter"
            :options="equippedFilterOptions"
            allow-empty
            :empty-label="t('echoes.browser.showAll')"
            :aria-label="t('echoes.browser.equippedFilter')"
            class="w-fit" />
          <AppRichSelect
            v-model:selected-values="substatFilter"
            :options="substatFilterOptions"
            multiple
            searchable
            allow-empty
            :empty-label="t('echoes.substat')"
            :aria-label="t('echoes.browser.substatFilter')"
            class="w-fit min-w-[160px]" />
          <button
            type="button"
            class="btn btn-sm btn-ghost rounded inline-flex items-center gap-1.5 px-2"
            :class="{ 'btn-active': favoriteFilter }"
            v-tooltip="t('echoes.browser.favoritesTip')"
            :aria-label="t('echoes.browser.favorites')"
            data-test-filter-favorites
            @click="favoriteFilter = !favoriteFilter">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              class="size-4"
              aria-hidden="true">
              <path
                v-if="favoriteFilter"
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="currentColor" />
              <path
                v-else
                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <div class="flex flex-wrap gap-6 w-full">
          <EchoCvRvRangeFilters
            v-model:cv-min="cvMin"
            v-model:cv-max="cvMax"
            v-model:rv-min="rvMin"
            v-model:rv-max="rvMax" />
          <EchoRatingRangeFilters
            v-model:rating-min="ratingMin"
            v-model:rating-max="ratingMax" />
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="text-xs font-medium opacity-60 mr-1">{{ t("echoes.set") }}</span>
          <div
            class="echo-filters__sets flex flex-wrap"
            :class="{ 'echo-filters__sets--active': echoSet !== null }">
            <button
              v-for="setKey in echoSetsList"
              :key="setKey"
              type="button"
              @click="toggleEchoSetFilter(setKey)"
              class="rounded mr-1 p-[.3rem]"
              :class="[setKey, { 'btn-active': isEchoSetFilterActive(setKey) }]">
              <img :src="getEchoSetImage(setKey)" class="size-7" :class="setKey" />
            </button>
          </div>
        </div>
      </AppFilterPanel>

      <div class="flex items-center justify-between gap-2 mt-2">
        <span class="text-xs opacity-60" data-test-workspace-echoes-browser-count>
          {{ t("echoes.count", { n: echoesList.length }, echoesList.length) }}
        </span>
        <span
          v-if="impactsLoading"
          class="text-xs opacity-60"
          data-test-workspace-echoes-browser-impact-loading>
          {{ t("echoes.browser.estimating") }}
        </span>
      </div>
    </template>

    <div v-if="!echoesList.length" class="py-12 text-center w-full opacity-60">
      {{ t("echoes.noEchoes") }}
    </div>
    <template v-else>
      <div class="flex justify-center py-2">
        <PaginationControls v-model="page" :total-pages="totalPages" />
      </div>
      <div
        class="grid gap-4"
        :class="
          isCompact
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 md:grid-cols-2'
        "
        data-test-workspace-echoes-browser-list>
        <CalculatorEchoCard
          v-for="item in paginatedEchoesList"
          :key="item.echoId"
          :rank="item.rank"
          :type="item.type"
          :echo-id="item.echoId"
          :echo-set="item.echoSet"
          :stat="item.stat"
          :echo="item.echo"
          :echo-sub-stats-type-1="item.echoSubStatsType1"
          :echo-sub-stats-value-1="item.echoSubStatsValue1"
          :echo-sub-stats-type-2="item.echoSubStatsType2"
          :echo-sub-stats-value-2="item.echoSubStatsValue2"
          :echo-sub-stats-type-3="item.echoSubStatsType3"
          :echo-sub-stats-value-3="item.echoSubStatsValue3"
          :echo-sub-stats-type-4="item.echoSubStatsType4"
          :echo-sub-stats-value-4="item.echoSubStatsValue4"
          :echo-sub-stats-type-5="item.echoSubStatsType5"
          :echo-sub-stats-value-5="item.echoSubStatsValue5"
          :character-id="props.character"
          :compact="isCompact">
          <div class="flex gap-2 justify-between items-center flex-wrap">
            <div class="avatar-group -space-x-6 rtl:space-x-reverse">
              <div class="avatar" v-for="char in getCharsEquipped(item)" :key="char">
                <div class="w-12 bg-accent-content">
                  <img :src="getCharImg(char)" />
                </div>
              </div>
            </div>
            <div class="flex gap-2 items-center">
              <span
                v-if="item.echoId === equippedEchoIdInSlot"
                class="badge badge-primary badge-sm">
                {{ t("common.equipped") }}
              </span>
              <span
                v-else-if="impactByEchoId[item.echoId]"
                class="badge badge-sm"
                :class="impactBadgeClasses(impactByEchoId[item.echoId])"
                :data-test-workspace-echoes-browser-impact="item.echoId">
                {{ formatImpact(impactByEchoId[item.echoId]) }}
              </span>
              <button
                type="button"
                class="btn btn-primary btn-sm"
                :data-test-workspace-echoes-browser-use="item.echoId"
                @click="assignEcho(item.echoId)">
                {{ t("echoes.useEcho") }}
              </button>
            </div>
          </div>
        </CalculatorEchoCard>
      </div>
      <div class="flex justify-center py-2">
        <PaginationControls v-model="page" :total-pages="totalPages" />
      </div>
    </template>
  </AppModal>
</template>

<script setup lang="ts">
import { characterDisplayName } from "../../i18n/displayNames";
import { echoStatText } from "../../i18n/ui/labels";
import { useUiText } from "../../i18n/ui";
import { formatNumber } from "../../i18n/formatNumber";
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import {
  ECHO_CV_MAX,
  ECHO_RV_MAX,
  getEchoCritValue,
  getEchoRollValue,
  getEchoSetIconByType,
  getEchoSubStatEntries,
  echoSetLabelMap,
  statsTable,
  subStats,
} from "../../echoes/stats";
import { getEchoRatingGrade } from "../../echoes/rating";
import {
  estimateEchoSwapImpactBatch,
  type EchoImpactDelta,
  type EchoSwapCandidate,
} from "../../echoes/echoImpact";
import { resolveTeamEnemyConfig } from "../../calculator/buildCharacterContext";
import { useInventoryStore } from "../../stores/inventory";
import { useCharacterStore } from "../../stores/character";
import { useSettingsStore } from "../../stores/settings";
import CalculatorEchoCard from "../CalculatorEchoCard.vue";
import EchoCvRvRangeFilters from "../EchoCvRvRangeFilters.vue";
import EchoRatingRangeFilters from "../EchoRatingRangeFilters.vue";
import PaginationControls from "../PaginationControls.vue";
import AppRichSelect, { type AppRichSelectOption } from "../AppRichSelect.vue";
import AppFilterPanel from "../AppFilterPanel.vue";
import AppModal from "../AppModal.vue";
import { buildSimpleSelectOptions } from "../../utils/richSelectOptions";
import { echoMatchesNameSearch } from "../../utils/echoNameSearch";
import { useToast } from "../../composables/useToast";
import { useUiDensity } from "../../composables/useUiDensity";
import { useEchoSlotAssignment } from "../../composables/useEchoSlotAssignment";
import {
  ECHO_RATING_PERCENT_MAX,
  ECHO_RATING_PERCENT_MIN,
  useEchoBrowserFilters,
} from "../../composables/useEchoBrowserFilters";
import { deltaToneBadgeClass, signedImpact } from "../../utils/signedDelta";

const { t } = useUiText();

const { showToast } = useToast();
const { isCompact } = useUiDensity();
const props = defineProps<{
  /** The build a chosen echo goes into, or null to only pick one (see `pick`). */
  character: string | null;
  /** Limits the list, e.g. to echoes a Transducer works on. */
  eligible?: (echo: any) => boolean;
}>();
const emit = defineEmits<{
  "chosen-echo-inventory": [];
  /** Without a character: the chosen echo. Nothing is equipped or changed. */
  pick: [echoId: string];
}>();

const inventoryStore = useInventoryStore();
const characterStore = useCharacterStore();
const settingsStore = useSettingsStore();
const { assignEchoToCharacterSlot } = useEchoSlotAssignment();
const { echoes, echoIdsEquippedByAnyChars } = storeToRefs(inventoryStore);
const { characters } = storeToRefs(characterStore);
const { getEchoEquippedChars } = inventoryStore;

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
const echoIndex = ref<number | null>(null);
// Search and page are local; the filters and sort are remembered per
// character (see useEchoBrowserFilters), so switching resonators swaps them.
const search = ref("");
const {
  costFilter,
  echoSet,
  equippedFilter,
  mainStatFilter,
  favoriteFilter,
  substatFilter,
  cvMin,
  cvMax,
  rvMin,
  rvMax,
  ratingMin,
  ratingMax,
  sortBy,
  resetEchoBrowserFilters,
} = useEchoBrowserFilters(() => props.character);
const RATING_PERCENT_MIN = ECHO_RATING_PERCENT_MIN;
const RATING_PERCENT_MAX = ECHO_RATING_PERCENT_MAX;
const page = ref(1);
const perPage = 20;

const impactByEchoId = ref<Record<string, EchoImpactDelta | null>>({});
const impactsLoading = ref(false);
/** Guards against a slow batch landing after its filters have moved on. */
let impactRequestToken = 0;

const slotLabel = computed(() =>
  echoIndex.value == null ? t("echoes.browser.title") : t("echoes.browser.titleSlot", { n: echoIndex.value + 1 }),
);

const equippedEchoIdInSlot = computed(() => {
  if (echoIndex.value == null || !props.character) return null;
  return characters.value?.[props.character]?.echoes?.[echoIndex.value]?.echoId ?? null;
});

const activeFilterCount = computed(() => {
  let count = 0;
  if (echoSet.value) count += 1;
  if (search.value.trim()) count += 1;
  if (costFilter.value) count += 1;
  if (mainStatFilter.value) count += 1;
  if (equippedFilter.value) count += 1;
  if (favoriteFilter.value) count += 1;
  if (substatFilter.value.length > 0) count += 1;
  if (cvMin.value > 0 || cvMax.value < ECHO_CV_MAX) count += 1;
  if (rvMin.value > 0 || rvMax.value < ECHO_RV_MAX) count += 1;
  if (ratingMin.value > RATING_PERCENT_MIN || ratingMax.value < RATING_PERCENT_MAX) count += 1;
  return count;
});

watch(
  [mainStatFilter, echoSet, search, favoriteFilter, equippedFilter, costFilter,
   substatFilter, cvMin, cvMax, rvMin, rvMax, ratingMin, ratingMax],
  () => {
    page.value = 1;
  },
);

const echoSetsList = computed(() => Object.keys(echoSetLabelMap));

const echoesFiltered = computed(() => {
  let allEchoes = echoes.value ?? [];
  if (props.eligible) allEchoes = allEchoes.filter(props.eligible);
  if (allEchoes.length <= 0) return allEchoes;
  if (echoSet.value) {
    allEchoes = allEchoes.filter((item: any) => item.echoSet === echoSet.value);
  }
  if (search.value.trim()) {
    allEchoes = allEchoes.filter((item: any) =>
      echoMatchesNameSearch(item.echo, search.value),
    );
  }
  if (costFilter.value) {
    allEchoes = allEchoes.filter((item: any) => item.type === costFilter.value);
  }
  if (mainStatFilter.value) {
    allEchoes = allEchoes.filter((item: any) => item.stat === mainStatFilter.value);
  }
  if (equippedFilter.value) {
    if (equippedFilter.value === "self" && props.character) {
      const equippedEchoIds = inventoryStore.echoIdsEquippedByChar(props.character);
      allEchoes = allEchoes.filter((item: any) => !equippedEchoIds.includes(item.echoId));
    }
    if (equippedFilter.value === "any") {
      const equippedEchoIds = echoIdsEquippedByAnyChars.value;
      allEchoes = allEchoes.filter((item: any) => !equippedEchoIds.includes(item.echoId));
    }
  }
  if (favoriteFilter.value) {
    allEchoes = allEchoes.filter((item: any) => item.favorite);
  }
  if (substatFilter.value.length > 0) {
    allEchoes = allEchoes.filter((item: any) =>
      getEchoSubStatEntries(item).some(([type]) =>
        substatFilter.value.includes(type),
      ),
    );
  }

  const cvFilterActive = cvMin.value > 0 || cvMax.value < ECHO_CV_MAX;
  const rvFilterActive = rvMin.value > 0 || rvMax.value < ECHO_RV_MAX;
  const ratingFilterActive =
    ratingMin.value > RATING_PERCENT_MIN || ratingMax.value < RATING_PERCENT_MAX;
  if (cvFilterActive || rvFilterActive || ratingFilterActive) {
    allEchoes = allEchoes.filter((item: any) => {
      if (cvFilterActive) {
        const cv = getEchoCritValue(item);
        if (cv < cvMin.value || cv > cvMax.value) return false;
      }
      if (rvFilterActive) {
        const rv = getEchoRollValue(item);
        if (rv < rvMin.value || rv > rvMax.value) return false;
      }
      if (ratingFilterActive) {
        const { percent } = getEchoRatingGrade(item, settingsStore.echoRatingWeights);
        if (percent < ratingMin.value || percent > ratingMax.value) return false;
      }
      return true;
    });
  }

  return allEchoes;
});

const echoesList = computed(() => {
  if (sortBy.value !== "impact") return echoesFiltered.value;
  // Echoes with no computed impact yet (still loading, or the estimate
  // failed) sort last rather than being treated as a 0% swing.
  return [...echoesFiltered.value].sort((a: any, b: any) => {
    const impactA = impactByEchoId.value[a.echoId]?.pct ?? null;
    const impactB = impactByEchoId.value[b.echoId]?.pct ?? null;
    if (impactA == null && impactB == null) return 0;
    if (impactA == null) return 1;
    if (impactB == null) return -1;
    return impactB - impactA;
  });
});

const paginatedEchoesList = computed(() => {
  const start = (page.value - 1) * perPage;
  return echoesList.value.slice(start, start + perPage);
});
const totalPages = computed(() =>
  Math.max(1, Math.ceil(echoesList.value.length / perPage)),
);

/**
 * The exact rotation/attack + damage-type mode the Live Result Bar is
 * currently showing for this character (persisted per-character in
 * settingsStore.config.liveResultBarByCharacter — see Calculator.vue).
 * Passed through so the impact estimate measures the same number the user
 * is actually watching, instead of guessing "first saved rotation", which
 * can silently be a completely different (and much more/less
 * stat-sensitive) rotation — the root cause of a reported case where the
 * estimate overstated a real damage change by several times.
 */
const liveResultBarPreference = computed(() => {
  const saved = settingsStore.config?.liveResultBarByCharacter?.[props.character ?? ""];
  return {
    target: saved?.target ?? null,
    damageType: saved?.damageType ?? "Average",
  };
});

const enemyConfig = computed(() => resolveTeamEnemyConfig(characters.value[props.character ?? ""]));

/**
 * Each candidate costs a full headless context rebuild (~1-6ms), so this is
 * deliberately scoped: the visible page only (≤20) while browsing normally,
 * widening to the whole filtered list solely when the user asks to sort by
 * impact — which is the one case where a number is needed for every row, not
 * just the ones on screen. Already-computed echoes are never recomputed.
 */
async function loadImpactsFor(items: any[]) {
  if (echoIndex.value == null || !props.character) return;
  const slotIndex = echoIndex.value;
  const candidates: EchoSwapCandidate[] = items
    .filter(
      (item) =>
        item.echoId &&
        item.echoId !== equippedEchoIdInSlot.value &&
        !(item.echoId in impactByEchoId.value),
    )
    .map((item) => ({ echoId: item.echoId, slotIndex }));
  if (!candidates.length) return;

  const token = ++impactRequestToken;
  impactsLoading.value = true;
  try {
    const results = await estimateEchoSwapImpactBatch(
      props.character,
      characters.value,
      candidates,
      enemyConfig.value,
      echoes.value ?? [],
      liveResultBarPreference.value,
    );
    if (token !== impactRequestToken) return;
    const next = { ...impactByEchoId.value };
    for (const [echoId, delta] of results.entries()) {
      next[echoId] = delta;
    }
    impactByEchoId.value = next;
  } finally {
    if (token === impactRequestToken) {
      impactsLoading.value = false;
    }
  }
}

// Browsing normally: keep the visible page's badges filled in. Always runs,
// even while sorted by impact — that sort's own widen-to-full-list call
// below already covers the current page too, and loadImpactsFor is a no-op
// for anything already cached, so this never duplicates real work; skipping
// it here (as an earlier version did) left the visible page's badges
// missing whenever the *filtered set* changed without sortBy itself
// changing — e.g. switching the echo-set filter while already sorted by
// impact never re-triggered the sortBy watcher below, since sortBy's own
// value hadn't moved.
watch(paginatedEchoesList, (items) => {
  void loadImpactsFor(items);
});

// Sorting by impact needs a number for every row, not just the visible
// page, to sort correctly. Re-widen to the full filtered list both when the
// user switches into impact sort *and* whenever the filtered set itself
// changes while already sorted by impact — a filter change surfaces echoes
// nothing has computed a delta for yet, and without this, watching sortBy
// alone left them permanently uncomputed (and mis-sorted) until the user
// left and re-entered impact sort mode.
watch([sortBy, echoesFiltered], ([mode]) => {
  if (mode !== "impact") return;
  void loadImpactsFor(echoesFiltered.value);
});

// A different slot means every cached delta was measured against the wrong
// baseline — drop them rather than showing numbers for the previous slot.
// (Cache-clearing on *open* itself lives in triggerOpenModal below, since
// this watcher alone only fires when echoIndex's value actually changes —
// re-opening the modal on the *same* slot after some other change to the
// build elsewhere left every cached delta silently stale, still measured
// against whatever baseline was current the last time this slot's modal
// was opened.)
watch(echoIndex, () => {
  impactByEchoId.value = {};
  impactRequestToken += 1;
});

function formatImpact(delta: EchoImpactDelta | null | undefined): string {
  if (!delta) return "";
  return signedImpact(delta.delta, delta.pct, { format: formatNumber }).text;
}

function impactBadgeClasses(delta: EchoImpactDelta | null | undefined) {
  if (!delta) return "badge-ghost";
  return deltaToneBadgeClass(signedImpact(delta.delta, delta.pct).tone);
}

const allMainStats = computed(() => {
  const allOptions = [
    ...Object.keys((statsTable as any)["4"]),
    ...Object.keys((statsTable as any)["3"]),
    ...Object.keys((statsTable as any)["1"]),
  ];
  return [...new Set(allOptions)];
});

const costFilterOptions = computed(() => buildSimpleSelectOptions([4, 3, 1], (cost) => t("echoes.costOption", { n: cost })));
const mainStatFilterOptions = computed((): AppRichSelectOption[] =>
  buildSimpleSelectOptions(allMainStats.value, (stat) => echoStatText(String(stat))),
);
const equippedFilterOptions = computed((): AppRichSelectOption[] => [
  ...(props.character
    ? [{ value: "self", label: t("echoes.browser.hideEquippedBy", { name: characterDisplayName(props.character) }) }]
    : []),
  { value: "any", label: t("echoes.browser.hideEquippedAny") },
]);
const substatFilterOptions = computed(() => buildSimpleSelectOptions(subStats, (stat) => echoStatText(String(stat))));

function resetFilters() {
  search.value = "";
  resetEchoBrowserFilters();
}

function getEchoSetImage(set: string) {
  return getEchoSetIconByType(set);
}
function toggleEchoSetFilter(set: string) {
  echoSet.value = echoSet.value === set ? null : set;
}
function isEchoSetFilterActive(set: string) {
  return echoSet.value === set;
}
function getCharsEquipped(item: any) {
  return getEchoEquippedChars(item.echoId);
}
function getCharImg(character: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${character}.png`;
}

async function triggerOpenModal(index: number | null = null) {
  // Always start from a clean slate: the character's build (this slot's own
  // echo, another slot's set bonus, a buff toggle — anything) can have
  // changed since this modal was last open, even for the exact same slot
  // index, so any impact number computed during a previous session is
  // measured against a baseline that's no longer current.
  impactByEchoId.value = {};
  impactRequestToken += 1;
  echoIndex.value = index;
  await modalRef.value?.triggerOpenModal();
  void loadImpactsFor(paginatedEchoesList.value);
}

function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

async function assignEcho(echoId: string) {
  if (!props.character) {
    triggerCloseModal();
    emit("pick", echoId);
    return;
  }
  const result = await assignEchoToCharacterSlot(
    props.character,
    echoIndex.value as number,
    echoId,
  );
  if (!result.ok) {
    if (result.reason === "already-equipped") {
      showToast(t("echoes.browser.alreadyUsed"), "warning");
    } else {
      console.error("Could not find echo", echoId);
    }
    return;
  }
  triggerCloseModal();
  emit("chosen-echo-inventory");
}

defineExpose({ triggerOpenModal, triggerCloseModal });
</script>
