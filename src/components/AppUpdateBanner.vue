<template>
  <div
    v-if="visible"
    ref="bannerRef"
    class="app-update-banner flex flex-col items-center gap-2 md:flex-row md:flex-wrap md:gap-4 bg-base-200 border-b border-base-300 px-4 py-2.5"
    data-test-update-banner>
    <!-- Phones wrap a long headline instead of clipping it; wider screens keep one line. -->
    <div class="flex items-center gap-2 min-w-0 max-w-full">
      <span class="badge badge-sm badge-primary badge-outline shrink-0">{{ t("common.new") }}</span>
      <span class="text-sm min-w-0 md:truncate">{{ headline }}</span>
    </div>
    <div class="flex items-center gap-2 md:ml-auto shrink-0">
      <button
        v-if="announcement?.whatsNew"
        type="button"
        class="btn btn-ghost btn-xs"
        data-test-update-banner-changelog
        @click="openWhatsNew">
        {{ t("banner.seeWhatsNew") }}
      </button>
      <button
        type="button"
        class="btn btn-circle btn-ghost btn-xs"
        :aria-label="t('common.dismiss')"
        data-test-update-banner-dismiss
        @click="dismiss">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          class="size-4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>

  <AppModal
    ref="whatsNewRef"
    :title="t('banner.title')"
    box-class="max-w-4xl"
    :lazy="false"
    data-test-whats-new-v3-modal>
    <p class="text-sm opacity-70 mt-1">
      {{ t("banner.intro") }}
    </p>

    <div class="grid grid-cols-1 gap-4 mt-4">
      <div
        v-for="feature in v3Features"
        :key="feature.key"
        class="card bg-base-200 border border-base-300">
        <figure class="v3-feature-figure">
          <template v-for="image in feature.images" :key="image.src">
            <button
              v-if="!failedImages.has(image.src)"
              type="button"
              class="v3-feature-figure__item"
              :aria-label="t('banner.viewFullSize', { name: image.alt })"
              @click="openLightbox(image)">
              <img :src="image.src" :alt="image.alt" loading="lazy" @error="handleImageError(image.src)" />
              <span class="v3-feature-figure__zoom-hint" aria-hidden="true">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  class="size-6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.75"
                  stroke-linecap="round"
                  stroke-linejoin="round">
                  <circle cx="10" cy="10" r="7" />
                  <path d="M10 7v6M7 10h6" />
                  <path d="M21 21l-5.5-5.5" />
                </svg>
              </span>
            </button>
            <div v-else class="v3-feature-figure__placeholder">{{ image.alt }}</div>
          </template>
        </figure>
        <div class="card-body p-4">
          <h4 class="card-title text-sm">{{ feature.title }}</h4>
          <p class="text-xs opacity-70">{{ feature.description }}</p>
        </div>
      </div>
    </div>

    <p class="text-xs opacity-50 mt-4">
      {{ t("banner.classicNote") }}
    </p>
    <div class="modal-action flex-wrap">
      <RouterLink to="/updates" class="btn btn-ghost btn-sm" @click="closeWhatsNew">
        {{ t("banner.fullChangelog") }}
      </RouterLink>
      <button
        v-if="!isClassicUi"
        type="button"
        class="btn btn-ghost btn-sm"
        data-test-whats-new-use-classic
        @click="setClassicUiAndClose(true)">
        {{ t("banner.switchToClassic") }}
      </button>
      <button
        v-else
        type="button"
        class="btn btn-primary btn-sm"
        data-test-whats-new-use-v3
        @click="setClassicUiAndClose(false)">
        {{ t("banner.switchToV3") }}
      </button>
    </div>
  </AppModal>

  <AppModal
    ref="lightboxRef"
    :title="lightboxImage?.alt"
    box-class="max-w-5xl"
    :lazy="false"
    data-test-image-lightbox
    @close="lightboxImage = null">
    <img
      v-if="lightboxImage"
      :src="lightboxImage.src"
      :alt="lightboxImage.alt"
      class="w-full h-auto rounded-lg" />
  </AppModal>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useSettingsStore } from "../stores/settings";
