<template>
  <div class="flex flex-col gap-16 sm:gap-20" data-test-info-overview>
    <section class="flex flex-col gap-8">
      <div class="flex flex-col gap-4 max-w-3xl">
        <h1 class="text-4xl sm:text-5xl leading-tight font-extrabold text-base-content">
          {{ t("info.overview.title") }}

        </h1>
        <p class="text-lg leading-relaxed">
          {{ t("info.overview.intro") }}

        </p>
        <div class="flex flex-wrap gap-3 pt-1">
          <RouterLink to="/" class="btn btn-primary" data-test-overview-calculator>{{ t("info.overview.openCalculator") }}</RouterLink>
          <RouterLink to="/scanners" class="btn btn-outline" data-test-overview-scanners>{{ t("info.overview.getEchoesIn") }}</RouterLink>
        </div>
      </div>
      <GuideScreenshot :image="GUIDE_IMAGES.echoes" eager />
    </section>

    <section
      v-for="(feature, index) in features"
      :key="feature.title"
      class="grid gap-8 md:gap-12 md:grid-cols-2 items-center"
      :data-test-overview-feature="feature.id">
      <div class="flex flex-col gap-3 min-w-0" :class="{ 'md:order-2': index % 2 === 1 }">
        <h2 class="text-2xl sm:text-3xl font-bold text-balance">{{ feature.title }}</h2>
        <p class="text-lg leading-relaxed">{{ feature.body }}</p>
        <div class="flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <RouterLink
            v-for="link in feature.links"
            :key="link.to"
            :to="link.to"
            class="link link-primary">
            {{ link.label }}
          </RouterLink>
        </div>
      </div>
      <GuideScreenshot :image="feature.image" class="min-w-0" :class="{ 'md:order-1': index % 2 === 1 }" />
    </section>

    <section class="flex flex-col gap-4" data-test-overview-more>
      <h2 class="text-2xl font-bold">{{ t("info.overview.alsoInApp") }}</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RouterLink
          v-for="tool in moreTools"
          :key="tool.to"
          :to="tool.to"
          class="overview__tool flex flex-col gap-1 p-4 bg-base-200 text-base-content/80 rounded-xl border border-base-content/10 hover:border-primary/60 transition-colors">
          <span class="flex items-center justify-between gap-2 font-bold text-base-content">
            {{ tool.title }}
            <GuideChevron />
          </span>
          <span class="text-sm leading-relaxed">{{ tool.body }}</span>
        </RouterLink>
      </div>
      <p class="leading-relaxed">
        <template v-for="(part, i) in accuracyParts" :key="i">
          <RouterLink v-if="part.slot === 'updates'" to="/updates" class="link link-primary">{{ t("info.overview.updates") }}</RouterLink>
          <template v-else>{{ part.text }}</template>
        </template>
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { messageParts } from "../../i18n/ui/messageParts";
import { useUiText } from "../../i18n/ui";
import { useDocumentTitle } from "../../composables/useDocumentTitle";
import { GUIDE_IMAGES } from "../../content/guides/images";
import GuideChevron from "../guides/GuideChevron.vue";
import GuideScreenshot from "../guides/GuideScreenshot.vue";

const { t } = useUiText();

useDocumentTitle(
  "Info — Wuthering Waves Calculator & Optimizer",
  "What the Wuthering Waves Calculator & Optimizer can do: damage calculator, echo optimizer, Echo Rating, convene simulator, inventory, and more.",
);

const features = computed(() => [
  {
    id: "calculator",
    title: t("info.overview.features.calculator.title"),
    body: t("info.overview.features.calculator.body"),
    image: GUIDE_IMAGES.buildScore,
    links: [
      { label: t("info.overview.openCalculator"), to: "/" },
      { label: t("info.overview.readGuide"), to: "/info/guides/calculator-basics" },
    ],
  },
  {
    id: "optimizer",
    title: t("info.overview.features.optimizer.title"),
    body: t("info.overview.features.optimizer.body"),
    image: GUIDE_IMAGES.optimizerTop5,
    links: [
      { label: t("info.overview.features.optimizer.link"), to: "/?section=optimizer" },
      { label: t("info.overview.readGuide"), to: "/info/guides/best-loadout" },
    ],
  },
  {
    id: "inventory",
    title: t("info.overview.features.inventory.title"),
    body: t("info.overview.features.inventory.body"),
    image: GUIDE_IMAGES.inventory,
    links: [
      { label: t("info.overview.features.inventory.link"), to: "/inventory" },
      { label: t("info.overview.features.inventory.link2"), to: "/info/cv-echo-rating" },
    ],
  },
  {
    id: "rotations",
    title: t("info.overview.features.rotations.title"),
    body: t("info.overview.features.rotations.body"),
    image: GUIDE_IMAGES.team,
    links: [
      { label: t("info.overview.features.rotations.link"), to: "/teams" },
      { label: t("info.overview.features.rotations.link2"), to: "/info/guides/rotations" },
    ],
  },
  {
    id: "convene",
    title: t("info.overview.features.convene.title"),
    body: t("info.overview.features.convene.body"),
    image: GUIDE_IMAGES.convene,
    links: [{ label: t("info.overview.features.convene.link"), to: "/convene" }],
  },
]);

const moreTools = computed(() => [
  { title: t("info.overview.tools.scanners.title"), body: t("info.overview.tools.scanners.body"), to: "/scanners" },
  { title: t("info.overview.tools.tuning.title"), body: t("info.overview.tools.tuning.body"), to: "/info/tuning-odds" },
  { title: t("info.overview.tools.weapons.title"), body: t("info.overview.tools.weapons.body"), to: "/?section=weapon" },
  { title: t("info.overview.tools.buildCard.title"), body: t("info.overview.tools.buildCard.body"), to: "/?section=build-card" },
]);

const accuracyParts = computed(() => messageParts((values) => t("info.overview.accuracy", values), ["updates"]));
</script>

<style scoped>
/* The global a:hover colour would tint the cards' text. */
.overview__tool:hover {
  color: inherit;
}
</style>
