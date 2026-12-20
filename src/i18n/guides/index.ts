import { computed, shallowRef, watch } from "vue";
import { contentLanguage, type ContentLanguage } from "../contentLanguage";
import {
  GUIDES,
  GUIDE_CATEGORIES,
  GUIDE_HUB_ENTRIES,
  GUIDE_START_PATH,
  getGuide,
  searchGuideEntries,
  type Guide,
  type GuideHubEntry,
} from "../../content/guides";
import type { GuideImage } from "../../content/guides/types";
import { localizeCategory, localizeEntry, localizeGuide, localizeImage, type GuideTranslation } from "./localize";

export type { GuideTranslation } from "./localize";

/**
 * The guides in the chosen language (#784). Each language's translation is its
 * own lazy chunk, loaded the first time it's shown; until then, and for
 * anything it lacks, the English shows. Display only, like the rest of
 * src/i18n/: links, slugs and screenshots are the English ones.
 */
const loaders = import.meta.glob<GuideTranslation>("./*.json", { import: "default" });
const loaded = shallowRef<Partial<Record<ContentLanguage, GuideTranslation>>>({});

async function load(lang: ContentLanguage): Promise<void> {
  if (lang === "en" || loaded.value[lang]) return;
  const loader = loaders[`./${lang}.json`];
  if (!loader) return;
  const translation = await loader();
  loaded.value = { ...loaded.value, [lang]: translation };
}

export function useGuideText() {
  watch(() => contentLanguage(), (lang) => void load(lang), { immediate: true });
  const translation = computed(() => loaded.value[contentLanguage()]);

  const guides = computed<Guide[]>(() => GUIDES.map((guide) => localizeGuide(guide, translation.value)));

  function guide(slug: string): Guide | undefined {
    const english = getGuide(slug);
    return english && localizeGuide(english, translation.value);
  }

  /** A link's title and summary: the translation's own entry, else the article it opens, else English. */
  function entry<T extends { title: string; summary: string; to: string }>(english: T): T {
    if (translation.value?.entries?.[english.to]) return localizeEntry(english, translation.value);
    const slug = /^\/info\/guides\/([^#/]+)$/.exec(english.to)?.[1];
    const article = slug ? guide(slug) : undefined;
    return article ? { ...english, title: article.title, summary: article.summary } : english;
  }

  const hubEntries = computed<GuideHubEntry[]>(() => GUIDE_HUB_ENTRIES.map(entry));
  const startPath = computed(() =>
    GUIDE_START_PATH.map((step) => ({
      ...entry(step),
      image: localizeImage(step.image, translation.value?.images),
    })),
  );
  const categories = computed(() =>
    GUIDE_CATEGORIES.map((category) => ({ ...category, label: localizeCategory(category.id, category.label, translation.value) })),
  );

  /** Search finds the chosen language's text or the English, and shows the chosen language's entries. */
  function search(query: string): GuideHubEntry[] {
    const found = new Set([
      ...searchGuideEntries(query, hubEntries.value, guides.value).map((entry) => entry.to),
      ...searchGuideEntries(query).map((entry) => entry.to),
    ]);
    return hubEntries.value.filter((entry) => found.has(entry.to));
  }

  function image<T extends GuideImage>(english: T): T {
    return localizeImage(english, translation.value?.images);
  }

  return { guides, guide, hubEntries, startPath, categories, search, image };
}
