// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { effectScope } from "vue";
import { buildCharacterCalculationContext, type TeamEnemyConfig } from "../../src/calculator/buildCharacterContext";
import { resolveRotationActionToAttackData } from "../../src/calculator/resolveRotationAction";
import { calcDamages } from "../../src/calculator/attacks";
import { useSettingsStore } from "../../src/stores/settings";
import { useCharacterStore } from "../../src/stores/character";
import { useContentLanguageSync } from "../../src/composables/useContentLanguage";
import { CONTENT_LANGUAGES, contentLanguage, setContentLanguage } from "../../src/i18n/contentLanguage";
import { getExportData } from "../../src/utils/settingsBackup";
import {
  echoesTextFilePath,
  isSafeHtml,
  kitFilePath,
  readOverrides,
  setsTextFilePath,
  weaponsTextFilePath,
} from "../../cli/lib/contentText";
import {
  loadCharacterLocalKeys,
  loadLocalEchoTexts,
  loadLocalSetBonuses,
  loadLocalWeaponTexts,
  localEchoKeys,
  localEnemyNames,
  localSetKeys,
  localWeaponKeys,
} from "../../cli/commands/backfillText";

const root = path.resolve(__dirname, "../..");
const contentDir = path.join(root, "src/i18n/content");
const OTHER_LANGUAGES = CONTENT_LANGUAGES.map((l) => l.code).filter((code) => code !== "en");

afterEach(async () => {
  await setContentLanguage("en");
  localStorage.clear();
});

