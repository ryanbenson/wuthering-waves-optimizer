<template>
  <nav
    ref="barRef"
    :aria-label="t('common.mainNav')"
    class="nav-bottom-bar fixed inset-x-0 bottom-0 z-40 bg-base-300 border-t border-base-content/10 grid grid-cols-5 px-1 pt-1.5"
    :class="{ 'nav-bottom-bar--tucked': isTucked }"
    data-test-nav-bottom-bar
    @focusin="hasFocus = true"
    @focusout="onFocusOut">
    <RouterLink
      v-for="section in BOTTOM_BAR_SECTIONS"
      :key="section.page"
      :to="section.to"
      class="nav-bottom-bar__item"
      :class="{ 'nav-bottom-bar__item--active': section.page === curPage }"
      :aria-current="section.page === curPage ? 'page' : undefined"
      v-bind="{ [section.testAttr]: '' }">
      <span class="nav-bottom-bar__pill"><NavIcon :icon="section.icon" class="size-6" /></span>
      <span class="truncate max-w-full">{{ section.label }}</span>
    </RouterLink>

    <!-- Scanners, Settings, Appearance, Info and the rest: the utility menu, opening upwards. -->
    <NavUtilityMenu :cur-page="curPage" :is-v3="true" placement="up" appearance class="flex">
      <template #trigger>
        <div
          tabindex="0"
          role="button"
          class="nav-bottom-bar__item w-full"
          :class="{ 'nav-bottom-bar__item--active': isMorePage(curPage) }"
          :aria-label="t('common.more')"
          data-test-nav-bottom-more>
          <span class="nav-bottom-bar__pill"><NavIcon :icon="NAV_ICONS.more" class="size-6" /></span>
          <span class="truncate max-w-full">{{ isMorePage(curPage) ? pageLabel(curPage) : "More" }}</span>
        </div>
      </template>
    </NavUtilityMenu>
  </nav>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
import { computed, ref } from "vue";
import NavIcon from "./NavIcon.vue";
import NavUtilityMenu from "./NavUtilityMenu.vue";
import { BOTTOM_BAR_SECTIONS, NAV_ICONS, isMorePage, pageLabel } from "./navSections";
import { useSizeCssVar } from "../../composables/useSizeCssVar";
import { useScrollCollapse } from "../../composables/useScrollCollapse";

const { t } = useUiText();

// The v3 phone bottom bar (ADR 0045): the main sections it has room for, then More.
defineOptions({ name: "NavBottomBar" });

defineProps<{ curPage: string }>();

const barRef = ref<HTMLElement | null>(null);
useSizeCssVar(barRef, "--nav-bottom-h", { resetTo: "0px" });

// Slides away while scrolling down and comes back on any scroll up. It moves
// with a transform, so --nav-bottom-h (and the page's padding) stay put. Never
// while focus is in it, which is also while the More menu is open.
const { isCollapsed } = useScrollCollapse();
const hasFocus = ref(false);
const isTucked = computed(() => isCollapsed.value && !hasFocus.value);

function onFocusOut(event: FocusEvent) {
  hasFocus.value = !!barRef.value?.contains(event.relatedTarget as Node | null);
}
</script>

<style lang="scss" scoped>
.nav-bottom-bar {
  padding-bottom: calc(0.5rem + env(safe-area-inset-bottom, 0px));
  transition: transform 0.2s ease;
}
.nav-bottom-bar--tucked {
  transform: translateY(100%);
}
@media (prefers-reduced-motion: reduce) {
  .nav-bottom-bar {
    transition: none;
  }
}
.nav-bottom-bar a:hover {
  color: inherit;
}
html[data-theme="black"] .nav-bottom-bar {
  background: oklch(var(--b1));
}
.nav-bottom-bar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  min-height: 3.5rem;
  min-width: 0;
  font-size: 0.75rem;
  font-weight: 600;
  // Dim with opacity, not a translucent colour: the white game-art icons
  // don't follow the text colour.
  color: oklch(var(--bc));
  opacity: 0.7;
  cursor: pointer;
}
.nav-bottom-bar__pill {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 2rem;
  border-radius: 999px;
}
.nav-bottom-bar__item--active {
  opacity: 1;
  .nav-bottom-bar__pill {
    background: oklch(var(--p) / 0.25);
  }
}
</style>
