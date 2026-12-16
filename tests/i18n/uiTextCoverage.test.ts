/**
 * Guards for the app's own text (#784, ADR 0069): converted components have
 * no hard-coded English, every key they use exists, and every language has
 * exactly the English messages, with the same placeholders. Each #784 PR adds
 * its components to CONVERTED.
 */
import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { CONTENT_LANGUAGES } from "../../src/i18n/contentLanguage";

const ROOT = path.resolve(__dirname, "../..");
const UI = path.join(ROOT, "src/i18n/ui");

const CONVERTED = [
  "src/components/navigation/CalculatorMobileSubNav.vue",
  "src/components/navigation/CalculatorSubNav.vue",
  "src/components/navigation/InventoryMobileSubNav.vue",
  "src/components/navigation/InventorySubNav.vue",
  "src/components/navigation/Nav.vue",
  "src/components/navigation/NavBottomBar.vue",
  "src/components/navigation/NavIcon.vue",
  "src/components/navigation/NavPhoneHeader.vue",
  "src/components/navigation/NavRail.vue",
  "src/components/navigation/NavSectionTabs.vue",
  "src/components/navigation/NavUtilityMenu.vue",
  "src/components/AppUpdateBanner.vue",
  "src/components/LanguageChooser.vue",
  "src/components/LanguageOptions.vue",
  "src/components/ThemeChooser.vue",
  "src/components/ThemeOptions.vue",
  "src/components/Settings.vue",
  "src/components/SettingsBackupRestore.vue",
  "src/components/SettingsDelete.vue",
  "src/components/SettingsExport.vue",
  "src/components/SettingsImport.vue",
  "src/components/SettingsLab.vue",
  "src/components/SettingsLabs.vue",
  "src/components/SettingsPreferences.vue",
  "src/components/SettingsWorkspace.vue",
  "src/pages/SettingsView.vue",
];

/** Text that is the same in every language: names of other products. */
const SAME_IN_EVERY_LANGUAGE = new Set(["Discord", "GitHub", "·"]);

type Messages = { [key: string]: string | Messages };

function readArea(lang: string): Record<string, Messages> {
  const dir = path.join(UI, lang);
  return Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith(".json"))
      .map((file) => [file.replace(/\.json$/, ""), JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))]),
  );
}

function flatten(messages: Messages, prefix = ""): Record<string, string> {
  return Object.entries(messages).reduce<Record<string, string>>((flat, [key, value]) => {
    const id = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? { ...flat, [id]: value } : { ...flat, ...flatten(value, id) };
  }, {});
}

const english = flatten(readArea("en"));
const placeholders = (message: string) => [...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** Text a template shows as written: text between tags and the common text attributes. */
function hardCodedText(source: string): string[] {
  const template = source.match(/<template>([\s\S]*)\n<\/template>/)?.[1] ?? "";
  const withoutComments = template.replace(/<!--[\s\S]*?-->/g, "");
  const found: string[] = [];
  for (const match of withoutComments.matchAll(/>([^<>]*)</g)) {
    const text = match[1]!.replace(/\{\{[\s\S]*?\}\}/g, "").trim();
    if (/\p{L}{2}/u.test(text) && !SAME_IN_EVERY_LANGUAGE.has(text)) found.push(text);
  }
  for (const match of withoutComments.matchAll(/\s(?:title|placeholder|aria-label|alt|label)="([^"]*)"/g)) {
    if (/\p{L}{2}/u.test(match[1]!)) found.push(match[1]!);
  }
  return found;
}

describe("app text coverage (#784)", () => {
  it.each(CONVERTED)("%s shows no hard-coded text", (file) => {
    expect(hardCodedText(fs.readFileSync(path.join(ROOT, file), "utf8"))).toEqual([]);
  });

  it.each(CONVERTED)("%s only uses keys that exist in English", (file) => {
    const source = fs.readFileSync(path.join(ROOT, file), "utf8");
    const keys = [...source.matchAll(/\b(?:t|uiText)\(\s*["']([\w.]+)["']/g)].map((m) => m[1]!);
    expect(keys.filter((key) => !(key in english))).toEqual([]);
  });

  it("never renders a message as HTML", () => {
    for (const file of CONVERTED) {
      expect(fs.readFileSync(path.join(ROOT, file), "utf8")).not.toMatch(/v-html="[^"]*\bt\(/);
    }
    for (const [key, message] of Object.entries(english)) {
      expect(message, key).not.toMatch(/<\/?[a-z][^>]*>/i);
    }
  });
});

describe.each(CONTENT_LANGUAGES.filter((lang) => lang.code !== "en").map((lang) => lang.code))("%s app text", (lang) => {
  const translated = flatten(readArea(lang));

  it("has exactly the English messages", () => {
    expect(Object.keys(translated).sort()).toEqual(Object.keys(english).sort());
  });

  it("keeps each message's placeholders and plural forms, and has no HTML", () => {
    for (const [key, message] of Object.entries(translated)) {
      expect(placeholders(message), key).toEqual(placeholders(english[key] ?? ""));
      expect(message.split(" | ").length, key).toBe((english[key] ?? "").split(" | ").length);
      expect(message.trim(), key).not.toBe("");
      expect(message, key).not.toMatch(/<\/?[a-z][^>]*>/i);
    }
  });
});
