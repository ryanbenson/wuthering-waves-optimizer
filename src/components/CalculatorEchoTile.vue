<template>
  <div
    role="button"
    tabindex="0"
    class="echo__tile card card-bordered card-compact bg-base-100 shadow w-full text-left cursor-pointer"
    :class="[$attrs.class, { 'echo__tile--main border-primary/50 ring-1 ring-primary/25': index === 0 }]"
    :aria-expanded="isExpanded"
    :data-test-echo-item="index"
    @click="handleCardActivate"
    @keydown="handleCardKeydown">
    <div class="card-body">
      <template v-if="isExpanded">
        <!--
          Everything in the expanded state (header controls + EchoEditFields'
          rank/main-stat/substat controls) stops click propagation here —
          without it, clicks bubble to the root's own @click handler, and in
          a real browser (not just a synthetic .click()) that produced an
          actual bug: clicking the collapse button intermittently failed to
          collapse. Don't rely on handleCardActivate's isExpanded guard alone
          to make bubbled clicks safe; stop them at the source instead.
        -->
        <div class="flex items-start gap-3" @click.stop>
          <div
            class="echo__item__image group relative rounded-full border border-solid neutral-content size-12 bg-cover shrink-0 overflow-hidden"
            :class="[rankBorderClass, isEchoLocked ? 'opacity-60' : 'cursor-pointer']"
            :style="{ backgroundImage: `url(${echoImage})` }"
            :aria-label="isEchoLocked ? undefined : t('echoes.chooseDifferent')"
            @click="!isEchoLocked && pickerRef?.openPicker()">
            <!--
              Hover-only affordance so it's clear the avatar itself opens the
              echo finder (EchoPickerDialog, via pickerRef — the same target
              as the "Find" button below), not the inventory Browse dialog.
              Locked echoes get no overlay at all — nothing to click there.
            -->
            <div
              v-if="!isEchoLocked"
              class="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/50 transition-colors"
              aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
                class="size-4 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <path
                  d="M441 58.9L453.1 71c9.4 9.4 9.4 24.6 0 33.9L424 134.1 377.9 88 407 58.9c9.4-9.4 24.6-9.4 33.9 0zM209.8 256.2L344 121.9 390.1 168 255.8 302.2c-2.9 2.9-6.5 5-10.4 6.1l-58.5 16.7 16.7-58.5c1.1-3.9 3.2-7.5 6.1-10.4zM373.1 25L175.8 222.2c-8.7 8.7-15 19.4-18.3 31.1l-28.6 100c-2.4 8.4-.1 17.4 6.1 23.6s15.2 8.5 23.6 6.1l100-28.6c11.8-3.4 22.5-9.7 31.1-18.3L487 138.9c28.1-28.1 28.1-73.7 0-101.8L474.9 25C446.8-3.1 401.2-3.1 373.1 25zM88 64C39.4 64 0 103.4 0 152L0 424c0 48.6 39.4 88 88 88l272 0c48.6 0 88-39.4 88-88l0-112c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 112c0 22.1-17.9 40-40 40L88 464c-22.1 0-40-17.9-40-40l0-272c0-22.1 17.9-40 40-40l112 0c13.3 0 24-10.7 24-24s-10.7-24-24-24L88 64z"
                  fill="currentColor" />
              </svg>
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-sm truncate">{{ echoName ?? t("echoes.noEchoSelected") }}</div>
            <EchoPhantomToggle class="mt-0.5" :target="target" :echo-key="echo" :disabled="isEchoLocked" />
            <div v-if="hasSubStats" class="flex items-center gap-1.5 flex-wrap mt-0.5">
              <span class="badge badge-xs text-nowrap" :class="critValueBadgeClass">
                {{ t("echoes.cv", { value: formatPlain(formattedCritValue) }) }}
              </span>
              <span v-if="SHOW_ROLL_VALUE_BADGE" class="badge badge-xs text-nowrap" :class="rollValueBadgeClass">
                {{ t("echoes.rv", { value: formatPlain(echoRollValue) }) }}
              </span>
              <span
                v-if="substatScore"
                class="badge badge-xs text-nowrap"
                :class="substatScoreBadgeClass"
                v-tooltip="t('echoes.substatScoreTip')">
                {{ substatScore.grade }} {{ Math.round(substatScore.percent) }}%{{ substatScore.provisional ? "*" : "" }}
              </span>
              <span
                v-else
                class="badge badge-xs text-nowrap"
                :class="echoRatingBadgeClass"
                v-tooltip="t('echoes.echoRatingTip')">
                {{ echoRating.grade }} {{ Math.round(echoRating.percent) }}%{{ echoRating.provisional ? "*" : "" }}
              </span>
            </div>
            <div class="flex items-center gap-2 mt-1.5">
              <button
                type="button"
                class="btn btn-xs"
                :disabled="isEchoLocked"
                data-test-echo-edit-find
                @click="pickerRef?.openPicker()">
                {{ t("echoes.find") }}
              </button>
              <button
                type="button"
                class="btn btn-xs btn-ghost"
                data-test-echo-edit-browse
                @click="openEchoBrowser">
                {{ t("echoes.browse") }}
              </button>
              <button
                v-if="echo"
                type="button"
                class="btn btn-xs btn-ghost"
                v-tooltip="oddsTooltip"
                :data-test-echo-item-odds="index"
                @click="oddsDialogRef?.open()">
                {{ t("echoes.odds") }}
              </button>
            </div>
            <div v-if="echoSets.length" class="flex items-center gap-1.5 mt-1.5">
              <button
                v-for="s in echoSets"
                :key="s"
                type="button"
                class="size-5 rounded-full shrink-0"
                :class="{ 'ring-2 ring-primary': isSetSelected(s) }"
                :disabled="isEchoLocked"
                :aria-pressed="isSetSelected(s)"
                :aria-label="s"
                @click="handleChooseEchoSet(s)">
                <img :src="getEchoSetIcon(s)" :class="s" />
              </button>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-sm btn-circle btn-ghost"
            :aria-label="t('echoes.collapseEditor')"
            data-test-echo-item-collapse
            @click="emit('toggle-edit', index)">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-width="1.8" d="M5 5l14 14M19 5 5 19" />
            </svg>
          </button>
        </div>

        <div @click.stop>
          <EchoEditFields :target="target" :scrollable="false" />
        </div>

        <!--
          A clear, visible Save affordance while editing — edits to an
          already-saved echo persist automatically (useEchoEditFields
          writes straight through to inventoryStore.patchEcho on every
          change), but that wasn't obvious from the collapsed view alone.
          Reusing the exact same button here, in the same disabled/active
          states, so "Saved" always means the same thing everywhere on
          this tile.
        -->
        <div class="flex items-center gap-2 mt-2 pt-2 border-t border-base-300 px-4 pb-3" @click.stop>
          <button type="button" class="btn btn-xs btn-ghost" @click="reset">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="size-3.5" aria-hidden="true">
              <path
                d="M367.2 412.5L99.5 144.8C77.1 176.1 64 214.5 64 256c0 106 86 192 192 192c41.5 0 79.9-13.1 111.2-35.5zm45.3-45.3C434.9 335.9 448 297.5 448 256c0-106-86-192-192-192c-41.5 0-79.9 13.1-111.2 35.5L412.5 367.2zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z"
                fill="currentColor" />
            </svg>
            {{ t("echoes.reset") }}
          </button>
          <button
            type="button"
            class="btn btn-xs"
            :class="isEchoSaved ? 'btn-ghost' : 'btn-primary'"
            :disabled="isEchoSaved"
            v-tooltip="isEchoSaved ? t('echoes.savedTip') : t('echoes.saveTip')"
            @click="saveEchoItem">
            <svg
              v-if="isEchoSaved"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              class="size-3.5"
              aria-hidden="true">
              <path
                d="M5 13l4 4L19 7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="size-3.5" aria-hidden="true">
              <path
                d="M48 96l0 320c0 8.8 7.2 16 16 16l320 0c8.8 0 16-7.2 16-16l0-245.5c0-4.2-1.7-8.3-4.7-11.3l33.9-33.9c12 12 18.7 28.3 18.7 45.3L448 416c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l245.5 0c17 0 33.3 6.7 45.3 18.7l74.5 74.5-33.9 33.9L320.8 84.7c-.3-.3-.5-.5-.8-.8L320 184c0 13.3-10.7 24-24 24l-192 0c-13.3 0-24-10.7-24-24L80 80 64 80c-8.8 0-16 7.2-16 16zm80-16l0 80 144 0 0-80L128 80zm32 240a64 64 0 1 1 128 0 64 64 0 1 1 -128 0z"
                fill="currentColor" />
            </svg>
            {{ isEchoSaved ? t("echoes.saved") : t("echoes.save") }}
          </button>
          <span v-if="isEchoSaved" class="text-xs opacity-60">{{ t("echoes.autoSave") }}</span>
        </div>
      </template>

      <template v-else>
      <div class="flex items-start gap-3">
        <div class="flex flex-col items-center gap-0.5 shrink-0">
          <div class="relative">
            <span
              v-if="isEchoIncomplete"
              class="echo__item__incomplete absolute top-0 left-0 z-10 flex items-center justify-center rounded-full"
              data-test-incomplete-echo
              v-tooltip="t('echoes.incomplete')">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-4">
                <path
                  d="M12 2 1 21h22L12 2zm0 5.5 6.9 11.6H5.1L12 7.5zM11 10v4h2v-4h-2zm0 5.5v2h2v-2h-2z"
                  fill="currentColor" />
              </svg>
            </span>
            <div
              class="echo__item__image rounded-full border border-solid neutral-content size-14 bg-cover"
              :class="[rankBorderClass, { 'echo__item__image--empty': !echo }]"
              :style="{ backgroundImage: `url(${echoImage})` }"></div>
            <span class="badge badge-sm badge-primary absolute -bottom-1 -right-1 font-mono px-1.5">
              {{ type ?? "—" }}
            </span>
          </div>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-bold text-sm truncate" :class="rankTextClass">
              {{ echoName ?? t("echoes.selectEcho") }}
            </span>
            <span
              v-if="index === 0"
              class="badge badge-sm badge-primary badge-outline font-semibold"
              data-test-echo-item-main-badge>
              {{ t("echoes.mainEcho") }}
            </span>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap mt-0.5">
            <span v-if="echoSetLabel" class="flex items-center gap-1 min-w-0" data-test-echo-item-set>
              <img
                v-if="echoSetIcon"
                :src="echoSetIcon"
                :alt="echoSetLabel"
                class="size-4 rounded-full shrink-0"
                data-test-echo-item-set-icon />
              <span class="text-xs opacity-80 truncate">{{ echoSetLabel }}</span>
            </span>
            <template v-if="hasSubStats">
              <span class="badge badge-xs text-nowrap" :class="critValueBadgeClass">
                {{ t("echoes.cv", { value: formatPlain(formattedCritValue) }) }}
              </span>
              <span v-if="SHOW_ROLL_VALUE_BADGE" class="badge badge-xs text-nowrap" :class="rollValueBadgeClass">
                {{ t("echoes.rv", { value: formatPlain(echoRollValue) }) }}
              </span>
              <span
                v-if="substatScore"
                class="badge badge-xs text-nowrap"
                :class="substatScoreBadgeClass"
                v-tooltip="t('echoes.substatScoreTip')">
                {{ substatScore.grade }} {{ Math.round(substatScore.percent) }}%{{ substatScore.provisional ? "*" : "" }}
              </span>
              <span
                v-else
                class="badge badge-xs text-nowrap"
                :class="echoRatingBadgeClass"
                v-tooltip="t('echoes.echoRatingTip')">
                {{ echoRating.grade }} {{ Math.round(echoRating.percent) }}%{{ echoRating.provisional ? "*" : "" }}
              </span>
            </template>
          </div>
          <!--
            Favorite + lock/trash/temp/hidden as a third line, under
            name / set+CV+score — moved here (from under the avatar, before
            that from a separate header cluster) per review feedback.
            EchoLockTrashActions' layout="row" flattens its own 3-icon-row +
            hidden-icon-row shape into one line for this context only; the
            legacy per-slot card and InventoryEchoesBrowser's status cluster
            keep the default "stacked" shape, unaffected. EchoStatusBadge
            still isn't used here — these toggle buttons' own active styling
            is the only status indicator needed.
          -->
          <div class="flex items-center gap-1 mt-0.5" @click.stop>
            <EchoFavoriteButton :echo-id="echoId || null" />
            <EchoLockTrashActions v-if="echoId" :echo-id="echoId" layout="row" size="xs" />
          </div>
        </div>
        <!--
          Drag cue: the whole collapsed tile is draggable (CalculatorEchoes.vue
          owns the drop handling), and this grip says so. Arrow keys on the
          grip swap with the slot above/below for keyboard users.
        -->
        <button
          type="button"
          class="echo__tile__grip btn btn-ghost btn-xs btn-square shrink-0 -mr-1 cursor-grab active:cursor-grabbing text-base-content/40 hover:text-base-content"
          :aria-label="t('echoes.reorderSlot', { n: index + 1 })"
          v-tooltip="t('echoes.dragToSwap')"
          :data-test-echo-item-grip="index"
          @click.stop
          @keydown.enter.stop
          @keydown.space.stop
          @keydown.up.prevent.stop="emit('swap', index, index - 1)"
          @keydown.down.prevent.stop="emit('swap', index, index + 1)">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="size-4 pointer-events-none"
            aria-hidden="true">
            <path
              d="M7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM7 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 10a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM15 16a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
          </svg>
        </button>
      </div>

      <div v-if="mainStatValue" class="flex items-center gap-3 mt-2 text-xs flex-wrap">
        <span>{{ echoStatText(stat) }} <b class="font-mono">{{ formatPlain(mainStatValue) }}%</b></span>
        <span v-if="freeStatType" class="opacity-60">
          {{ echoStatText(freeStatType) }} <b class="font-mono">+{{ formatExact(freeStatValue) }}</b>
        </span>
      </div>

      <div class="flex items-start gap-3 mt-2">
        <!--
          Actions grouped separately from the lock/trash/temp/hidden status
          cluster up in the header — piling both into one row at the top was
          real feedback ("all of the actions are piled up at the top"). These
          are deliberate, infrequent actions, so they sit in their own row at
          the bottom instead, as labeled buttons rather than icon-only ones
          (an icon-only disabled checkmark with no visible label read as
          unclear on its own — direct feedback too).
        -->
        <div class="flex flex-col gap-1.5 shrink-0 self-start" @click.stop>
          <button type="button" class="btn btn-xs justify-start" :data-test-echo-item-edit="index" @click="emit('toggle-edit', index)">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="size-3.5" aria-hidden="true">
              <path
                d="M441 58.9L453.1 71c9.4 9.4 9.4 24.6 0 33.9L424 134.1 377.9 88 407 58.9c9.4-9.4 24.6-9.4 33.9 0zM209.8 256.2L344 121.9 390.1 168 255.8 302.2c-2.9 2.9-6.5 5-10.4 6.1l-58.5 16.7 16.7-58.5c1.1-3.9 3.2-7.5 6.1-10.4zM373.1 25L175.8 222.2c-8.7 8.7-15 19.4-18.3 31.1l-28.6 100c-2.4 8.4-.1 17.4 6.1 23.6s15.2 8.5 23.6 6.1l100-28.6c11.8-3.4 22.5-9.7 31.1-18.3L487 138.9c28.1-28.1 28.1-73.7 0-101.8L474.9 25C446.8-3.1 401.2-3.1 373.1 25zM88 64C39.4 64 0 103.4 0 152L0 424c0 48.6 39.4 88 88 88l272 0c48.6 0 88-39.4 88-88l0-112c0-13.3-10.7-24-24-24s-24 10.7-24 24l0 112c0 22.1-17.9 40-40 40L88 464c-22.1 0-40-17.9-40-40l0-272c0-22.1 17.9-40 40-40l112 0c13.3 0 24-10.7 24-24s-10.7-24-24-24L88 64z"
                fill="currentColor" />
            </svg>
            {{ t("echoes.edit") }}
          </button>
          <button type="button" class="btn btn-xs btn-ghost justify-start" :data-test-echo-item-reset="index" @click="reset">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="size-3.5" aria-hidden="true">
              <path
                d="M367.2 412.5L99.5 144.8C77.1 176.1 64 214.5 64 256c0 106 86 192 192 192c41.5 0 79.9-13.1 111.2-35.5zm45.3-45.3C434.9 335.9 448 297.5 448 256c0-106-86-192-192-192c-41.5 0-79.9 13.1-111.2 35.5L412.5 367.2zM0 256a256 256 0 1 1 512 0A256 256 0 1 1 0 256z"
                fill="currentColor" />
            </svg>
            {{ t("echoes.reset") }}
          </button>
          <button
            type="button"
            class="btn btn-xs"
            :class="isEchoSaved ? 'btn-ghost justify-start' : 'btn-primary justify-start'"
            :disabled="isEchoSaved"
            v-tooltip="isEchoSaved ? t('echoes.savedTip') : t('echoes.saveTip')"
            :data-test-echo-item-save="index"
            @click="saveEchoItem">
            <svg
              v-if="isEchoSaved"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              class="size-3.5"
              aria-hidden="true">
              <path
                d="M5 13l4 4L19 7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="size-3.5" aria-hidden="true">
              <path
                d="M48 96l0 320c0 8.8 7.2 16 16 16l320 0c8.8 0 16-7.2 16-16l0-245.5c0-4.2-1.7-8.3-4.7-11.3l33.9-33.9c12 12 18.7 28.3 18.7 45.3L448 416c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l245.5 0c17 0 33.3 6.7 45.3 18.7l74.5 74.5-33.9 33.9L320.8 84.7c-.3-.3-.5-.5-.8-.8L320 184c0 13.3-10.7 24-24 24l-192 0c-13.3 0-24-10.7-24-24L80 80 64 80c-8.8 0-16 7.2-16 16zm80-16l0 80 144 0 0-80L128 80zm32 240a64 64 0 1 1 128 0 64 64 0 1 1 -128 0z"
                fill="currentColor" />
            </svg>
            {{ isEchoSaved ? t("echoes.saved") : t("echoes.save") }}
          </button>
          <button type="button" class="btn btn-xs btn-ghost justify-start" :data-test-echo-item-browse="index" @click="openEchoBrowser">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" class="size-3.5" aria-hidden="true">
              <path
                d="M384 480l48 0c11.4 0 21.9-6 27.6-15.9l112-192c5.8-9.9 5.8-22.1 .1-32.1S555.5 224 544 224l-400 0c-11.4 0-21.9 6-27.6 15.9L48 357.1 48 96c0-8.8 7.2-16 16-16l117.5 0c4.2 0 8.3 1.7 11.3 4.7l26.5 26.5c21 21 49.5 32.8 79.2 32.8L416 144c8.8 0 16 7.2 16 16l0 32 48 0 0-32c0-35.3-28.7-64-64-64L298.5 96c-17 0-33.3-6.7-45.3-18.7L226.7 50.7c-12-12-28.3-18.7-45.3-18.7L64 32C28.7 32 0 60.7 0 96L0 416c0 35.3 28.7 64 64 64l23.7 0L384 480z"
                fill="currentColor" />
            </svg>
            {{ t("echoes.browse") }}
          </button>
          <button
            v-if="echo"
            type="button"
            class="btn btn-xs btn-ghost justify-start"
            v-tooltip="oddsTooltip"
            :data-test-echo-item-odds="index"
            @click="oddsDialogRef?.open()">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 17l6-6 4 4 6-8" />
              <path d="M14 7h6v6" />
            </svg>
            {{ t("echoes.odds") }}
          </button>
          <button
            v-if="canReroll"
            type="button"
            class="btn btn-xs btn-ghost justify-start"
            v-tooltip="t('echoes.transducer.openTip')"
            :data-test-echo-item-transducer="index"
            @click="transducerDialogRef?.open()">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 11a8 8 0 0 0-14.5-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14.5 4l1.5-2M20 20v-5h-5" />
            </svg>
            {{ t("echoes.transducer.reroll") }}
          </button>
        </div>
        <div class="flex flex-col gap-1 flex-1 min-w-0">
          <div
            v-for="(slot, i) in slots"
            :key="i"
            class="flex items-center justify-between gap-2 text-xs rounded-sm border-l-4 pl-2 pr-2 py-1"
            :class="
              slotIsFilled(slot)
                ? [
                    isPrioritySubstat(props.character, slot.type.value) ? 'bg-primary/15' : 'bg-base-200/60',
                    qualityClasses(slot)?.border,
                    qualityClasses(slot)?.wash,
                  ]
                : 'border-l-base-300'
            "
            :data-test-echo-item-substat="i">
            <span class="flex items-center gap-1.5 min-w-0">
              <img
                v-if="slotIsFilled(slot)"
                :src="getSubStatIconByType(slot.type.value)"
                class="size-4 shrink-0 echo-tile__substat-icon" />
              <span class="truncate" :class="slotIsFilled(slot) ? qualityClasses(slot)?.text : 'opacity-40'">
                {{ slotIsFilled(slot) ? echoStatText(slot.type.value) : t("echoes.empty") }}
              </span>
            </span>
            <span
              class="font-mono font-bold shrink-0"
              :class="slotIsFilled(slot) ? qualityClasses(slot)?.text : 'opacity-40'">
              {{ slotIsFilled(slot) ? slotValueDisplay(slot) : "—" }}
            </span>
          </div>
        </div>

      </div>

      <div
        v-if="isEchoLocked"
        class="flex items-center gap-1.5 text-xs opacity-70 mt-2 pt-2 border-t border-base-300"
        data-test-echo-item-locked-notice>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" class="size-3.5 shrink-0" aria-hidden="true">
          <path
            d="M384 192c35.3 0 64 28.7 64 64l0 192c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 256c0-35.3 28.7-64 64-64l16 0 0-48C80 64.5 144.5 0 224 0s144 64.5 144 144l0 48 16 0zM224 80c-35.3 0-64 28.7-64 64l0 48 128 0 0-48c0-35.3-28.7-64-64-64z"
            fill="currentColor" />
        </svg>
        {{ t("echoes.substatsLocked") }}
      </div>

      </template>
    </div>
  </div>

  <EchoPickerDialog ref="pickerRef" :target="target" />
  <EchoOddsDialog
    ref="oddsDialogRef"
    :target="target"
    @edit-weights="emit('open-weights-editor')" />
  <TransducerDialog ref="transducerDialogRef" :target="target" />