describe("generated game text (#783)", () => {
  const characterKeys = new Set(
    fs.readdirSync(path.join(root, "src/characters"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name),
  );
  const appKeys: Record<string, Set<string>> = {
    characters: characterKeys,
    weapons: localWeaponKeys(),
    echoes: localEchoKeys(),
    sets: localSetKeys(),
    enemies: new Set(localEnemyNames().keys()),
  };

  it.each(OTHER_LANGUAGES)("%s: every name belongs to something the app has, and none is blank", (lang) => {
    const names = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "names.json"), "utf8")) as Record<string, Record<string, string>>;
    expect(Object.keys(names).sort()).toEqual(["characters", "echoes", "enemies", "sets", "weapons"]);
    for (const [area, entries] of Object.entries(names)) {
      for (const [key, name] of Object.entries(entries)) {
        expect(appKeys[area]!.has(key), `${lang} ${area}.${key}`).toBe(true);
        expect(name.trim(), `${lang} ${area}.${key}`).not.toBe("");
      }
    }
  });

  it.each(OTHER_LANGUAGES)("%s: kit files are only for character folders", (lang) => {
    for (const file of fs.readdirSync(path.join(contentDir, lang, "characters"))) {
      expect(characterKeys.has(path.basename(file, ".json")), file).toBe(true);
    }
  });

  it.each(OTHER_LANGUAGES)("%s: kit text never holds markup that could run script (it's rendered as HTML)", (lang) => {
    for (const file of fs.readdirSync(path.join(contentDir, lang, "characters"))) {
      const kit = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "characters", file), "utf8"));
      const html = [
        ...Object.values(kit.skills ?? {}).map((s: { description: string }) => s.description),
        ...Object.values(kit.chains ?? {}).flatMap((c: { name?: string; details?: string }) => [c.name, c.details].filter((text) => text !== undefined)),
        ...Object.values(kit.buffs ?? {}).flatMap((b: { name?: string; details?: string }) => [b.name, b.details].filter((text) => text !== undefined)),
        ...Object.values(kit.teamBuffs ?? {}).flatMap((b: { name?: string; details?: string }) => [b.name, b.details].filter((text) => text !== undefined)),
      ];
      for (const text of html) expect(isSafeHtml(text), `${lang}/${file}`).toBe(true);
    }
  });

  it.each(OTHER_LANGUAGES)("%s: weapon and set text belongs to weapons and toggles the app has, and is safe HTML (PR 3c)", async (lang) => {
    const [weapons, sets] = await Promise.all([loadLocalWeaponTexts(), loadLocalSetBonuses()]);
    const weaponPassiveKeys = new Map(weapons.map((w) => [w.key, new Set(w.passives.map((p) => p.key))]));
    const setPassiveKeys = new Set(sets.flatMap((s) => s.passives.map((p) => p.key)));
    const weaponsText = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "weapons.json"), "utf8"));
    const setsText = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "sets.json"), "utf8"));
    for (const [key, info] of Object.entries(weaponsText.weapons as Record<string, { description?: string; passiveName?: string }>)) {
      expect(appKeys.weapons!.has(key), `${lang} weapons.${key}`).toBe(true);
      expect(isSafeHtml(`${info.description ?? ""}${info.passiveName ?? ""}`), `${lang} weapons.${key}`).toBe(true);
    }
    for (const [weaponKey, toggles] of Object.entries(weaponsText.passives as Record<string, Record<string, string>>)) {
      for (const [key, text] of Object.entries(toggles)) {
        expect(weaponPassiveKeys.get(weaponKey)?.has(key), `${lang} weapon passive ${weaponKey}.${key}`).toBe(true);
        expect(isSafeHtml(text) && text.trim() !== "", `${lang} weapon passive ${weaponKey}.${key}`).toBe(true);
      }
    }
    for (const [key, text] of Object.entries(setsText.passives as Record<string, string>)) {
      expect(setPassiveKeys.has(key), `${lang} set passive ${key}`).toBe(true);
      expect(isSafeHtml(text) && text.trim() !== "", `${lang} set passive ${key}`).toBe(true);
    }
  });

  // Whether the keys are real is covered by the tests of the generated files, which hold every override.
  it.each(OTHER_LANGUAGES)("%s: every override is in the generated files (#860, #858)", async (lang) => {
    const overrides = readOverrides(lang);
    const read = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));
    const hint = `${lang}: run \`npm run cli -- backfill overrides\``;
    for (const [area, file] of [
      ["weapons", weaponsTextFilePath(lang)],
      ["sets", setsTextFilePath(lang)],
      ["echoes", echoesTextFilePath(lang)],
    ] as const) {
      if (overrides[area]) expect(read(file), hint).toMatchObject(overrides[area]);
    }
    for (const [character, text] of Object.entries(overrides.characters ?? {})) {
      expect(read(kitFilePath(lang, character)), hint).toMatchObject(text);
      const known = await loadCharacterLocalKeys(character);
      for (const key of Object.keys(text.attacks ?? {})) {
        const labels = new Set(known.attacks.filter((attack) => attack.key === key).map((attack) => attack.label));
        expect(labels.size, `${lang} ${character} attack ${key}`).toBe(1);
      }
      for (const key of Object.keys(text.chains ?? {})) expect(known.chains.has(key), `${lang} ${character} sequence ${key}`).toBe(true);
      for (const key of Object.keys(text.buffs ?? {})) expect(known.buffs.has(key), `${lang} ${character} buff ${key}`).toBe(true);
    }
    for (const name of [
      ...Object.values(overrides.attackNames ?? {}),
      ...Object.values(overrides.characters ?? {}).flatMap((text) => Object.values(text.attacks ?? {})),
    ]) {
      expect(name.trim() !== "" && isSafeHtml(name), `${lang} ${name}`).toBe(true);
    }
  }, 30_000); // loads every overridden character

  it.each(OTHER_LANGUAGES)("%s: echo text belongs to echoes and buffs the app has, and is safe HTML (PR 3d)", async (lang) => {
    const echoes = new Map((await loadLocalEchoTexts()).map((e) => [e.key, new Set(e.buffs.map((b) => b.key))]));
    const text = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "echoes.json"), "utf8")) as Record<string, { details?: string; buffs?: Record<string, string> }>;
    for (const [key, entry] of Object.entries(text)) {
      expect(echoes.has(key), `${lang} echoes.${key}`).toBe(true);
      if (entry.details !== undefined) expect(isSafeHtml(entry.details) && entry.details.trim() !== "", `${lang} echoes.${key}`).toBe(true);
      for (const [buff, html] of Object.entries(entry.buffs ?? {})) {
        expect(echoes.get(key)!.has(buff), `${lang} echoes.${key}.${buff}`).toBe(true);
        expect(isSafeHtml(html) && html.trim() !== "", `${lang} echoes.${key}.${buff}`).toBe(true);
      }
    }
  });

  it.each(OTHER_LANGUAGES)("%s: team buff text belongs to team buffs the app has (PR 3e)", async (lang) => {
    const { buffsByCharacter, allEchoBuffs, allWeaponTeamBuffs } = await import("../../src/buffs/index");
    const keysOf = (list: Array<{ key: string }> | undefined) => new Set((list ?? []).map((b) => b.key));
    for (const file of fs.readdirSync(path.join(contentDir, lang, "characters"))) {
      const character = path.basename(file, ".json");
      // Lucielle is held back from 4.0, so her buffs are commented out. Remove this when she's released.
      if (character === "Lucielle") continue;
      const kit = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "characters", file), "utf8"));
      const own = keysOf((buffsByCharacter as Record<string, Array<{ key: string }>>)[character]);
      for (const key of Object.keys(kit.teamBuffs ?? {})) expect(own.has(key), `${lang} ${character} team buff ${key}`).toBe(true);
    }
    const echoBuffKeys = keysOf(allEchoBuffs);
    const echoes = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "echoes.json"), "utf8")) as Record<string, { teamBuff?: string }>;
    for (const [key, entry] of Object.entries(echoes)) {
      if (entry.teamBuff !== undefined) expect(echoBuffKeys.has(key) && isSafeHtml(entry.teamBuff), `${lang} echo team buff ${key}`).toBe(true);
    }
    const sets = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "sets.json"), "utf8"));
    for (const [key, html] of Object.entries((sets.teamBuffs ?? {}) as Record<string, string>)) {
      expect(echoBuffKeys.has(key) && isSafeHtml(html), `${lang} set team buff ${key}`).toBe(true);
    }
    const weaponBuffKeys = keysOf(allWeaponTeamBuffs as Array<{ key: string }>);
    const weapons = JSON.parse(fs.readFileSync(path.join(contentDir, lang, "weapons.json"), "utf8"));
    for (const [weaponKey, buffs] of Object.entries((weapons.teamBuffs ?? {}) as Record<string, Record<string, string>>)) {
      // Meow (Lucielle's signature) is held back from 4.0, so its team buff is commented out. Remove this when she's released.
      if (weaponKey === "Meow") continue;
      for (const [key, html] of Object.entries(buffs)) {
        expect(weaponBuffKeys.has(key) && isSafeHtml(html), `${lang} weapon team buff ${weaponKey}.${key}`).toBe(true);
      }
    }
  });

  it("team buff keys are unique within each lookup (PR 3e)", async () => {
    const { allEchoBuffs, allWeaponTeamBuffs } = await import("../../src/buffs/index");
    const dupes = (keys: string[]) => keys.filter((key, i) => keys.indexOf(key) !== i);
    expect(dupes((allEchoBuffs as Array<{ key: string }>).map((b) => b.key))).toEqual([]);
    expect(dupes((allWeaponTeamBuffs as Array<{ key: string }>).map((b) => b.key))).toEqual([]);
  });

  it("set passive keys are unique, since set text is looked up by passive key alone (PR 3c)", async () => {
    const setKeys = (await loadLocalSetBonuses()).flatMap((s) => s.passives.map((p) => p.key));
    const duplicates = setKeys.filter((key, i) => setKeys.indexOf(key) !== i);
    expect(duplicates).toEqual([]);
  });

  it("stays out of the calculator and the workers, which use keys only", () => {
    const files = fs.globSync("src/{calculator,workers}/**/*.ts", { cwd: root });
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      expect(fs.readFileSync(path.join(root, file), "utf8"), file).not.toMatch(/i18n\//);
    }
  });
});

