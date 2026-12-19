import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { effectScope, nextTick } from "vue";
import { useSettingsStore } from "../../src/stores/settings";
import { useContentLanguage, useContentLanguageSync } from "../../src/composables/useContentLanguage";
import { contentLanguage, setContentLanguage } from "../../src/i18n/contentLanguage";

const settle = async () => {
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await nextTick();
};
// Loading a language is a dynamic import, so wait for it to land.
const showing = (lang: string) => vi.waitFor(() => expect(contentLanguage()).toBe(lang));

function start(languages: string[]) {
  const scope = effectScope();
  scope.run(() => useContentLanguageSync(() => languages));
  return scope;
}

describe("useContentLanguage (#783)", () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(async () => setContentLanguage("en"));

  it("picks the browser's language on the first visit, then keeps the saved choice", async () => {
    const settings = useSettingsStore();
    const scope = start(["ja-JP"]);
    await settle();
    expect((settings.config as { language?: string }).language).toBe("ja");
    await showing("ja");

    useContentLanguage().language.value = "de";
    await showing("de");
    scope.stop();

    // A later visit with another browser language keeps the choice.
    const again = start(["fr-FR"]);
    await settle();
    expect((settings.config as { language?: string }).language).toBe("de");
    again.stop();
  });

  it("shows a saved language without asking the browser", async () => {
    const settings = useSettingsStore();
    settings.addToConfig({ language: "ko" });
    const scope = start(["en"]);
    await showing("ko");
    expect((settings.config as { language?: string }).language).toBe("ko");
    scope.stop();
  });

  it("stays English for an English browser", async () => {
    const settings = useSettingsStore();
    const scope = start(["en-US"]);
    await settle();
    expect((settings.config as { language?: string }).language).toBe("en");
    expect(contentLanguage()).toBe("en");
    scope.stop();
  });

  it("ignores a saved value that isn't a supported language", async () => {
    const settings = useSettingsStore();
    settings.addToConfig({ language: "xx" });
    expect(useContentLanguage().language.value).toBe("en");
  });
});
