import type { Guide, GuideBlock, GuideCategoryId, GuideHubEntry, GuideImage, GuideSection } from "../../content/guides/types";

/**
 * A guide translation (#784, ADR 0069): the guides' text in one language,
 * shaped like the English in src/content/guides/ so it can be laid over it.
 * Guides by slug, sections by id, blocks by position. Anything missing, blank
 * or shaped differently shows the English, so a translation never hides text.
 * Screenshots stay English; only their alt text and captions are translated.
 */
export type GuideBlockText =
  | { text: string }
  | { items: string[] }
  | { items: { title: string; text?: string; points?: string[] }[] }
  | { caption?: string }
  | Record<string, never>;

export interface GuideTranslation {
  categories?: Partial<Record<GuideCategoryId, string>>;
  /** Hub entries that link to a page, and the "New here?" path, by link. */
  entries?: Record<string, { title?: string; summary?: string }>;
  /** Screenshot alt text, by file name. */
  images?: Record<string, string>;
  guides?: Record<
    string,
    {
      title?: string;
      summary?: string;
      action?: string;
      sections?: Record<string, { heading?: string; blocks?: GuideBlockText[] }>;
    }
  >;
}

function pick(translated: unknown, english: string): string {
  return typeof translated === "string" && translated.trim() ? translated : english;
}

function pickList(translated: unknown, english: string[]): string[] {
  if (!Array.isArray(translated) || translated.length !== english.length) return english;
  return english.map((item, index) => pick(translated[index], item));
}

function localizeBlock(block: GuideBlock, text: GuideBlockText | undefined, images: GuideTranslation["images"]): GuideBlock {
  const t = (text ?? {}) as Record<string, unknown>;
  switch (block.type) {
    case "text":
    case "note":
      return { ...block, text: pick(t.text, block.text) };
    case "list":
      return { ...block, items: pickList(t.items, block.items) };
    case "image":
      return {
        ...block,
        image: localizeImage(block.image, images),
        ...(block.caption !== undefined ? { caption: pick(t.caption, block.caption) } : {}),
      };
    case "steps": {
      const items = Array.isArray(t.items) && t.items.length === block.items.length ? (t.items as Record<string, unknown>[]) : [];
      return {
        ...block,
        items: block.items.map((item, index) => {
          const tr = items[index] ?? {};
          return {
            ...item,
            title: pick(tr.title, item.title),
            ...(item.text !== undefined ? { text: pick(tr.text, item.text) } : {}),
            ...(item.points ? { points: pickList(tr.points, item.points) } : {}),
          };
        }),
      };
    }
    case "keyed": {
      const items = Array.isArray(t.items) && t.items.length === block.items.length ? (t.items as Record<string, unknown>[]) : [];
      return {
        ...block,
        items: block.items.map((item, index) => ({
          title: pick(items[index]?.title, item.title),
          text: pick(items[index]?.text, item.text),
        })),
      };
    }
  }
}

export function localizeImage<T extends GuideImage>(image: T, images: GuideTranslation["images"]): T {
  return { ...image, alt: pick(images?.[image.file], image.alt) };
}

export function localizeGuide(guide: Guide, translation: GuideTranslation | undefined): Guide {
  const tr = translation?.guides?.[guide.slug];
  if (!translation) return guide;
  return {
    ...guide,
    title: pick(tr?.title, guide.title),
    summary: pick(tr?.summary, guide.summary),
    ...(guide.action ? { action: { ...guide.action, label: pick(tr?.action, guide.action.label) } } : {}),
    sections: guide.sections.map((section): GuideSection => {
      const s = tr?.sections?.[section.id];
      const blocks = Array.isArray(s?.blocks) && s.blocks.length === section.blocks.length ? s.blocks : [];
      return {
        ...section,
        heading: pick(s?.heading, section.heading),
        blocks: section.blocks.map((block, index) => localizeBlock(block, blocks[index], translation.images)),
      };
    }),
  };
}

export function localizeEntry<T extends { title: string; summary: string; to: string }>(
  entry: T,
  translation: GuideTranslation | undefined,
): T {
  const tr = translation?.entries?.[entry.to];
  return { ...entry, title: pick(tr?.title, entry.title), summary: pick(tr?.summary, entry.summary) };
}

export function localizeCategory(id: GuideCategoryId, english: string, translation: GuideTranslation | undefined): string {
  return pick(translation?.categories?.[id], english);
}

export type { GuideHubEntry };
