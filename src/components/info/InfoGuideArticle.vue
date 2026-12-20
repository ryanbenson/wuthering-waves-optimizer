<template>
  <div v-if="guide" class="flex flex-col items-start gap-6 max-w-4xl" data-test-guide-article>
    <RouterLink to="/info/guides" class="btn btn-ghost btn-sm -ml-3" data-test-guide-all>{{ t("guides.article.back") }}</RouterLink>
    <div class="flex flex-col gap-8 w-full min-w-0">
      <header class="flex flex-col gap-3 max-w-3xl">
        <h1 class="text-3xl sm:text-4xl leading-tight font-extrabold text-base-content">{{ guide.title }}</h1>
        <p class="text-lg leading-relaxed">{{ guide.summary }}</p>
        <div v-if="guide.action" class="pt-1">
          <RouterLink :to="guide.action.to" class="btn btn-primary" data-test-guide-action>
            {{ guide.action.label }}
          </RouterLink>
        </div>
      </header>
      <GuideContent :sections="guide.sections" />
    </div>
  </div>
  <div v-else class="flex flex-col gap-3" data-test-guide-not-found>
    <h1 class="text-2xl font-bold">{{ t("guides.article.notFoundTitle") }}</h1>
    <p>
      <template v-for="(part, i) in notFoundParts" :key="i">
        <RouterLink v-if="part.slot === 'link'" to="/info/guides" class="link link-primary">{{ t("guides.article.seeAll") }}</RouterLink>
        <template v-else>{{ part.text }}</template>
      </template>
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useDocumentTitle } from "../../composables/useDocumentTitle";
import { getGuide } from "../../content/guides";
import { useGuideText } from "../../i18n/guides";
import { useUiText } from "../../i18n/ui";
import { messageParts } from "../../i18n/ui/messageParts";
import GuideContent from "../guides/GuideContent.vue";

const route = useRoute();
const { t } = useUiText();
const { guide: localizedGuide } = useGuideText();
const guide = computed(() => localizedGuide(String(route.params.slug)));
const notFoundParts = computed(() => messageParts((values) => t("guides.article.notFound", values), ["link"]));

// Page titles and descriptions stay English (ADR 0069), so they come from the English guide.
const englishGuide = computed(() => getGuide(String(route.params.slug)));
useDocumentTitle(
  () => `${englishGuide.value?.title ?? "Guides"} — Wuthering Waves Calculator & Optimizer`,
  () => englishGuide.value?.summary ?? "Guides for the Wuthering Waves Calculator & Optimizer.",
);
</script>
