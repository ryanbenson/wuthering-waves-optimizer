<template>
  <Nav cur-page="scanners" :disable-mobile-nav="true"></Nav>

  <div class="page-scanners" data-test-scanners-page>
    <section class="flex flex-col gap-4 max-w-2xl">
      <p class="text-xs font-bold uppercase tracking-widest text-primary">{{ t("scanners.page.eyebrow") }}</p>
      <h1 class="text-3xl sm:text-4xl font-extrabold leading-tight text-base-content">
        {{ t("scanners.page.title") }}
      </h1>
      <p class="text-base sm:text-lg text-base-content/80 leading-relaxed">
        {{ t("scanners.page.intro") }}
      </p>
    </section>

    <!-- Quick picks: each card jumps to its section below. -->
    <nav :aria-label="t('scanners.page.ways')" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-test-scanners-options>
      <a
        v-for="option in options"
        :key="option.id"
        :href="`#${option.id}`"
        class="scanners__option group bg-base-200 border border-base-content/10 rounded-xl p-4 flex flex-col gap-2 hover:border-primary/60 transition-colors"
        :data-test-scanners-option="option.id"
        @click.prevent="scrollToSection(option.id)">
        <span class="flex items-center justify-center size-10 rounded-lg bg-primary/15 text-primary">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="size-5" aria-hidden="true">
            <path v-for="d in option.icon" :key="d" :d="d"></path>
          </svg>
        </span>
        <span class="font-bold text-base-content">{{ option.title }}</span>
        <span class="text-sm text-base-content/75 leading-snug">{{ option.summary }}</span>
        <span class="mt-auto pt-1 flex flex-wrap gap-1.5">
          <span class="badge badge-sm badge-ghost">{{ option.where }}</span>
          <span v-if="option.recommended" class="badge badge-sm badge-primary">{{ t("scanners.page.fastest") }}</span>
        </span>
      </a>
    </nav>

    <!-- Wavescan -->
    <section id="wavescan" class="scanners__section flex flex-col gap-5" data-test-scanners-section="wavescan">
      <div class="flex flex-col gap-3 max-w-2xl">
        <p class="text-xs font-bold uppercase tracking-widest text-primary">
          {{ t("scanners.page.wavescan.eyebrow") }}
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold">{{ t("scanners.page.wavescan.title") }}</h2>
        <p class="text-base-content/80 leading-relaxed">
          {{ t("scanners.page.wavescan.intro") }}
        </p>
        <p class="sm:hidden text-sm text-base-content/80 bg-base-200 border border-base-content/10 rounded-lg px-4 py-3">
          {{ t("scanners.page.wavescan.phoneNote") }}
        </p>
      </div>
      <ol class="grid gap-4 md:grid-cols-3">
        <li
          v-for="(step, index) in wavescanSteps"
          :key="step.title"
          class="bg-base-200 border border-base-content/10 rounded-xl p-5 flex flex-col gap-2">
          <span class="flex items-center justify-center size-8 rounded-full bg-primary/15 text-primary font-extrabold">
            {{ index + 1 }}
          </span>
          <h3 class="text-lg font-bold">{{ step.title }}</h3>
          <p class="text-sm text-base-content/80 leading-relaxed">{{ step.body }}</p>
        </li>
      </ol>
      <div class="grid gap-4 md:grid-cols-2">
        <div
          v-for="item in wavescanBrings"
          :key="item.title"
          class="border border-base-content/10 rounded-xl p-5 flex flex-col gap-1">
          <h3 class="font-bold">{{ item.title }}</h3>
          <p class="text-sm text-base-content/80 leading-relaxed">{{ item.body }}</p>
        </div>
      </div>
      <div class="flex flex-col sm:flex-row gap-3">
        <a
          :href="WAVESCAN_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-primary"
          data-test-scanners-get-wavescan
          @click="trackEvent('wavescan-link-clicked', { source: 'scanners-page' })">
          {{ t("scanners.page.wavescan.get") }}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg>
        </a>
        <RouterLink
          :to="{ path: '/settings', query: { section: 'wavescan' } }"
          class="btn btn-outline"
          data-test-scanners-import>
          {{ t("scanners.page.wavescan.haveFile") }}
        </RouterLink>
      </div>
      <p class="text-xs text-base-content/70 -mt-2">{{ t("scanners.page.wavescan.newTab") }}</p>
    </section>

    <!-- In-browser scanner: live share and video upload -->
    <section id="browser" class="scanners__section flex flex-col gap-5" data-test-scanners-section="browser">
      <div class="flex flex-col gap-3 max-w-2xl">
        <p class="text-xs font-bold uppercase tracking-widest text-primary">
          {{ t("scanners.page.browser.eyebrow") }}
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold">{{ t("scanners.page.browser.title") }}</h2>
        <p class="text-base-content/80 leading-relaxed">
          {{ t("scanners.page.browser.intro") }}
        </p>
      </div>
      <div class="grid gap-4 md:grid-cols-2">
        <article
          v-for="mode in browserModes"
          :id="mode.id"
          :key="mode.id"
          class="scanners__section bg-base-200 border border-base-content/10 rounded-xl p-5 flex flex-col gap-3"
          :data-test-scanners-section="mode.id">
          <div class="flex items-center gap-3">
            <span class="flex items-center justify-center size-10 shrink-0 rounded-lg bg-primary/15 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="size-5" aria-hidden="true">
                <path v-for="d in mode.icon" :key="d" :d="d"></path>
              </svg>
            </span>
            <div class="min-w-0">
              <h3 class="text-lg font-bold leading-tight">{{ mode.title }}</h3>
              <p class="text-xs text-base-content/70">{{ mode.bestFor }}</p>
            </div>
          </div>
          <ol class="flex flex-col gap-2">
            <li v-for="(step, index) in mode.steps" :key="step" class="flex gap-2.5 text-sm text-base-content/85 leading-relaxed">
              <span class="flex items-center justify-center size-5 shrink-0 mt-0.5 rounded-full bg-base-300 text-xs font-bold">{{ index + 1 }}</span>
              <span>{{ step }}</span>
            </li>
          </ol>
        </article>
      </div>
      <p class="text-sm text-base-content/75 max-w-2xl">
        {{ t("scanners.page.browser.requirements") }}
      </p>
      <div>
        <RouterLink
          :to="{ path: '/inventory', query: { open: 'scan' } }"
          class="btn btn-primary"
          data-test-scanners-open-scanner>
          {{ t("scanners.page.browser.open") }}
        </RouterLink>
      </div>
    </section>

    <!-- Discord bot build card -->
    <section id="build-card" class="scanners__section flex flex-col gap-5" data-test-scanners-section="build-card">
      <div class="flex flex-col gap-3 max-w-2xl">
        <p class="text-xs font-bold uppercase tracking-widest text-primary">
          {{ t("scanners.page.card.eyebrow") }}
        </p>
        <h2 class="text-2xl sm:text-3xl font-bold">{{ t("scanners.page.card.title") }}</h2>
        <p class="text-base-content/80 leading-relaxed">
          {{ t("scanners.page.card.intro") }}
        </p>
      </div>
      <ol class="grid gap-4 md:grid-cols-3">
        <li
          v-for="(step, index) in buildCardSteps"
          :key="step.title"
          class="bg-base-200 border border-base-content/10 rounded-xl p-5 flex flex-col gap-2">
          <span class="flex items-center justify-center size-8 rounded-full bg-primary/15 text-primary font-extrabold">
            {{ index + 1 }}
          </span>
          <h3 class="text-lg font-bold">{{ step.title }}</h3>
          <p class="text-sm text-base-content/80 leading-relaxed">{{ step.body }}</p>
        </li>
      </ol>
      <div>
        <RouterLink
          :to="{ path: '/inventory', query: { open: 'import' } }"
          class="btn btn-outline"
          data-test-scanners-open-importer>
          {{ t("scanners.page.card.open") }}
        </RouterLink>
      </div>
    </section>

    <!-- Privacy across all four -->
    <section id="privacy" class="flex flex-col gap-5" data-test-scanners-section="privacy">
      <div class="flex flex-col gap-3 max-w-2xl">
        <p class="text-xs font-bold uppercase tracking-widest text-primary">{{ t("scanners.page.privacy.eyebrow") }}</p>
        <h2 class="text-2xl sm:text-3xl font-bold">{{ t("scanners.page.privacy.title") }}</h2>
        <p class="text-base-content/80 leading-relaxed">
          {{ t("scanners.page.privacy.intro") }}
        </p>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="item in privacy"
          :key="item.title"
          class="border border-base-content/10 rounded-xl p-5 flex gap-3">
          <span class="flex items-center justify-center size-8 shrink-0 rounded-full bg-success/15 text-success" aria-hidden="true">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"></path><path d="M9 12l2 2 4-4"></path></svg>
          </span>
          <div class="flex flex-col gap-1 min-w-0">
            <h3 class="font-bold">{{ item.title }}</h3>
            <p class="text-sm text-base-content/80 leading-relaxed">{{ item.body }}</p>
          </div>
        </div>
      </div>
      <p class="text-sm text-base-content/75">
        <template v-for="(part, i) in policyParts" :key="i">
          <RouterLink v-if="part.slot === 'policy'" to="/privacy" class="link">{{ t("scanners.page.privacy.policy") }}</RouterLink>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
    </section>

    <section class="text-sm text-base-content/80 bg-base-200 border border-base-content/10 rounded-xl px-5 py-4 flex flex-col gap-2">
      <p>
        <template v-for="(part, i) in byHandParts" :key="i">
          <RouterLink v-if="part.slot === 'inventory'" to="/inventory" class="link">{{ t("scanners.page.yourInventory") }}</RouterLink>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
      <p>
        <template v-for="(part, i) in questionsParts" :key="i">
          <a
            v-if="part.slot === 'discord'"
            href="https://discord.gg/pDKjxNjJWW"
            target="_blank"
            rel="noopener noreferrer"
            class="link"
            >{{ t("scanners.page.askDiscord") }}</a
          >
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import Nav from "../components/navigation/Nav.vue";
import { useUiText } from "../i18n/ui";
import { messageParts } from "../i18n/ui/messageParts";
import { useDocumentTitle } from "../composables/useDocumentTitle";
import { trackEvent } from "../utils/analytics";