import { useClassicUi } from "../composables/useClassicUi";
import { currentAnnouncement, type Announcement } from "../content/updates";
import AppModal from "./AppModal.vue";

const { t } = useUiText();

defineOptions({ name: "AppUpdateBanner" });

// "See what's new" (and the v3 highlights modal it opens) only shows for
// announcements with `whatsNew: true`; plain game-version announcements get
// just the headline. `announcement` defaults to the shipped one; tests pass their own.
const { announcement = currentAnnouncement } = defineProps<{
  announcement?: Announcement | null;
}>();

const settingsStore = useSettingsStore() as any;

const { isClassicUi, setClassicUi } = useClassicUi();

const dismissedDate = computed<string | null>(
  () => settingsStore.config?.dismissedUpdateBannerDate ?? null,
);
// Keyed on the announcement's own date, not the changelog's latest entry, so
// daily changelog updates don't re-show a dismissed banner. ">=" (ISO dates
// compare correctly as strings) keeps older dismissals valid: users who
// dismissed under the old scheme stored a changelog date on or after the
// announcement's, so they stay dismissed with no migration.
const visible = computed(
  () =>
    !!announcement?.date &&
    !(dismissedDate.value && dismissedDate.value >= announcement.date),
);

// A `headlineKey` shows the headline in the reader's language (#784).
const headline = computed(() =>
  announcement?.headlineKey ? t(`banner.${announcement.headlineKey}`) : (announcement?.headline ?? ""),
);

// Screenshots live on the same asset CDN as the Optimizer Guide's images
// (CalculatorOptimizerGuide.vue) - drop files with these exact names into
// that repo's wt-info/ folder to fill these cards in. Until a file exists,
// its card falls back to a labeled placeholder (see handleImageError).
const ASSET_BASE = "https://ryanbenson.github.io/wuthering-waves-assets/wt-info";

const v3Features = [
  {
    key: "characterPanel",
    get title() { return t("banner.features.characterPanel.title"); },
    get description() { return t("banner.features.characterPanel.description"); },
    images: [
      { src: `${ASSET_BASE}/v3-whats-new-character-panel.png`, get alt() { return t("banner.images.characterControlPanel"); } },
    ],
  },
  {
    key: "detailPanel",
    get title() { return t("banner.features.detailPanel.title"); },
    get description() { return t("banner.features.detailPanel.description"); },
    images: [
      {
        src: `${ASSET_BASE}/v3-whats-new-detail-panel.gif`,
        get alt() { return t("banner.images.collapsibleDetailPanelBeingShownHiddenAndPinnedOpen"); },
      },
    ],
  },
  {
    key: "damageMonitor",
    get title() { return t("banner.features.damageMonitor.title"); },
    get description() { return t("banner.features.damageMonitor.description"); },
    images: [
      {
        src: `${ASSET_BASE}/v3-whats-new-damage-monitor-delta.gif`,
        get alt() { return t("banner.images.damageMonitorShowingItsNormalAndDeltaStates"); },
      },
    ],
  },
  {
    key: "buffsChains",
    get title() { return t("banner.features.buffsChains.title"); },
    get description() { return t("banner.features.buffsChains.description"); },
    images: [
      { src: `${ASSET_BASE}/v3-whats-new-buffs-chains.png`, get alt() { return t("banner.images.buffsAndResonanceChains"); } },
    ],
  },
  {
    key: "weapons",
    get title() { return t("banner.features.weapons.title"); },
    get description() { return t("banner.features.weapons.description"); },
    images: [{ src: `${ASSET_BASE}/v3-whats-new-weapons.png`, get alt() { return t("banner.images.weapons"); } }],
  },
  {
    key: "echoes",
    get title() { return t("banner.features.echoes.title"); },
    get description() { return t("banner.features.echoes.description"); },
    images: [
      { src: `${ASSET_BASE}/v3-whats-new-echoes.png`, get alt() { return t("banner.images.echoPanel"); } },
      { src: `${ASSET_BASE}/v3-whats-new-echo-browser.png`, get alt() { return t("banner.images.echoBrowser"); } },
    ],
  },
  {
    key: "rotations",
    get title() { return t("banner.features.rotations.title"); },
    get description() { return t("banner.features.rotations.description"); },
    images: [{ src: `${ASSET_BASE}/v3-whats-new-rotations.png`, get alt() { return t("banner.images.rotations"); } }],
  },
  {
    key: "customTeamBuffs",
    get title() { return t("banner.features.customTeamBuffs.title"); },
    get description() { return t("banner.features.customTeamBuffs.description"); },
    images: [
      { src: `${ASSET_BASE}/v3-whats-new-custom-buffs.png`, get alt() { return t("banner.images.customBuffs"); } },
      { src: `${ASSET_BASE}/v3-whats-new-team-buffs.png`, get alt() { return t("banner.images.teamBuffs"); } },
    ],
  },
  {
    key: "inventory",
    get title() { return t("banner.features.inventory.title"); },
    get description() { return t("banner.features.inventory.description"); },
    images: [{ src: `${ASSET_BASE}/v3-whats-new-inventory.png`, get alt() { return t("banner.images.inventory"); } }],
  },
];