</template>

<script setup lang="ts">
import { formatExact, formatPlain } from "../i18n/formatNumber";
import { echoStatText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { setDisplayName } from "../i18n/displayNames";
// Labs-flagged replacement for CalculatorEcho.vue's per-slot card, used only
// when the liveResultBar flag is on (see docs/adr/0014). CalculatorEcho.vue
// itself is untouched and still renders when the flag is off — this is a
// separate component rather than a branch inside that file so the legacy
// path carries zero risk from this change.
import { computed, ref, watch } from "vue";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { useEchoInventory } from "../composables/useEchoInventory";
import { getSubStatIconByType, getEchoSetLabelByType, SHOW_ROLL_VALUE_BADGE } from "../echoes/stats";
import { useEchoCardStats, getSubstatRollQualityClasses, type EchoCardStatsProps } from "../composables/useEchoCardStats";
import { useEchoRating, type EchoRatingProps } from "../composables/useEchoRating";
import { useEchoEditFields, type EchoEditTarget, type EchoSubstatSlot } from "../composables/useEchoEditFields";
import { usePrioritySubstats } from "../composables/usePrioritySubstats";
import { canUseTransducer, substatFields } from "../echoes/transducer";
import { randomString } from "../utils/strings.ts";
import EchoLockTrashActions from "./EchoLockTrashActions.vue";
import EchoFavoriteButton from "./EchoFavoriteButton.vue";
import EchoEditFields from "./EchoEditFields.vue";
import EchoOddsDialog from "./EchoOddsDialog.vue";
import TransducerDialog from "./TransducerDialog.vue";
import EchoPhantomToggle from "./EchoPhantomToggle.vue";
import EchoPickerDialog from "./EchoPickerDialog.vue";

const { t } = useUiText();

defineOptions({ name: "CalculatorEchoTile" });

const props = defineProps<{
  character: string;
  index: number;
  isExpanded: boolean;
}>();

const emit = defineEmits<{
  "update-stats": [payload: { index: number; stats: Record<string, number> }];
  "echo:set-chosen": [payload: { set: string | null; index: number }];
  "updated-echo-cost": [payload: { index: number; cost: number }];
  "main-echo-rank:updated": [rank: string | number];
  "main-echo:updated": [echoKey: string | null];
  "on-echo-removed": [];
  "open-echoes-browser": [index: number];
  "toggle-edit": [index: number];
  swap: [fromIndex: number, toIndex: number];
  "open-weights-editor": [];
}>();

const characterStore = useCharacterStore();
const inventoryStore = useInventoryStore();

const target = computed<EchoEditTarget>(() => ({
  context: "build",
  character: props.character,
  index: props.index,
}));

const {
  echo,
  echoId,
  echoSet,
  rank,
  stat,
  type,
  slots,
  freeStatType,
  freeStatValue,
  mainStatValue,
  isEchoIncomplete,
  echoName,
  echoImage,
  echoSets,
  getEchoSetIcon,
  handleChooseEchoSet: handleChooseEchoSetField,
  isSetSelected,
  stats,
  isApplyingEchoLoadout,
  currentEcho,
} = useEchoEditFields(() => target.value);

// Inline expand-in-place editing (see docs/adr/0030-echoes-tab-v3-redesign.md
// decision #3) reuses EchoEditFields/EchoPickerDialog from the docked panel
// refactor — this component now needs its own copy of isEchoLocked for the
// expanded header's own controls, same self-sourcing pattern those two
// components use.
const { getEchoFlags } = useEchoInventory();
const isEchoLocked = computed(() => (echoId.value ? getEchoFlags(echoId.value).locked : false));

function handleChooseEchoSet(set: string) {
  if (isEchoLocked.value) return;
  handleChooseEchoSetField(set);
}

const pickerRef = ref<InstanceType<typeof EchoPickerDialog> | null>(null);

// "Odds" opens a dialog, not a tab: a partly tuned echo's chance of
// reaching a goal, or, once fully tuned, the chance a fresh echo beats it.
const oddsDialogRef = ref<InstanceType<typeof EchoOddsDialog> | null>(null);
const isEchoFinished = computed(
  () => slots.filter((slot) => slot.type.value && slot.type.value !== "none").length >= 5,
);
// "Reroll" simulates Transducers, which only work on finished 5★ echoes.
const transducerDialogRef = ref<InstanceType<typeof TransducerDialog> | null>(null);
const canReroll = computed(() =>
  Boolean(echo.value) &&
  canUseTransducer({
    rank: rank.value,
    ...substatFields(slots.map((slot) => [slot.type.value, Number(slot.value.value)])),
  }),
);
const oddsTooltip = computed(() =>
  isEchoFinished.value
    ? t("echoes.oddsBeat")
    : t("echoes.oddsTune"),
);

// Root is a div (not a button) because the expanded state embeds
// AppRichSelect, whose own trigger is itself an interactive
// role="button" element — nesting that inside a real <button> is a real
// accessibility/interaction hazard (duplicate interactive semantics,
// native Enter/Space handling on the outer button fighting the inner
// trigger's own keydown handling), not just a style choice. Card-wide
// click/keyboard activation only applies while collapsed — while
// expanded, the only way to collapse is the explicit close button in the
// expanded header, so clicks inside EchoEditFields never fight this
// handler.
function handleCardActivate() {
  if (props.isExpanded) return;
  emit("toggle-edit", props.index);
}
function handleCardKeydown(event: KeyboardEvent) {
  if (props.isExpanded) return;
  if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
    event.preventDefault();
    emit("toggle-edit", props.index);
  }
}