// Every way to get echoes in without typing: Wavescan (its own site; its file
// comes back through Settings › Wavescan, docs/wavescan-import.md), the
// in-browser scanner (ADR 0032) and the Discord bot build card importer. The
// last two open from the inventory via ?open=scan / ?open=import.
const WAVESCAN_URL = "https://wavescan.app";

const { t } = useUiText();

useDocumentTitle(
  "Echo scanners — Wuthering Waves Calculator & Optimizer",
  "Scan your Wuthering Waves echoes instead of typing them: the Wavescan desktop app, a screen-share or video scanner in your browser, or a Discord bot build card. All read on your own device.",
);

const ICONS = {
  app: ["M4 5h16v11H4z", "M8 20h8", "M12 16v4"],
  share: ["M3 5h18v12H3z", "M12 14V8", "M9 11l3-3 3 3", "M8 21h8"],
  video: ["M4 6h11v12H4z", "M15 10l5-3v10l-5-3"],
  card: ["M4 4h16v16H4z", "M4 15l4-4 4 4 3-3 5 5", "M15 8.5h.01"],
};

// The words come from the app's text in the language showing (#784). The
// scanner reads the English game client, so the in-game menu names in the
// steps stay English.
const options = computed(() => [
  { id: "wavescan", title: "Wavescan", summary: t("scanners.page.options.wavescan"), where: t("inventory.empty.wavescanWhere"), icon: ICONS.app, recommended: true },
  { id: "screen-share", title: t("inventory.empty.screenTitle"), summary: t("scanners.page.options.screen"), where: t("inventory.empty.screenWhere"), icon: ICONS.share },
  { id: "video", title: t("inventory.empty.videoTitle"), summary: t("scanners.page.options.video"), where: t("inventory.empty.videoWhere"), icon: ICONS.video },
  { id: "build-card", title: t("inventory.empty.cardTitle"), summary: t("scanners.page.options.card"), where: t("inventory.empty.cardWhere"), icon: ICONS.card },
]);

