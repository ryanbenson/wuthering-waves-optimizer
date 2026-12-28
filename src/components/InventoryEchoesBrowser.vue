<template>
  <InventoryEchoEditPanel
    v-if="isLiveResultBarEnabled"
    ref="inventoryEchoEditRef"
    :is-creating="isCreatingEcho" />
  <TransducerDialog
    v-if="isLiveResultBarEnabled"
    ref="transducerDialogRef"
    :target="{ context: 'inventory', echoId: transducerEchoId }" />
  <EchoOddsDialog
    v-if="isLiveResultBarEnabled"
    ref="oddsDialogRef"
    :target="{ context: 'inventory', echoId: oddsEchoId }" />
  <InventoryEchoEdit
    v-else
    ref="inventoryEchoEditRef"
    :is-creating="isCreatingEcho" />
  <CalculatorEchoImporter
    ref="echoesImporter"
    inventory-only></CalculatorEchoImporter>
  <EchoScannerModal ref="echoScanner"></EchoScannerModal>
  <div class="py-4">
    <div
      class="echoes__header flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg bg-base-200 p-1 pl-3">
      <h3 class="text-sm font-semibold">{{ t("inventory.title") }}</h3>
      <div class="flex flex-wrap items-center gap-2">
        <button class="btn btn-sm btn-primary" @click="createEcho">
          {{ t("inventory.addEcho") }}
        </button>
        <button
          class="btn btn-sm btn-secondary"
          data-test-inventory-scan-echoes
          @click="handleOpenEchoScanner">
          {{ t("inventory.scan") }}
        </button>
        <button class="btn btn-sm" @click="handleOpenEchoesImporter">
          {{ t("inventory.import") }}
        </button>
        <AppOverflowMenu
          :aria-label="t('inventory.moreActions')"
          data-test="inventory-overflow-menu">
          <li>
            <button
              type="button"
              class="text-error"
              :disabled="trashEchoCount === 0"
              v-tooltip="t('inventory.deleteTrashTip')"
              data-test-delete-trash-echoes
              @click="deleteAllTrash">
              {{ t("inventory.deleteTrash", { n: trashEchoCount }) }}
            </button>
          </li>
        </AppOverflowMenu>
      </div>
    </div>

    <!-- Nothing to search or filter yet: the empty state below takes this space. -->
    <AppFilterPanel
      v-if="!isInventoryEmpty"
      panel-key="inventory-echoes"
      class="mb-6"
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
          data-test-inventory-echoes-search />
      </template>
      <!-- Diagnostics: these filter the list too, so they live here instead
           of competing with Add/Import for header space. -->
      <div class="echoes__filters__row flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium opacity-60 mr-1">{{ t("inventory.diagnostics") }}</span>
        <button
          type="button"
          class="btn btn-sm btn-neutral"
          :class="{ 'btn-active btn-warning': duplicatesFilter }"
          v-tooltip="t('inventory.duplicatesTip')"
          data-test-find-duplicates
          @click="toggleDuplicatesFilter">
          {{ t("inventory.duplicates") }}
          <span
            v-if="duplicateEchoCount > 0"
            class="badge badge-sm"
            :class="duplicatesFilter ? 'badge-neutral' : 'badge-warning'">
            {{ duplicateEchoCount }}
          </span>
        </button>
        <button
          type="button"
          class="btn btn-sm btn-neutral"
          :class="{ 'btn-active btn-warning': incompleteFilter }"
          v-tooltip="t('inventory.incompleteTip')"
          data-test-find-incomplete
          @click="toggleIncompleteFilter">
          {{ t("inventory.incomplete") }}
          <span
            v-if="incompleteEchoCount > 0"
            class="badge badge-sm"
            :class="incompleteFilter ? 'badge-neutral' : 'badge-warning'">
            {{ incompleteEchoCount }}
          </span>
        </button>
        <button
          type="button"
          class="btn btn-sm btn-neutral"
          :class="{ 'btn-active btn-primary': unfinishedFilter }"
          v-tooltip="t('inventory.unfinishedTip')"
          data-test-find-unfinished
          @click="unfinishedFilter = !unfinishedFilter">
          {{ t("inventory.unfinished") }}
          <span
            v-if="unfinishedEchoCount > 0"
            class="badge badge-sm"
            :class="unfinishedFilter ? 'badge-neutral' : 'badge-primary'">
            {{ unfinishedEchoCount }}
          </span>
        </button>
      </div>

      <!-- Basics: what the echo is -->
      <div class="echoes__filters__row flex flex-wrap items-center gap-2">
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
          v-model:selected-values="substatFilter"
          :options="substatFilterOptions"
          multiple
          searchable
          allow-empty
          :empty-label="t('echoes.substat')"
          :aria-label="t('echoes.browser.substatFilter')"
          class="w-fit min-w-[160px]" />
      </div>

      <!-- Status flags -->
      <div class="echoes__filters__row flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium opacity-60 mr-1">{{ t("inventory.status") }}</span>
        <div class="join">
          <button
            type="button"
            class="btn btn-sm btn-ghost join-item"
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
          <button
            type="button"
            class="btn btn-sm btn-ghost join-item"
            :class="{ 'btn-active text-accent': lockedFilter }"
            v-tooltip="t('inventory.lockedTip')"
            :aria-label="t('inventory.locked')"
            data-test-filter-locked
            @click="lockedFilter = !lockedFilter">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 448 512"
              class="size-4"
              aria-hidden="true">
              <path
                d="M144 144c0-44.2 35.8-80 80-80c31.5 0 58.7 18.1 72 44.5c7.6 15.1 26.2 21.2 41.3 13.6s21.2-26.2 13.6-41.3C337.9 31.1 281.5 0 224 0C144.5 0 80 64.5 80 144l0 48L64 192c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-192c0-35.3-28.7-64-64-64l-16 0-16 0 0-48zm0 96l0 48 160 0 0-48c0-44.2-35.8-80-80-80s-80 35.8-80 80z"
                fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost join-item"
            :class="{ 'btn-active text-error': trashFilter }"
            v-tooltip="t('inventory.trashTip')"
            :aria-label="t('inventory.trash')"
            data-test-filter-trash
            @click="trashFilter = !trashFilter">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 448 512"
              class="size-4"
              aria-hidden="true">
              <path
                d="M135.2 17.7C140.6 6.8 151.7 0 163.8 0L284.2 0c12.1 0 23.2 6.8 28.6 17.7L320 32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 7.2-14.3zM32 128l0 320c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-320-64 0 0 48c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-48-96 0 0 48c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-48-64 0z"
                fill="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost join-item"
            :class="{ 'btn-active text-info': tempFilter }"
            v-tooltip="t('inventory.tempTip')"
            :aria-label="t('inventory.temp')"
            data-test-filter-temp
            @click="tempFilter = !tempFilter">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              class="size-4"
              aria-hidden="true">
              <circle
                cx="10"
                cy="10"
                r="8.5"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5" />
              <line
                x1="10"
                y1="10"
                x2="10"
                y2="5"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round" />
              <line
                x1="10"
                y1="10"
                x2="13.5"
                y2="12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round" />
            </svg>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-ghost join-item"
            :class="{ 'btn-active text-warning': ignoreFromOptimizerFilter }"
            v-tooltip="t('inventory.ignoredTip')"
            :aria-label="t('inventory.ignored')"
            data-test-filter-ignore-optimizer
            @click="ignoreFromOptimizerFilter = !ignoreFromOptimizerFilter">
            <EchoOptimizerVisibilityIcon :hidden="ignoreFromOptimizerFilter" />
          </button>
        </div>
      </div>

      <!-- Quality: CV / RV -->
      <div class="echoes__filters__row flex flex-wrap gap-6 w-full">
        <EchoCvRvRangeFilters
          v-model:cv-min="cvMin"
          v-model:cv-max="cvMax"
          v-model:rv-min="rvMin"
          v-model:rv-max="rvMax" />
      </div>

      <!-- Sets last -->
      <div class="echoes__filters__row flex flex-wrap items-center gap-2">
        <span class="text-xs font-medium opacity-60 mr-1">{{ t("echoes.set") }}</span>
        <div
          class="echoes__filters__sets echo-filters__sets flex flex-wrap"
          :class="{ 'echo-filters__sets--active': echoSet !== null }">
          <button
            v-for="setKey in echoSetsList"
            :key="setKey"
            type="button"
            @click="toggleEchoSetFilter(setKey)"
            class="rounded mr-1 p-[.3rem]"
            :class="[setKey, { 'btn-active': isEchoSetFilterActive(setKey) }]">
            <img
              :src="getEchoSetImage(setKey)"
              class="size-7"
              :class="setKey" />
          </button>
        </div>
      </div>
    </AppFilterPanel>
    <AppBulkActionBar
      :visible="hasSelection"
      :count="selectedEchoIds.length">
      <template #selection>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          @click="selectPage"
          data-test-bulk-select-page>
          {{ t("inventory.bulk.selectPage") }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          @click="selectAllFiltered"
          data-test-bulk-select-all>
          {{ t("inventory.bulk.selectAll", { n: echoesList.length }) }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost"
          @click="clearSelection"
          data-test-bulk-clear>
          {{ t("inventory.bulk.clear") }}
        </button>
      </template>
      <div class="join">
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.favoriteTip')"
          :aria-label="t('inventory.bulk.favorite')"
          data-test-bulk-favorite
          @click="bulkFavorite(true)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            class="size-4"
            aria-hidden="true">
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.unfavoriteTip')"
          :aria-label="t('inventory.bulk.unfavorite')"
          data-test-bulk-unfavorite
          @click="bulkFavorite(false)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            class="size-4"
            aria-hidden="true">
            <path
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round" />
          </svg>
        </button>
      </div>
      <div class="join">
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.lockTip')"
          :aria-label="t('inventory.bulk.lock')"
          data-test-bulk-lock
          @click="bulkLock(true)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            class="size-4"
            aria-hidden="true">
            <path
              d="M144 144c0-44.2 35.8-80 80-80c31.5 0 58.7 18.1 72 44.5c7.6 15.1 26.2 21.2 41.3 13.6s21.2-26.2 13.6-41.3C337.9 31.1 281.5 0 224 0C144.5 0 80 64.5 80 144l0 48L64 192c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-192c0-35.3-28.7-64-64-64l-16 0-16 0 0-48zm0 96l0 48 160 0 0-48c0-44.2-35.8-80-80-80s-80 35.8-80 80z"
              fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.unlockTip')"
          :aria-label="t('inventory.bulk.unlock')"
          data-test-bulk-unlock
          @click="bulkLock(false)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            class="size-4"
            aria-hidden="true">
            <path
              d="M384 192c35.3 0 64 28.7 64 64l0 192c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 256c0-35.3 28.7-64 64-64l16 0 0-48C80 64.5 144.5 0 224 0s144 64.5 144 144l0 48 16 0zM224 80c-35.3 0-64 28.7-64 64l0 48 128 0 0-48c0-35.3-28.7-64-64-64z"
              fill="currentColor" />
          </svg>
        </button>
      </div>
      <div class="join">
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.trashTip')"
          data-test-bulk-trash
          @click="bulkTrash(true)">
          {{ t("inventory.bulk.trash") }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.untrashTip')"
          data-test-bulk-untrash
          @click="bulkTrash(false)">
          {{ t("inventory.bulk.untrash") }}
        </button>
      </div>
      <div class="join">
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.tempTip')"
          data-test-bulk-temp
          @click="bulkTemp(true)">
          {{ t("inventory.bulk.temp") }}
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.untempTip')"
          data-test-bulk-untemp
          @click="bulkTemp(false)">
          {{ t("inventory.bulk.untemp") }}
        </button>
      </div>
      <div class="join">
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.ignoreTip')"
          :aria-label="t('inventory.bulk.ignore')"
          data-test-bulk-ignore-optimizer
          @click="bulkIgnoreOptimizer(true)">
          <EchoOptimizerVisibilityIcon :hidden="true" />
        </button>
        <button
          type="button"
          class="btn btn-sm btn-ghost join-item"
          v-tooltip="t('inventory.bulk.includeTip')"
          :aria-label="t('inventory.bulk.include')"
          data-test-bulk-include-optimizer
          @click="bulkIgnoreOptimizer(false)">
          <EchoOptimizerVisibilityIcon :hidden="false" />
        </button>
      </div>
      <div class="divider divider-horizontal mx-0 hidden sm:flex"></div>
      <button
        type="button"
        class="btn btn-sm btn-error"
        @click="bulkDelete"
        data-test-bulk-delete>
        {{ t("inventory.delete") }}
      </button>
    </AppBulkActionBar>
    <div
      v-if="unfinishedFilter"
      class="card card-bordered bg-base-100 mb-6"
      data-test-unfinished-goal>
      <div class="card-body p-4 gap-3">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-xs font-semibold uppercase tracking-wide opacity-60">
            {{ t("inventory.unfinished") }}
          </h2>
          <RouterLink to="/info/tuning-odds" class="link text-xs">{{ t("inventory.howOdds") }}</RouterLink>
        </div>
        <p class="text-sm">
          <template v-for="(part, i) in freshGoalParts" :key="i">
            <span v-if="part.slot === 'chance'" class="font-semibold tabular-nums" data-test-unfinished-fresh-chance>{{
              chanceText(freshChance)
            }}</span>
            <strong v-else-if="part.slot === 'keep'">{{ t("inventory.tag.keep") }}</strong>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
        <TuningGoalEditor
          class="max-w-md"
          :model-value="tuningGoal"
          @update:model-value="setTuningGoal" />
      </div>
    </div>
    <div class="echoes__list">
      <section
        v-if="isInventoryEmpty"
        class="bg-base-200 border border-base-content/10 rounded-2xl p-5 sm:p-8 flex flex-col gap-5"
        data-test-inventory-empty-state>
        <div class="flex flex-col gap-1">
          <h2 class="text-xl font-bold">{{ t("inventory.empty.title") }}</h2>
          <p>{{ t("inventory.empty.intro") }}</p>
        </div>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            :to="{ path: '/scanners', hash: '#wavescan' }"
            class="inventory-empty__way flex flex-col gap-1.5 p-4 bg-base-100 text-base-content/80 border border-base-content/10 rounded-xl hover:border-primary/60 transition-colors"
            data-test-inventory-empty-way="wavescan">
            <span class="flex items-center justify-between gap-2 font-bold text-base-content">Wavescan <GuideChevron /></span>
            <span class="text-sm">{{ t("inventory.empty.wavescanBody") }}</span>
            <span class="badge badge-sm badge-ghost mt-auto">{{ t("inventory.empty.wavescanWhere") }}</span>
          </RouterLink>
          <button
            v-for="way in emptyInventoryWays"
            :key="way.id"
            type="button"
            class="inventory-empty__way flex flex-col gap-1.5 p-4 bg-base-100 text-base-content/80 text-left border border-base-content/10 rounded-xl hover:border-primary/60 transition-colors"
            :data-test-inventory-empty-way="way.id"
            @click="way.open">
            <span class="flex items-center justify-between gap-2 font-bold text-base-content">{{ way.title }} <GuideChevron /></span>
            <span class="text-sm">{{ way.body }}</span>
            <span class="badge badge-sm badge-ghost mt-auto">{{ way.where }}</span>
          </button>
        </div>
        <p>
          <template v-for="(part, i) in preferTypingParts" :key="i">
            <button v-if="part.slot === 'add'" type="button" class="link link-primary" @click="createEcho">{{
              t("inventory.empty.addByHand")
            }}</button>
            <RouterLink v-else-if="part.slot === 'scanners'" to="/scanners" class="link link-primary">{{
              t("inventory.empty.whichScanner")
            }}</RouterLink>
            <template v-else>{{ part.text }}</template>
          </template>
        </p>
      </section>
      <template v-else-if="!echoesList.length">
        <div class="echoes__list--empty py-12 text-center w-full">
          {{ t("echoes.noEchoes") }}
          <template v-if="duplicatesFilter">
            <div class="mt-2 text-sm opacity-70">
              {{ t("inventory.noDuplicates") }}
            </div>
          </template>
          <template v-if="incompleteFilter">
            <div class="mt-2 text-sm opacity-70">
              {{ t("inventory.noIncomplete") }}
            </div>
          </template>
          <template v-if="unfinishedFilter">
            <div class="mt-2 text-sm opacity-70">
              {{ t("inventory.noUnfinished") }}
            </div>
          </template>
        </div>
      </template>
      <template v-else>
        <div class="echoes__list__pagination flex justify-center py-4 items-center">
          <PaginationControls v-model="page" :total-pages="totalPages" />
        </div>
        <div
          class="echoes__list__items grid gap-4"
          :class="
            isCompact
              ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
              : 'grid-cols-1 md:grid-cols-2'
          ">
          <template v-for="echoRow in paginatedEchoesList" :key="echoRow.echoId">
            <div
              v-if="unfinishedFilter && echoRow.echoId === baselineDividerEchoId"
              class="divider col-span-full my-0 text-xs uppercase tracking-wide opacity-70"
              data-test-unfinished-divider>
              {{ t("inventory.freshDivider", { chance: chanceText(freshChance) }) }}
            </div>
            <div
              class="echo__item-wrap relative"
              :class="{ 'echo__item--selected': isSelected(echoRow.echoId) }">
              <label
                class="echo__item__select absolute top-0 left-0 z-10 flex items-center justify-center rounded-md p-1 cursor-pointer"
                :aria-label="t('inventory.selectEcho', { id: echoRow.echoId })">
                <input
                  type="checkbox"
                  class="checkbox checkbox-sm"
                  :checked="isSelected(echoRow.echoId)"
                  :data-test-echo-select="echoRow.echoId"
                  @change="toggleSelect(echoRow.echoId)" />
              </label>
              <!-- The tag opens the echo's odds (the Odds dialog). -->
              <button
                v-if="unfinishedFilter && unfinishedOdds.get(echoRow.echoId)"
                type="button"
                class="absolute top-1 right-1 z-10 flex items-center gap-1 rounded-md bg-base-100/90 px-1.5 py-0.5 shadow hover:bg-base-200"
                v-tooltip="t('inventory.tuneOddsTip')"
                :data-test-unfinished-tag="unfinishedOdds.get(echoRow.echoId)!.tag"
                @click="openOdds(echoRow.echoId)">
                <span class="text-sm font-semibold tabular-nums">{{
                  chanceText(unfinishedOdds.get(echoRow.echoId)!.chance)
                }}</span>
                <span
                  class="badge badge-sm"
                  :class="UNFINISHED_TAG_CLASSES[unfinishedOdds.get(echoRow.echoId)!.tag]">
                  {{ t(`inventory.tag.${unfinishedOdds.get(echoRow.echoId)!.tag}`) }}
                </span>
              </button>
              <InventoryEchoTile
                v-if="isLiveResultBarEnabled && !isCompact"
                v-bind="echoCardBinder(echoRow)"
                :locked="Boolean(echoRow.locked)"
                show-odds
                show-reroll
                @edit="handleEditEcho(echoRow.echoId)"
                @odds="openOdds(echoRow.echoId)"
                @reroll="openTransducer(echoRow.echoId)"
                @duplicate="duplicateEcho(echoRow.echoId)"
                @delete="removeEcho(echoRow.echoId)">
                <div v-if="getCharsEquipped(echoRow).length" class="avatar-group -space-x-6 rtl:space-x-reverse mt-1">
                  <div class="avatar" v-for="char in getCharsEquipped(echoRow)" :key="char">
                    <div class="w-8 bg-accent-content">
                      <img :src="getCharImg(char)" />
                    </div>
                  </div>
                </div>
              </InventoryEchoTile>
              <CalculatorEchoCard
                v-else
                class="echo__item"
                v-bind="echoCardBinder(echoRow)"
                :hide-inventory="true"
                :hide-rating="true"
                :compact="isCompact">
                <template v-if="isLiveResultBarEnabled" #status>
                  <EchoLockTrashActions :echo-id="echoRow.echoId" layout="row" size="xs" />
                </template>
                <!-- Flag-on footer: status toggles (equipped-by, lock/trash-mark/
                     optimizer-ignore) and one-shot actions (Edit/Duplicate/Delete)
                     as two distinct clusters instead of one crowded button row —
                     see docs/adr/0014 decision #14. -->
                <div v-if="isLiveResultBarEnabled" class="echoes__item__foot flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-1" data-test-echo-action-cluster>
                    <button
                      type="button"
                      class="btn btn-sm btn-square btn-primary"
                      v-tooltip="t('inventory.edit')"
                      :aria-label="t('inventory.edit')"
                      @click="handleEditEcho(echoRow.echoId)">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="size-4" aria-hidden="true">
                        <path
                          d="M441 58.9L453.1 71c9.4 9.4 9.4 24.6 0 33.9L424 134.1 377.9 88 407 58.9c9.4-9.4 24.6-9.4 33.9 0zM209.8 256.2L344 121.9 390.1 168 255.8 302.2c-2.9 2.9-6.5 5-10.4 6.1l-58.5 16.7 16.7-58.5c1.1-3.9 3.2-7.5 6.1-10.4zM373.1 25L175.8 222.2c-8.7 8.7-15 19.4-18.3 31.1l-28.6 100c-2.4 8.4-.1 17.4 6.1 23.6s15.2 8.5 23.6 6.1l100-28.6c11.8-3.4 22.5-9.7 31.1-18.3L487 138.9c31.2-31.2 31.2-81.9 0-113.1L473.1 12.1C441.9-19.1 391.2-19.1 360 12.1L373.1 25zM64 32C28.7 32 0 60.7 0 96L0 448c0 35.3 28.7 64 64 64l352 0c35.3 0 64-28.7 64-64l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L64 480c-17.7 0-32-14.3-32-32L32 96c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L64 32z"
                          fill="currentColor" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      class="btn btn-sm btn-square"
                      v-tooltip="t('inventory.duplicate')"
                      :aria-label="t('inventory.duplicate')"
                      @click="duplicateEcho(echoRow.echoId)">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="size-4" aria-hidden="true">
                        <path
                          d="M208 0L332.1 0c12.7 0 24.9 5.1 33.9 14.1l67.9 67.9c9 9 14.1 21.2 14.1 33.9L448 336c0 26.5-21.5 48-48 48l-192 0c-26.5 0-48-21.5-48-48l0-288c0-26.5 21.5-48 48-48zM48 128l80 0 0 64-64 0 0 256 192 0 0-32 64 0 0 48c0 26.5-21.5 48-48 48L48 512c-26.5 0-48-21.5-48-48L0 176c0-26.5 21.5-48 48-48z"
                          fill="currentColor" />
                      </svg>
                    </button>
                    <button
                      v-if="echoRow.echo && isEchoUnfinished(echoRow)"
                      type="button"
                      class="btn btn-sm btn-square"
                      v-tooltip="t('echoes.odds')"
                      :aria-label="t('echoes.odds')"
                      :data-test-echo-action-odds="echoRow.echoId"
                      @click="openOdds(echoRow.echoId)">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M4 17l6-6 4 4 6-8" />
                        <path d="M14 7h6v6" />
                      </svg>
                    </button>
                    <button
                      v-if="echoRow.echo && canUseTransducer(echoRow)"
                      type="button"
                      class="btn btn-sm btn-square"
                      v-tooltip="t('echoes.transducer.openTip')"
                      :aria-label="t('echoes.transducer.openTip')"
                      :data-test-echo-action-transducer="echoRow.echoId"
                      @click="openTransducer(echoRow.echoId)">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M20 11a8 8 0 0 0-14.5-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.5 4l1.5-2M20 20v-5h-5" />
                      </svg>
                    </button>
                    <span
                      v-tooltip="
                        echoRow.locked
                          ? t('inventory.lockedNoDelete') : t('inventory.deleteTip')
                      ">
                      <button
                        type="button"
                        class="btn btn-sm btn-square btn-error"
                        :aria-label="t('inventory.delete')"
                        :disabled="echoRow.locked"
                        @click="removeEcho(echoRow.echoId)">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="size-4" aria-hidden="true">
                          <path
                            d="M135.2 17.7C140.6 6.8 151.7 0 163.8 0L284.2 0c12.1 0 23.2 6.8 28.6 17.7L320 32l96 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 7.2-14.3zM32 128l0 320c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-320-64 0 0 48c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-48-96 0 0 48c0 17.7-14.3 32-32 32s-32-14.3-32-32l0-48-64 0z"
                            fill="currentColor" />
                        </svg>
                      </button>
                    </span>
                  </div>
                  <div
                    v-if="getCharsEquipped(echoRow).length"
                    class="avatar-group -space-x-6 rtl:space-x-reverse ml-auto"
                    data-test-echo-status-cluster>
                    <div class="avatar" v-for="char in getCharsEquipped(echoRow)" :key="char">
                      <div class="w-8 bg-accent-content">
                        <img :src="getCharImg(char)" />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Flag-off footer — unchanged from before decision #14. -->
                <div v-else class="echoes__item__foot flex gap-2 justify-between items-center">
                  <div class="echoes__items__foot__equipped">
                    <div class="avatar-group -space-x-6 rtl:space-x-reverse">
                      <div class="avatar" v-for="char in getCharsEquipped(echoRow)">
                        <div class="w-12 bg-accent-content">
                          <img :src="getCharImg(char)" />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="echoes__item__foot__actions flex gap-2 items-center flex-wrap justify-end">
                    <EchoLockTrashActions :echo-id="echoRow.echoId" />
                    <button
                      @click="handleEditEcho(echoRow.echoId)"
                      class="btn btn-primary btn-sm min-w-16">
                      {{ t("inventory.edit") }}
                    </button>
                    <button
                      @click="duplicateEcho(echoRow.echoId)"
                      class="btn btn-primary btn-sm min-w-16">
                      {{ t("inventory.duplicate") }}
                    </button>
                    <span
                      v-tooltip="
                        echoRow.locked
                          ? t('inventory.lockedNoDelete') : t('inventory.deleteTip')
                      ">
                      <button
                        @click="removeEcho(echoRow.echoId)"
                        class="btn btn-error btn-sm min-w-16"
                        :disabled="echoRow.locked">
                        {{ t("inventory.delete") }}
                      </button>
                    </span>
                  </div>
                </div>
              </CalculatorEchoCard>
            </div>
          </template>
        </div>
        <div class="echoes__list__pagination flex justify-center py-4">
          <PaginationControls v-model="page" :total-pages="totalPages" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { echoStatText } from "../i18n/ui/labels";
import { messageParts } from "../i18n/ui/messageParts";
import { chanceText } from "../i18n/ui/echoOdds";
import { useUiText } from "../i18n/ui";
import { echoDisplayName } from "../i18n/displayNames";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import GuideChevron from "./guides/GuideChevron.vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { mainEchoesData } from "../echoes/index.ts";

type InventoryEchoRow = {
  echoId: string;
  locked?: boolean;
  trash?: boolean;
  temp?: boolean;
  ignoreFromOptimizer?: boolean;
  favorite?: boolean;
  rank?: number;
  type?: string | number | null;
  echoSet?: string | null;
  stat?: string | null;
  echo?: string | null;
  echoSubStatsType1?: string | null;
  echoSubStatsValue1?: unknown;
  echoSubStatsType2?: string | null;
  echoSubStatsValue2?: unknown;
  echoSubStatsType3?: string | null;
  echoSubStatsValue3?: unknown;
  echoSubStatsType4?: string | null;
  echoSubStatsValue4?: unknown;
  echoSubStatsType5?: string | null;
  echoSubStatsValue5?: unknown;
};
import {
  ECHO_CV_MAX,
  ECHO_RV_MAX,
  echoSetLabelMap,
  getEchoCritValue,
  getEchoRollValue,
  getEchoSetIconByType,
  getEchoSubStatEntries,
  statsTable,
  subStats,
} from "../echoes/stats";
import { useInventoryStore } from "../stores/inventory";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import CalculatorEchoCard from "./CalculatorEchoCard.vue";
import InventoryEchoTile from "./InventoryEchoTile.vue";
import EchoCvRvRangeFilters from "./EchoCvRvRangeFilters.vue";
import EchoLockTrashActions from "./EchoLockTrashActions.vue";
import EchoOptimizerVisibilityIcon from "./icons/EchoOptimizerVisibilityIcon.vue";
import InventoryEchoEdit from "./InventoryEchoEdit.vue";
import InventoryEchoEditPanel from "./InventoryEchoEditPanel.vue";
import EchoOddsDialog from "./EchoOddsDialog.vue";
import TransducerDialog from "./TransducerDialog.vue";
import CalculatorEchoImporter from "./CalculatorEchoImporter.vue";
import EchoScannerModal from "./EchoScannerModal.vue";
import PaginationControls from "./PaginationControls.vue";
import AppRichSelect, {
  type AppRichSelectOption,
} from "./AppRichSelect.vue";
import AppOverflowMenu from "./AppOverflowMenu.vue";
import AppFilterPanel from "./AppFilterPanel.vue";
import AppBulkActionBar from "./AppBulkActionBar.vue";
import { buildSimpleSelectOptions } from "../utils/richSelectOptions";
import { echoMatchesNameSearch } from "../utils/echoNameSearch";
import { copyEcho } from "../echoes/echoCopy";
import { canUseTransducer } from "../echoes/transducer";
import { randomString } from "../utils/strings";
import { getEchoIdentityKey } from "../utils/echoIdentity";
import { useConfirm } from "../composables/useConfirm";
import { useEchoInventory } from "../composables/useEchoInventory";
import { useToast } from "../composables/useToast";
import { useUiDensity } from "../composables/useUiDensity";
import { useTuningGoal } from "../composables/useTuningGoal";
import {
  isEchoUnfinished,
  useUnfinishedEchoRanking,
} from "../composables/useUnfinishedEchoRanking";
import type { UnfinishedEchoTag } from "../echoes/tuningOdds";
import TuningGoalEditor from "./TuningGoalEditor.vue";

const { t } = useUiText();

const { confirm } = useConfirm();
const { showToast } = useToast();
const { isCompact } = useUiDensity();
const {
  trashEchoes,
  trashEchoCount,
  getEchoFlags,
  removeEchoFully,
  removeEchoesFully,
  removeAllTrashEchoes,
  bulkSetLocked,
  bulkSetTrash,
  bulkSetTemp,
  bulkSetIgnoreFromOptimizer,
  bulkSetFavorite,
} = useEchoInventory();

const isCreatingEcho = ref(false);
const inventoryEchoEditRef = ref<
  | InstanceType<typeof InventoryEchoEdit>
  | InstanceType<typeof InventoryEchoEditPanel>
  | null
>(null);
const isInventoryEmpty = computed(() => isLiveResultBarEnabled.value && !echoes.value.length);

// What an empty inventory offers (v3). Both scanner modes start from the same dialog.
const emptyInventoryWays = computed(() => [
  { id: "screen-share", title: t("inventory.empty.screenTitle"), body: t("inventory.empty.screenBody"), where: t("inventory.empty.screenWhere"), open: () => handleOpenEchoScanner() },
  { id: "video", title: t("inventory.empty.videoTitle"), body: t("inventory.empty.videoBody"), where: t("inventory.empty.videoWhere"), open: () => handleOpenEchoScanner() },
  { id: "build-card", title: t("inventory.empty.cardTitle"), body: t("inventory.empty.cardBody"), where: t("inventory.empty.cardWhere"), open: () => handleOpenEchoesImporter() },
]);

const freshGoalParts = computed(() => messageParts((values) => t("inventory.freshGoal", values), ["chance", "keep"]));
const preferTypingParts = computed(() => messageParts((values) => t("inventory.empty.preferTyping", values), ["add", "scanners"]));

const isLiveResultBarEnabled = computed(
  () => isV3UiEnabled(settingsStore),
);
const echoesImporter = ref<InstanceType<typeof CalculatorEchoImporter> | null>(
  null,
);
const echoScanner = ref<InstanceType<typeof EchoScannerModal> | null>(null);

const echoSet = ref<string | null>(null);
const search = ref("");
const costFilter = ref<number | null>(null);
const mainStatFilter = ref<string | null>(null);
const lockedFilter = ref(false);
const trashFilter = ref(false);
const tempFilter = ref(false);
const ignoreFromOptimizerFilter = ref(false);
const favoriteFilter = ref(false);
const duplicatesFilter = ref(false);
const incompleteFilter = ref(false);
const unfinishedFilter = ref(false);
const substatFilter = ref<string[]>([]);
const cvMin = ref(0);
const cvMax = ref(ECHO_CV_MAX);
const rvMin = ref(0);
const rvMax = ref(ECHO_RV_MAX);
const selectedEchoIds = ref<string[]>([]);
const hasSelection = computed(() => selectedEchoIds.value.length > 0);
const activeFilterCount = computed(() => {
  let count = 0;
  if (echoSet.value) count += 1;
  if (search.value.trim()) count += 1;
  if (costFilter.value) count += 1;
  if (mainStatFilter.value) count += 1;
  if (lockedFilter.value) count += 1;
  if (trashFilter.value) count += 1;
  if (tempFilter.value) count += 1;
  if (ignoreFromOptimizerFilter.value) count += 1;
  if (favoriteFilter.value) count += 1;
  if (duplicatesFilter.value) count += 1;
  if (incompleteFilter.value) count += 1;
  if (unfinishedFilter.value) count += 1;
  if (substatFilter.value.length > 0) count += 1;
  if (cvMin.value > 0 || cvMax.value < ECHO_CV_MAX) count += 1;
  if (rvMin.value > 0 || rvMax.value < ECHO_RV_MAX) count += 1;
  return count;
});
const page = ref(1);
const perPage = 20;

const inventoryStore = useInventoryStore();
const settingsStore = useSettingsStore();
const { echoes } = storeToRefs(inventoryStore);
const { getEchoEquippedChars, saveEcho, getEchoById } = inventoryStore;

const duplicateIdentityCounts = computed(() => {
  const counts = new Map<string, number>();
  for (const inventoryEcho of (echoes.value ?? []) as InventoryEchoRow[]) {
    if (!inventoryEcho.echo) {
      continue;
    }
    const key = getEchoIdentityKey(inventoryEcho);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
});

const duplicateEchoCount = computed(() => {
  let count = 0;
  for (const inventoryEcho of (echoes.value ?? []) as InventoryEchoRow[]) {
    if (!inventoryEcho.echo) {
      continue;
    }
    if ((duplicateIdentityCounts.value.get(getEchoIdentityKey(inventoryEcho)) ?? 0) > 1) {
      count += 1;
    }
  }
  return count;
});

function isEchoIncomplete(e: InventoryEchoRow) {
  if (!e.echo) return true;
  if (!e.echoSet) return true;
  if (!e.stat || e.stat === "none") return true;
  const subStatTypes = [
    e.echoSubStatsType1,
    e.echoSubStatsType2,
    e.echoSubStatsType3,
    e.echoSubStatsType4,
    e.echoSubStatsType5,
  ];
  const filledSubStatCount = subStatTypes.filter(
    (t) => t && t !== "none",
  ).length;
  return filledSubStatCount < 5;
}

const unfinishedEchoCount = computed(
  () => ((echoes.value ?? []) as InventoryEchoRow[]).filter((e) => isEchoUnfinished(e)).length,
);

const { goal: tuningGoal, setGoal: setTuningGoal } = useTuningGoal();
const {
  freshChance,
  oddsByEchoId: unfinishedOdds,
  rankUnfinished,
  getBaselineDividerEchoId,
} = useUnfinishedEchoRanking(
  computed(() => (unfinishedFilter.value ? ((echoes.value ?? []) as InventoryEchoRow[]) : [])),
  tuningGoal,
);
const UNFINISHED_TAG_CLASSES: Record<UnfinishedEchoTag, string> = {
  keep: "badge-info",
  baseline: "badge-ghost",
  fodder: "badge-warning",
};

const incompleteEchoCount = computed(() => {
  let count = 0;
  for (const inventoryEcho of (echoes.value ?? []) as InventoryEchoRow[]) {
    if (isEchoIncomplete(inventoryEcho)) {
      count += 1;
    }
  }
  return count;
});

watch(
  [
    mainStatFilter,
    echoSet,
    search,
    costFilter,
    lockedFilter,
    trashFilter,
    tempFilter,
    ignoreFromOptimizerFilter,
    favoriteFilter,
    duplicatesFilter,
    incompleteFilter,
    unfinishedFilter,
    substatFilter,
    cvMin,
    cvMax,
    rvMin,
    rvMax,
  ],
  () => {
    page.value = 1;
  },
);

const echoSetsList = computed(() => Object.keys(echoSetLabelMap));

const echoesList = computed(() => {
  let allEchoes = (echoes.value ?? []) as InventoryEchoRow[];
  if (allEchoes.length <= 0) {
    return allEchoes;
  }
  if (echoSet.value) {
    allEchoes = allEchoes.filter((e) => e.echoSet === echoSet.value);
  }
  if (search.value.trim()) {
    allEchoes = allEchoes.filter((e) =>
      echoMatchesNameSearch(e.echo, search.value),
    );
  }
  if (costFilter.value) {
    allEchoes = allEchoes.filter((e) => e.type === costFilter.value);
  }
  if (mainStatFilter.value) {
    allEchoes = allEchoes.filter((e) => e.stat === mainStatFilter.value);
  }
  if (lockedFilter.value) {
    allEchoes = allEchoes.filter((e) => e.locked);
  }
  if (trashFilter.value) {
    allEchoes = allEchoes.filter((e) => e.trash);
  }
  if (tempFilter.value) {
    allEchoes = allEchoes.filter((e) => e.temp);
  }
  if (ignoreFromOptimizerFilter.value) {
    allEchoes = allEchoes.filter((e) => e.ignoreFromOptimizer);
  }
  if (favoriteFilter.value) {
    allEchoes = allEchoes.filter((e) => e.favorite);
  }
  if (duplicatesFilter.value) {
    allEchoes = allEchoes.filter((e) => {
      if (!e.echo) {
        return false;
      }
      return (duplicateIdentityCounts.value.get(getEchoIdentityKey(e)) ?? 0) > 1;
    });
    allEchoes = allEchoes
      .slice()
      .sort((a, b) =>
        getEchoIdentityKey(a).localeCompare(getEchoIdentityKey(b)),
      );
  }
  if (incompleteFilter.value) {
    allEchoes = allEchoes.filter((e) => isEchoIncomplete(e));
  }
  if (unfinishedFilter.value) {
    allEchoes = rankUnfinished(allEchoes);
  }
  if (substatFilter.value.length > 0) {
    allEchoes = allEchoes.filter((e) =>
      getEchoSubStatEntries(e).some(([type]) =>
        substatFilter.value.includes(type),
      ),
    );
  }
  const cvFilterActive = cvMin.value > 0 || cvMax.value < ECHO_CV_MAX;
  const rvFilterActive = rvMin.value > 0 || rvMax.value < ECHO_RV_MAX;
  if (cvFilterActive || rvFilterActive) {
    allEchoes = allEchoes.filter((e) => {
      if (cvFilterActive) {
        const cv = getEchoCritValue(e);
        if (cv < cvMin.value || cv > cvMax.value) return false;
      }
      if (rvFilterActive) {
        const rv = getEchoRollValue(e);
        if (rv < rvMin.value || rv > rvMax.value) return false;
      }
      return true;
    });
  }
  return allEchoes;
});

// "Fresh echo" divider: sits before the first ranked echo that doesn't beat
// a fresh one, on whichever page that echo lands.
const baselineDividerEchoId = computed(() =>
  unfinishedFilter.value ? getBaselineDividerEchoId(echoesList.value) : null,
);

const paginatedEchoesList = computed(() => {
  const start = (page.value - 1) * perPage;
  const end = page.value * perPage;
  return echoesList.value.slice(start, end);
});

const totalPages = computed(() =>
  Math.ceil(echoesList.value.length / perPage),
);

const allMainStats = computed(() => {
  const fourSlotOptions = Object.keys(statsTable["4"]);
  const threeSlotOptions = Object.keys(statsTable["3"]);
  const oneSlotOptions = Object.keys(statsTable["1"]);
  const allOptions = [
    ...fourSlotOptions,
    ...threeSlotOptions,
    ...oneSlotOptions,
  ];
  return [...new Set(allOptions)];
});

const costFilterOptions = computed(() => buildSimpleSelectOptions([4, 3, 1], (cost) => t("echoes.costOption", { n: cost })));
const mainStatFilterOptions = computed((): AppRichSelectOption[] =>
  buildSimpleSelectOptions(allMainStats.value, (stat) =>
    echoStatText(String(stat)),
  ),
);
const substatFilterOptions = computed(() => buildSimpleSelectOptions(subStats, (stat) => echoStatText(String(stat))));

function getEchoSetImage(set: string) {
  return getEchoSetIconByType(set);
}

function toggleEchoSetFilter(set: string) {
  echoSet.value = echoSet.value === set ? null : set;
}

function isEchoSetFilterActive(set: string) {
  return echoSet.value === set;
}

function echoCardBinder(e: InventoryEchoRow) {
  const str = (v: unknown) => (v == null ? "" : String(v));
  const numish = (v: unknown): number | string =>
    v == null ? 0 : (v as number | string);
  return {
    rank: e.rank ?? 5,
    type: str(e.type),
    echoId: e.echoId,
    echoSet: str(e.echoSet),
    stat: str(e.stat),
    echo: str(e.echo),
    echoSubStatsType1: str(e.echoSubStatsType1),
    echoSubStatsValue1: numish(e.echoSubStatsValue1),
    echoSubStatsType2: str(e.echoSubStatsType2),
    echoSubStatsValue2: numish(e.echoSubStatsValue2),
    echoSubStatsType3: str(e.echoSubStatsType3),
    echoSubStatsValue3: numish(e.echoSubStatsValue3),
    echoSubStatsType4: str(e.echoSubStatsType4),
    echoSubStatsValue4: numish(e.echoSubStatsValue4),
    echoSubStatsType5: str(e.echoSubStatsType5),
    echoSubStatsValue5: numish(e.echoSubStatsValue5),
  };
}

function handleEditEcho(echoId: string, isCreating = false) {
  isCreatingEcho.value = isCreating;
  inventoryEchoEditRef.value?.setEchoId(echoId);
  inventoryEchoEditRef.value?.handleOpenModal();
}

// Tile "Odds" buttons (and the Finish-these-first tags) share one dialog.
// Unfinished echoes only: a finished echo's odds (beating its Substat
// Score) depend on a character's weights, which belong to a build — the
// calculator's Odds answers that. See docs/adr/0044-echo-tuning-odds.md.
const oddsEchoId = ref<string | null>(null);
const oddsDialogRef = ref<InstanceType<typeof EchoOddsDialog> | null>(null);
function openOdds(echoId: string) {
  oddsEchoId.value = echoId;
  oddsDialogRef.value?.open();
}

// Tile "Reroll" buttons share one Transducer simulator (ADR 0072).
const transducerEchoId = ref<string | null>(null);
const transducerDialogRef = ref<InstanceType<typeof TransducerDialog> | null>(null);
async function openTransducer(echoId: string) {
  transducerEchoId.value = echoId;
  // open() reads the echo's substats, so the dialog needs its new target first.
  await nextTick();
  transducerDialogRef.value?.open();
}

function toggleDuplicatesFilter() {
  duplicatesFilter.value = !duplicatesFilter.value;
}

function toggleIncompleteFilter() {
  incompleteFilter.value = !incompleteFilter.value;
}

function resetFilters() {
  echoSet.value = null;
  search.value = "";
  mainStatFilter.value = null;
  costFilter.value = null;
  lockedFilter.value = false;
  trashFilter.value = false;
  tempFilter.value = false;
  ignoreFromOptimizerFilter.value = false;
  favoriteFilter.value = false;
  duplicatesFilter.value = false;
  incompleteFilter.value = false;
  unfinishedFilter.value = false;
  substatFilter.value = [];
  cvMin.value = 0;
  cvMax.value = ECHO_CV_MAX;
  rvMin.value = 0;
  rvMax.value = ECHO_RV_MAX;
}

function isSelected(echoId: string) {
  return selectedEchoIds.value.includes(echoId);
}

function toggleSelect(echoId: string) {
  if (isSelected(echoId)) {
    selectedEchoIds.value = selectedEchoIds.value.filter((id) => id !== echoId);
  } else {
    selectedEchoIds.value = [...selectedEchoIds.value, echoId];
  }
}

function clearSelection() {
  selectedEchoIds.value = [];
}

function selectPage() {
  const pageIds = paginatedEchoesList.value.map((e) => e.echoId);
  selectedEchoIds.value = [
    ...new Set([...selectedEchoIds.value, ...pageIds]),
  ];
}

function selectAllFiltered() {
  selectedEchoIds.value = echoesList.value.map((e) => e.echoId);
}

function bulkFavorite(favorite: boolean) {
  bulkSetFavorite(selectedEchoIds.value, favorite);
  showToast(
    favorite
      ? t("inventory.toast.favorited", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length)
      : t("inventory.toast.unfavorited", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length),
    "success",
  );
}

function bulkLock(locked: boolean) {
  bulkSetLocked(selectedEchoIds.value, locked);
  showToast(
    locked
      ? t("inventory.toast.locked", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length)
      : t("inventory.toast.unlocked", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length),
    "success",
  );
}

function bulkTrash(trash: boolean) {
  bulkSetTrash(selectedEchoIds.value, trash);
  showToast(
    trash
      ? t("inventory.toast.trashed", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length)
      : t("inventory.toast.untrashed", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length),
    "success",
  );
}

function bulkTemp(temp: boolean) {
  bulkSetTemp(selectedEchoIds.value, temp);
  showToast(
    temp
      ? t("inventory.toast.temped", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length)
      : t("inventory.toast.untemped", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length),
    "success",
  );
}

function bulkIgnoreOptimizer(ignore: boolean) {
  bulkSetIgnoreFromOptimizer(selectedEchoIds.value, ignore);
  showToast(
    ignore
      ? t("inventory.toast.ignored", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length)
      : t("inventory.toast.included", { n: selectedEchoIds.value.length }, selectedEchoIds.value.length),
    "success",
  );
}

function describeEcho(e: { echo?: string | null; type?: unknown; rank?: number }) {
  const key = e.echo ? String(e.echo) : null;
  // In the chosen language (#783).
  const name = key ? echoDisplayName(key, mainEchoesData[key as keyof typeof mainEchoesData]?.name || key) : t("echoes.duplicates.unknownEcho");
  const cost = e.type != null && e.type !== "" ? t("echoes.costOption", { n: e.type }) : null;
  const rank = e.rank != null ? t("inventory.rank", { n: e.rank }) : null;
  const details = [cost, rank].filter(Boolean).join(", ");
  return details ? t("inventory.describe", { name, details }) : name;
}

async function bulkDelete() {
  const ids = [...selectedEchoIds.value];
  if (!ids.length) return;

  const lockedCount = ids.filter((id) => getEchoFlags(id).locked).length;
  const deletableIds = ids.filter((id) => !getEchoFlags(id).locked);
  const deletableCount = deletableIds.length;
  if (deletableCount <= 0) {
    showToast(t("inventory.allLocked"), "warning");
    return;
  }

  const lockedNote = lockedCount > 0 ? ` ${t("inventory.lockedSkipped", { n: lockedCount }, lockedCount)}` : "";
  const confirmed = await confirm(
    t("inventory.deleteConfirm", { n: deletableCount }, deletableCount) + lockedNote,
    {
      title: t("inventory.deleteSelectedTitle"),
      confirmLabel: t("inventory.delete"),
      variant: "error",
      items: deletableIds.map((id) => describeEcho(getEchoById(id) ?? {})),
    },
  );
  if (!confirmed) return;

  const { deleted, skippedLocked } = await removeEchoesFully(ids);
  clearSelection();
  if (deleted > 0) {
    showToast(
      skippedLocked
        ? t("inventory.toast.deletedSkipped", { n: deleted, locked: skippedLocked }, deleted)
        : t("inventory.toast.deleted", { n: deleted }, deleted),
      "success",
    );
  } else if (skippedLocked > 0) {
    showToast(t("inventory.toast.noneDeleted"), "warning");
  }
}

function getCharsEquipped(e: { echoId: string }) {
  return getEchoEquippedChars(e.echoId);
}

function getCharImg(character: string) {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${character}.png`;
}

async function removeEcho(echoId: string) {
  const { locked } = getEchoFlags(echoId);
  if (locked) {
    showToast(t("inventory.lockedToast"), "warning");
    return;
  }

  const confirmed = await confirm(t("inventory.deleteOneConfirm"), {
    title: t("inventory.deleteOneTitle"),
    confirmLabel: t("inventory.delete"),
    variant: "error",
  });
  if (!confirmed) return;

  await removeEchoFully(echoId);
  selectedEchoIds.value = selectedEchoIds.value.filter((id) => id !== echoId);
}

async function deleteAllTrash() {
  const count = trashEchoCount.value;
  if (count <= 0) return;

  const confirmed = await confirm(
    t("inventory.deleteTrashConfirm", { n: count }, count),
    {
      title: t("inventory.deleteTrashTitle"),
      confirmLabel: t("inventory.deleteAll"),
      variant: "error",
      items: trashEchoes.value.map((e: InventoryEchoRow) => describeEcho(e)),
    },
  );
  if (!confirmed) return;

  const deletedCount = await removeAllTrashEchoes();
  if (deletedCount > 0) {
    clearSelection();
    showToast(
      t("inventory.toast.deletedTrash", { n: deletedCount }, deletedCount),
      "success",
    );
  }
}

async function duplicateEcho(sourceEchoId: string) {
  const source = getEchoById(sourceEchoId);
  if (!source) return;

  await saveEcho(copyEcho(source, randomString()));
}

async function createEcho() {
  const echoId = randomString();
  const echoData = {
    echo: null,
    type: null,
    rank: 5,
    stat: null,
    echoId,
    echoSet: null,
    echoSubStatsType1: null,
    echoSubStatsValue1: null,
    echoSubStatsType2: null,
    echoSubStatsValue2: null,
    echoSubStatsType3: null,
    echoSubStatsValue3: null,
    echoSubStatsType4: null,
    echoSubStatsValue4: null,
    echoSubStatsType5: null,
    echoSubStatsValue5: null,
  };
  await saveEcho(echoData);
  handleEditEcho(echoId, true);
}

function handleOpenEchoesImporter() {
  echoesImporter.value?.triggerOpenModal();
}

function handleOpenEchoScanner() {
  echoScanner.value?.triggerOpenModal();
}

// The Scanners page links here with ?open=scan or ?open=import to open that
// tool straight away; the query is dropped so a reload doesn't reopen it.
const route = useRoute();
const router = useRouter();
onMounted(() => {
  const open = route?.query.open;
  if (open === "scan") handleOpenEchoScanner();
  else if (open === "import") handleOpenEchoesImporter();
  else return;
  void router?.replace({ query: { ...route.query, open: undefined } });
});
</script>

<style lang="scss" scoped>
// The global a:hover colour would tint the cards' text.
.inventory-empty__way:hover {
  color: inherit;
}

html[data-theme-style="light"] {
  .modal-backdrop {
    opacity: 0.5;
  }
}
.echo__item--selected {
  outline: 2px solid oklch(var(--p));
  outline-offset: 2px;
  border-radius: var(--rounded-box, 1rem);
}
.echo-filters__sets--active {
  button {
    opacity: 0.6;
  }
  button.btn-active {
    opacity: 1;
  }
}
</style>