// Reactive Set so a failed load swaps that one image for a labeled
// placeholder instead of leaving a broken-image icon in the grid.
const failedImages = reactive(new Set<string>());
function handleImageError(src: string) {
  failedImages.add(src);
}

type FeatureImage = { src: string; alt: string };

const lightboxRef = ref<InstanceType<typeof AppModal> | null>(null);
const lightboxImage = ref<FeatureImage | null>(null);

function openLightbox(image: FeatureImage) {
  lightboxImage.value = image;
  lightboxRef.value?.triggerOpenModal();
}

function dismiss() {
  if (!announcement) return;
  settingsStore.addToConfig({ dismissedUpdateBannerDate: announcement.date });
}

const whatsNewRef = ref<InstanceType<typeof AppModal> | null>(null);

function openWhatsNew() {
  whatsNewRef.value?.triggerOpenModal();
}

function closeWhatsNew() {
  whatsNewRef.value?.triggerCloseModal();
}

function setClassicUiAndClose(enabled: boolean) {
  setClassicUi(enabled, "whats-new");
  closeWhatsNew();
}

// Reports this banner's rendered height so AppLayout.vue can subtract it
// from HomeView's fixed viewport-height budget (that route disables body
// scroll, so nothing else reveals content the banner would otherwise push
// off-screen). Cleared on unmount, which v-if already triggers on dismiss.
const bannerRef = ref<HTMLElement | null>(null);
let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  if (bannerRef.value && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver((entries) => {
      // getBoundingClientRect (border-box), not entries[0].contentRect
      // (content-box only) - callers subtract this from a viewport budget
      // to reserve the banner's actual on-screen footprint, padding and
      // border included, or the reserved space undershoots by that amount.
      const height = entries[0]?.target.getBoundingClientRect().height ?? 0;
      document.documentElement.style.setProperty("--announce-banner-h", `${height}px`);
    });
    resizeObserver.observe(bannerRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  document.documentElement.style.removeProperty("--announce-banner-h");
});
</script>

<style scoped>
.v3-feature-figure {
  display: flex;
  gap: 2px;
  height: 25rem;
  overflow: hidden;
  background: oklch(var(--b3));
}
.v3-feature-figure__item {
  position: relative;
  flex: 1 1 0;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
  overflow: hidden;
}
.v3-feature-figure__item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.15s ease;
}
.v3-feature-figure__item:hover img,
.v3-feature-figure__item:focus-visible img {
  transform: scale(1.04);
}
.v3-feature-figure__zoom-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.v3-feature-figure__item:hover .v3-feature-figure__zoom-hint,
.v3-feature-figure__item:focus-visible .v3-feature-figure__zoom-hint {
  opacity: 1;
}
.v3-feature-figure__placeholder {
  flex: 1 1 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  font-size: 0.65rem;
  text-align: center;
  opacity: 0.4;
}
</style>