// "Saved" here means "promoted to a standalone inventory record" rather
// than field-level dirty-tracking — see docs/adr/0030-echoes-tab-v3-redesign.md
// decision #5. useEchoEditFields' field() factory writes every edit
// straight through to inventoryStore.patchEcho() once an echoId exists, so
// there's no staging buffer and no "unsaved changes" to detect for an
// already-saved slot; clicking Save again would be a provable no-op.
const isEchoSaved = computed(() => Boolean(echoId.value) && Boolean(currentEcho.value));

// Getter passthrough onto the composable's own writable-computed refs, so
// useEchoCardStats/useEchoRating's internal computed()s keep tracking live
// edits the same way they would off a real defineProps() object — no need
// to duplicate CV/RV/rating math here, just reuse what CalculatorEchoCard.vue
// already uses.
const cardStatsSource: EchoCardStatsProps & EchoRatingProps = {
  get rank() { return rank.value; },
  get type() { return String(type.value ?? ""); },
  get echo() { return echo.value ?? ""; },
  get stat() { return stat.value ?? ""; },
  get echoSubStatsType1() { return slots[0].type.value; },
  get echoSubStatsValue1() { return slots[0].value.value; },
  get echoSubStatsType2() { return slots[1].type.value; },
  get echoSubStatsValue2() { return slots[1].value.value; },
  get echoSubStatsType3() { return slots[2].type.value; },
  get echoSubStatsValue3() { return slots[2].value.value; },
  get echoSubStatsType4() { return slots[3].type.value; },
  get echoSubStatsValue4() { return slots[3].value.value; },
  get echoSubStatsType5() { return slots[4].type.value; },
  get echoSubStatsValue5() { return slots[4].value.value; },
  get characterId() { return props.character; },
};
const { hasSubStats, formattedCritValue, critValueBadgeClass, echoRollValue, rollValueBadgeClass } =
  useEchoCardStats(cardStatsSource);