const step = (key: string) => ({ title: t(`scanners.page.${key}.title`), body: t(`scanners.page.${key}.body`) });

const wavescanSteps = computed(() => ["wavescan.step1", "wavescan.step2", "wavescan.step3"].map(step));

const wavescanBrings = computed(() => ["wavescan.brings1", "wavescan.brings2"].map(step));

const browserModes = computed(() => [
  {
    id: "screen-share",
    title: t("inventory.empty.screenTitle"),
    bestFor: t("scanners.page.browser.screen.bestFor"),
    icon: ICONS.share,
    steps: [1, 2, 3, 4].map((n) => t(`scanners.page.browser.screen.step${n}`)),
  },
  {
    id: "video",
    title: t("inventory.empty.videoTitle"),
    bestFor: t("scanners.page.browser.video.bestFor"),
    icon: ICONS.video,
    steps: [1, 2, 3, 4].map((n) => t(`scanners.page.browser.video.step${n}`)),
  },
]);

const buildCardSteps = computed(() => ["card.step1", "card.step2", "card.step3"].map(step));

const privacy = computed(() => [
  { title: "Wavescan", body: t("scanners.page.privacy.wavescan") },
  { title: t("scanners.page.privacy.screenTitle"), body: t("scanners.page.privacy.screen") },
  { title: t("scanners.page.privacy.videoTitle"), body: t("scanners.page.privacy.video") },
  { title: t("inventory.empty.cardTitle"), body: t("scanners.page.privacy.card") },
]);

const policyParts = computed(() => messageParts((values) => t("scanners.page.privacy.details", values), ["policy"]));
const byHandParts = computed(() => messageParts((values) => t("scanners.page.byHand", values), ["inventory"]));
const questionsParts = computed(() => messageParts((values) => t("scanners.page.questions", values), ["discord"]));

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
</script>

<style scoped lang="scss">
.page-scanners {
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
  max-width: 1080px;
  padding: 2.5rem 3rem 4rem;
  @media (max-width: 768px) {
    padding: 1.75rem 1.25rem 3rem;
    gap: 2.75rem;
  }
}
// Clears the fixed phone header when a quick pick scrolls to a section.
.scanners__section {
  scroll-margin-top: calc(var(--nav-h, 0px) + 1rem);
}
// The global a:hover colour would tint the cards' text.
.scanners__option:hover {
  color: inherit;
}
</style>