describe("switching language never touches saved data (#783)", () => {
  it("leaves builds and the export identical", async () => {
    setActivePinia(createPinia());
    localStorage.setItem("character", JSON.stringify({
      // Set bonus labels are saved as English text; only the screen translates them (PR 3a).
      characters: { Carlotta: { weapon: "TheLastDance", level: "90", echoSetBonus: { setBonusOne: "Celestial Light 5 Set", setBonusTwo: "Freezing Frost 2 Set" } } },
    }));
    localStorage.setItem("inventory", JSON.stringify({ echoes: [{ echoId: "e1", echo: "SentryConstruct" }] }));
    localStorage.setItem("teamRotations", JSON.stringify({ rotations: [] }));
    const characterStore = useCharacterStore();
    const before = { export: JSON.stringify(getExportData()), state: JSON.stringify(characterStore.$state) };

    const settings = useSettingsStore();
    const scope = effectScope();
    scope.run(() => useContentLanguageSync(() => ["ja"]));
    for (const lang of OTHER_LANGUAGES) {
      settings.addToConfig({ language: lang });
      await vi.waitFor(() => expect(contentLanguage()).toBe(lang));
      expect(JSON.stringify(getExportData())).toBe(before.export);
      expect(JSON.stringify(characterStore.$state)).toBe(before.state);
      expect(before.export).toContain("Celestial Light 5 Set");
    }
    scope.stop();
  });
});

describe("damage is the same in every language (#783)", () => {
  const enemy: TeamEnemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };

  async function carlottaSkill() {
    const built = await buildCharacterCalculationContext("Carlotta", { Carlotta: { weapon: "TheLastDance" } }, enemy);
    const attack = resolveRotationActionToAttackData(
      { id: "a1", order: 0, count: 1, type: "skill", key: "ChromaticSplendorDMG" },
      built.chosenChar,
      built.characterLevel,
    );
    built.context.rotationsList = [{ id: "r1", name: "r1", duration: 10, order: 0, attacks: [attack] }];
    return calcDamages(built.context).rotations[0].attacks[0].damage;
  }

  it("gives identical numbers with any language showing", async () => {
    const english = JSON.stringify(await carlottaSkill());
    expect(english).toMatch(/\d/);
    for (const lang of OTHER_LANGUAGES) {
      await setContentLanguage(lang);
      expect(JSON.stringify(await carlottaSkill()), lang).toBe(english);
    }
  });
});