const { echoRating, echoRatingBadgeClass, substatScore, substatScoreBadgeClass } =
  useEchoRating(cardStatsSource);
const { isPrioritySubstat } = usePrioritySubstats();

function qualityClasses(slot: EchoSubstatSlot) {
  return getSubstatRollQualityClasses(slot.type.value, slot.value.value);
}
function slotIsFilled(slot: EchoSubstatSlot) {
  return Boolean(slot.type.value) && slot.type.value !== "none";
}
function slotValueDisplay(slot: EchoSubstatSlot) {
  return slot.type.value.includes("FLAT") ? formatPlain(slot.value.value) : `${formatPlain(slot.value.value)}%`;
}

// In the chosen language (#783).
const echoSetLabel = computed(() =>
  echoSet.value ? setDisplayName(echoSet.value, getEchoSetLabelByType(echoSet.value)) : "",
);
const echoSetIcon = computed(() => (echoSet.value ? getEchoSetIcon(echoSet.value) : ""));

const rankBorderClass = computed(() => ({
  "border-amber-300": String(rank.value) === "5",
  "border-violet-600": String(rank.value) === "4",
  "border-blue-500": String(rank.value) === "3",
  "border-green-500": String(rank.value) === "2",
}));
const rankTextClass = computed(() => ({
  "text-amber-300": String(rank.value) === "5",
  "text-violet-600": String(rank.value) === "4",
  "text-blue-500": String(rank.value) === "3",
  "text-green-500": String(rank.value) === "2",
}));

