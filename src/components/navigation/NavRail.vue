<template>
  <nav
    ref="railRef"
    :aria-label="t('common.mainNav')"
    class="nav-rail fixed inset-y-0 left-0 w-16 flex flex-col items-stretch gap-1 px-1 py-3 bg-base-300 text-base-content border-r border-base-content/10">
    <RouterLink
      to="/"
      class="flex flex-col items-center gap-1 pt-1 pb-3 text-base-content"
      :aria-label="t('common.home')"
      :title="t('common.appName')"
      data-test-nav-logo
      @click="emit('home')">
      <span class="nav-logo" aria-hidden="true"></span>
      <span class="nav-rail__wordmark" aria-hidden="true">{{ t("common.appName") }}</span>
    </RouterLink>

    <RouterLink
      v-for="section in MAIN_SECTIONS"
      :key="section.page"
      :to="section.to"
      class="nav-rail__item"
      :class="{ 'nav-rail__item--active': section.page === curPage }"
      :aria-current="section.page === curPage ? 'page' : undefined"
      v-bind="{ [section.testAttr]: '' }">
      <span class="nav-rail__pill"><NavIcon :icon="section.icon" class="size-6" /></span>
      {{ section.label }}
    </RouterLink>

    <div class="flex-1"></div>
    <div class="h-px bg-base-content/10 mx-2.5 my-1.5"></div>

    <!-- The pill sits outside the link so the link's dimming doesn't fade it. -->
    <div class="relative">
      <RouterLink
        to="/scanners"
        class="nav-rail__item"
        :class="{ 'nav-rail__item--active': curPage === 'scanners' }"
        :aria-current="curPage === 'scanners' ? 'page' : undefined"
        :title="t('nav.scannersTitle')"
        data-test-nav-wavescan>
        <span class="nav-rail__pill"><NavIcon :icon="NAV_ICONS.scanner" class="size-5" /></span>
        {{ t("nav.scanners") }}
        <span v-if="isScannersNew" class="sr-only">{{ t("common.newHidden") }}</span>
      </RouterLink>
      <span
        v-if="isScannersNew"
        class="badge badge-primary badge-xs absolute -top-1.5 left-1/2 -translate-x-1/2 pointer-events-none text-[9px] font-semibold uppercase tracking-wide"
        aria-hidden="true"
        data-test-nav-scanners-new>
        {{ t("common.new") }}
      </span>
    </div>

    <!-- The private build assistant (ADR 0065): only for accounts with the private grant. -->
    <button
      v-if="agentPanel.canUse.value"
      type="button"
      class="nav-rail__item bg-transparent border-0 cursor-pointer"
      :class="{ 'nav-rail__item--active': agentPanel.isOpen.value }"
      :aria-pressed="agentPanel.isOpen.value"
      :title="t('nav.buildAssistant')"
      data-test-nav-agent
      @click="agentPanel.toggle()">
      <span class="nav-rail__pill"><NavIcon :icon="NAV_ICONS.assistant" class="size-5" /></span>
      {{ t("nav.ask") }}
    </button>

    <!-- The game text language (#783), while the Languages lab is on. -->
    <LanguageChooser placement="right">
      <template #trigger>
        <div tabindex="0" role="button" class="nav-rail__item" :aria-label="t('common.language')" :title="t('common.language')" data-test-nav-language>
          <span class="nav-rail__pill"><LanguageIcon class="size-5" /></span>
          {{ t("common.language") }}
        </div>
      </template>
    </LanguageChooser>

    <div class="flex flex-col items-center gap-1">
      <ThemeChooser placement="right" />
      <NavUtilityMenu :cur-page="curPage" :is-v3="true" placement="right" />
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
import { ref } from "vue";
import LanguageChooser from "../LanguageChooser.vue";
import LanguageIcon from "../LanguageIcon.vue";
import ThemeChooser from "../ThemeChooser.vue";
import NavIcon from "./NavIcon.vue";
import NavUtilityMenu from "./NavUtilityMenu.vue";
import { MAIN_SECTIONS, NAV_ICONS, SCANNERS_NEW_UNTIL, isNewUntil } from "./navSections";
import { useSizeCssVar } from "../../composables/useSizeCssVar";
import { useAgentPanel } from "../../composables/useAgentPanel";

const { t } = useUiText();

// The v3 desktop side rail (ADR 0045): logo, the main sections, Scanners,
// theme and the utility menu.
defineOptions({ name: "NavRail" });

defineProps<{ curPage: string }>();

const emit = defineEmits<{ home: [] }>();

const isScannersNew = isNewUntil(SCANNERS_NEW_UNTIL);
const agentPanel = useAgentPanel();

// Pages offset themselves by --nav-rail-w (AppLayout.vue).
const railRef = ref<HTMLElement | null>(null);
useSizeCssVar(railRef, "--nav-rail-w", { dimension: "width", resetTo: "0px" });
</script>

<style lang="scss" scoped>
// The global stylesheet still carries the Vite scaffold's `a:hover` purple.
.nav-rail a:hover {
  color: inherit;
}

html[data-theme="black"] .nav-rail {
  background: oklch(var(--b1));
}

// Wraps to "Wuthering" / "Tools" in the 64px rail.
.nav-rail__wordmark {
  font-family: "Red Hat Display", "Figtree", sans-serif;
  font-size: 0.65625rem;
  font-weight: 400;
  line-height: 1.1;
  text-align: center;
}

.nav-rail__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.4rem 0;
  border-radius: 0.75rem;
  // 11px: "Calculator" fits the 64px rail, which matches the tab row's height.
  font-size: 0.6875rem;
  white-space: nowrap;
  font-weight: 600;
  // Dim with opacity, not a translucent colour: the white game-art icons
  // don't follow the text colour.
  color: oklch(var(--bc));
  opacity: 0.7;
}
.nav-rail__item:hover {
  opacity: 1;
}
.nav-rail__pill {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 2rem;
  border-radius: 999px;
  transition: background-color 0.15s;
}
.nav-rail__item:hover .nav-rail__pill {
  background: oklch(var(--bc) / 0.06);
}
.nav-rail__item--active {
  opacity: 1;
  .nav-rail__pill {
    background: oklch(var(--p) / 0.25);
  }
}
.nav-rail__item--active:hover .nav-rail__pill {
  background: oklch(var(--p) / 0.3);
}
</style>
