import { describe, expect, it } from "vitest";
import { GUIDES, GUIDE_CATEGORIES, GUIDE_HUB_ENTRIES, GUIDE_START_PATH, getGuide } from "../../src/content/guides";
import { GUIDE_IMAGES } from "../../src/content/guides/images";
import { parseInline } from "../../src/content/guides/inline";
import { localizeGuide, type GuideTranslation } from "../../src/i18n/guides/localize";
import type { GuideBlock } from "../../src/content/guides/types";

// Every guide translation (#784) must cover the English exactly: same guides,
// sections, blocks and items, the same links and the same number of bold
// phrases in each piece of text, and nothing blank. localize.ts falls back to
// English for anything that doesn't fit, so this is what keeps a language whole.
const files = import.meta.glob<GuideTranslation>("../../src/i18n/guides/*.json", { eager: true, import: "default" });
const LANGUAGES = ["de", "es", "fr", "ja", "ko", "zh-Hans", "zh-Hant"];

function englishBlock(block: GuideBlock): unknown {
  if (block.type === "text" || block.type === "note") return { text: block.text };
  if (block.type === "list") return { items: block.items };
  if (block.type === "image") return block.caption !== undefined ? { caption: block.caption } : {};
  if (block.type === "steps") {
    return {
      items: block.items.map((item) => ({
        title: item.title,
        ...(item.text !== undefined ? { text: item.text } : {}),
        ...(item.points ? { points: item.points } : {}),
      })),
    };
  }
  return { items: block.items.map((item) => ({ title: item.title, text: item.text })) };
}

function english(): GuideTranslation {
  const entries: NonNullable<GuideTranslation["entries"]> = {};
  for (const entry of [...GUIDE_HUB_ENTRIES, ...GUIDE_START_PATH]) {
    if (!/^\/info\/guides\/[^#/]+$/.test(entry.to)) entries[entry.to] = { title: entry.title, summary: entry.summary };
  }
  return {
    categories: Object.fromEntries(GUIDE_CATEGORIES.map((category) => [category.id, category.label])),
    entries,
    images: Object.fromEntries(Object.values(GUIDE_IMAGES).map((image) => [image.file, image.alt])),
    guides: Object.fromEntries(
      GUIDES.map((guide) => [
        guide.slug,
        {
          title: guide.title,
          summary: guide.summary,
          ...(guide.action ? { action: guide.action.label } : {}),
          sections: Object.fromEntries(
            guide.sections.map((section) => [section.id, { heading: section.heading, blocks: section.blocks.map(englishBlock) }]),
          ),
        },
      ]),
    ),
  } as GuideTranslation;
}

const links = (text: string) => parseInline(text).flatMap((token) => (token.kind === "link" ? [token.to] : []));
const bolds = (text: string) => parseInline(text).filter((token) => token.kind === "bold").length;

/** Problems with `translated` against `source`, by path. */
function compare(source: unknown, translated: unknown, path: string, problems: string[]) {
  if (typeof source === "string") {
    if (typeof translated !== "string" || !translated.trim()) return void problems.push(`${path}: missing`);
    if (links(translated).join(" ") !== links(source).join(" ")) problems.push(`${path}: links ${links(translated)} ≠ ${links(source)}`);
    if (bolds(translated) !== bolds(source)) problems.push(`${path}: ${bolds(translated)} bold ≠ ${bolds(source)}`);
    return;
  }
  if (Array.isArray(source)) {
    if (!Array.isArray(translated) || translated.length !== source.length) return void problems.push(`${path}: length`);
    source.forEach((item, index) => compare(item, translated[index], `${path}[${index}]`, problems));
    return;
  }
  const s = source as Record<string, unknown>;
  const t = (translated ?? {}) as Record<string, unknown>;
  if (translated === undefined || typeof translated !== "object") return void problems.push(`${path}: missing`);
  for (const key of Object.keys(s)) compare(s[key], t[key], `${path}.${key}`, problems);
  for (const key of Object.keys(t)) if (!(key in s)) problems.push(`${path}.${key}: not in English`);
}

describe("guide translations (#784)", () => {
  it("has a file for every language and none for English", () => {
    expect(Object.keys(files).map((file) => file.split("/").pop()).sort()).toEqual(LANGUAGES.map((lang) => `${lang}.json`).sort());
  });

  it.each(LANGUAGES)("%s matches the English guides exactly", (lang) => {
    const problems: string[] = [];
    compare(english(), files[`../../src/i18n/guides/${lang}.json`], lang, problems);
    expect(problems).toEqual([]);
  });

  it("lays a translation over the English and keeps the English for anything missing", () => {
    const english = getGuide("minimum-stats")!;
    const shown = localizeGuide(english, {
      guides: { "minimum-stats": { title: "最低ステータスの使い方", sections: { what: { blocks: [{ text: "訳" }] } } } },
    });
    expect(shown.title).toBe("最低ステータスの使い方");
    expect(shown.summary).toBe(english.summary);
    // A block list shaped differently from the English is ignored, not misplaced.
    expect(shown.sections[0].blocks).toEqual(english.sections[0].blocks);
    expect(shown.action?.to).toBe(english.action?.to);
  });
});