async function reset() {
  await inventoryStore.deleteEchoEquippedMappingCharacter(echoId.value, props.character);
  await characterStore.removeCharacterEcho(props.character, props.index);
  emit("on-echo-removed");
}

function openEchoBrowser() {
  emit("open-echoes-browser", props.index);
}

async function saveEchoItem() {
  const id = echoId.value ?? randomString();
  const data = {
    echoId: id,
    echo: echo.value,
    echoSet: echoSet.value,
    echoSubStatsType1: slots[0].type.value,
    echoSubStatsType2: slots[1].type.value,
    echoSubStatsType3: slots[2].type.value,
    echoSubStatsType4: slots[3].type.value,
    echoSubStatsType5: slots[4].type.value,
    echoSubStatsValue1: slots[0].value.value,
    echoSubStatsValue2: slots[1].value.value,
    echoSubStatsValue3: slots[2].value.value,
    echoSubStatsValue4: slots[3].value.value,
    echoSubStatsValue5: slots[4].value.value,
    rank: rank.value,
    stat: stat.value,
    type: type.value,
  };
  await inventoryStore.saveEcho(data);
  const emptyEchoData = {
    echo: null,
    type: null,
    rank: null,
    stat: null,
    echoId: id,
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
  await characterStore.setCharacterData(props.character, {
    echoes: { [props.index]: emptyEchoData },
  });
  await inventoryStore.setEquippedData(id, { [props.character]: props.index });
}

// This component stays mounted whether the shared edit panel is open or
// not, so it's the stable place for these watchers — external changes
// (preset load, bulk import) must still be picked up and forwarded even
// while nobody has this slot's panel open.
watch(
  echo,
  (val) => {
    if (props.index === 0) emit("main-echo:updated", val);
  },
  { immediate: true },
);
watch(
  echoSet,
  (val, previousVal) => {
    if (val === null && previousVal === undefined) return;
    emit("echo:set-chosen", { set: val, index: props.index });
  },
  { immediate: true },
);
watch(
  type,
  () => {
    const raw = type.value;
    const costNum = raw == null || raw === "" ? 0 : Number(raw);
    emit("updated-echo-cost", { index: props.index, cost: Number.isFinite(costNum) ? costNum : 0 });
  },
  { immediate: true },
);
watch(
  rank,
  (r) => {
    if (props.index === 0) emit("main-echo-rank:updated", r);
  },
  { immediate: true },
);
watch(
  stats,
  (statsOut) => {
    if (isApplyingEchoLoadout.value) return;
    emit("update-stats", { index: props.index, stats: statsOut });
  },
  { immediate: true },
);
watch(isApplyingEchoLoadout, (applying, wasApplying) => {
  if (wasApplying && !applying) {
    emit("update-stats", { index: props.index, stats: stats.value });
  }
});

defineExpose({ saveEchoItem });
</script>

<style scoped>
.echo__item__incomplete {
  width: 1.75rem;
  height: 1.75rem;
  background: rgba(0, 0, 0, 0.65);
  color: #facc15;
}

/* Same light-mode inversion convention as EchoCardSubstatList.vue — these
   substat icons are dark-line glyphs drawn for a dark background. */
html[data-theme-style="light"] .echo-tile__substat-icon {
  filter: contrast(0);
}
</style>
