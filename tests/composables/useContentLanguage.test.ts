import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { effectScope, nextTick } from "vue";
import { useSettingsStore } from "../../src/stores/settings";
import { useContentLanguage, useContentLanguageSync } from "../../src/composables/useContentLanguage";
import { contentLanguage, setContentLanguage } from "../../src/i18n/contentLanguage";
import { CONTENT_LANGUAGE_LAB } from "../../src/utils/labs";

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

  it("stays English, and saves nothing, while the lab is off", async () => {
    const settings = useSettingsStore();
    settings.addToConfig({ language: "ja" });
    const scope = start(["ja-JP"]);
    await settle();
    expect(contentLanguage()).toBe("en");
    expect(useContentLanguage().active.value).toBe("en");
    scope.stop();
  });

  it("picks the browser's language the first time the lab is on, then keeps the saved choice", async () => {
    const settings = useSettingsStore();
    const scope = start(["ja-JP"]);
    settings.upsertLab({ [CONTENT_LANGUAGE_LAB]: { isEnabled: true } });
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

  it("goes back to English when the lab is turned off, keeping the saved choice", async () => {
    const settings = useSettingsStore();
    settings.upsertLab({ [CONTENT_LANGUAGE_LAB]: { isEnabled: true } });
    settings.addToConfig({ language: "ko" });
    const scope = start(["en"]);
    await showing("ko");
    settings.upsertLab({ [CONTENT_LANGUAGE_LAB]: { isEnabled: false } });
    await showing("en");
    expect((settings.config as { language?: string }).language).toBe("ko");
    scope.stop();
  });

  it("ignores a saved value that isn't a supported language", async () => {
    const settings = useSettingsStore();
    settings.upsertLab({ [CONTENT_LANGUAGE_LAB]: { isEnabled: true } });
    settings.addToConfig({ language: "xx" });
    expect(useContentLanguage().language.value).toBe("en");
  });
});
