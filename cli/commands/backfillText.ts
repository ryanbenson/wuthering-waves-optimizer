/**
 * `backfill text`: fetches every supported language and writes the game text
 * files under src/i18n/content/<lang>/ (#783, ADR 0068): display names for
 * characters, weapons, echoes, echo sets and enemies, and each character's
 * kit text. English isn't written: it stays in the content files.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import {
  CONTENT_LANGUAGES,
  fetchCharacterDetail,
  fetchCharacterList,
  fetchEchoList,
  fetchMonsterList,
  fetchEchoDetail,
  fetchWeaponDetail,
  fetchWeaponList,
  type ApiCharacterListItem,
  type ContentLanguage,
} from "../lib/api.js";
import { getCharacterFolderKeys, resolveCharacterIds, sleep } from "../lib/characterIds.js";
import { echoIdsByKey } from "../lib/echoValues.js";
import { toCharacterKey, toEchoKey } from "../lib/naming.js";
import {
  applyKitOverrides,
  buildCharacterKitText,
  buildEchoText,
  echoesTextFilePath,
  type EchoesText,
  type LocalEchoText,
  buildSetsText,
  buildWeaponText,
  setsTextFilePath,
  weaponsTextFilePath,
  type LocalSetBonus,
  type LocalWeaponText,
  type SetsText,
  type WeaponsText,
  characterNames,
  echoNames,
  enemyNames,
  kitFilePath,
  mergeText,
  readNames,
  readOverrides,
  setNames,
  stableJson,
  weaponNames,
  writeIfChanged,
  writeNamesArea,
  type CharacterLocalKeys,
} from "../lib/contentText.js";
import { withSpinner } from "../lib/progress.js";
import { printReviewChecklist } from "../lib/reviewNotices.js";
import { SKILL_TYPE_TO_EXPORT } from "../lib/skillAttacks.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../..");
const srcDir = path.join(projectRoot, "src");

/** Pause between detail requests, as `backfill icons` does, to go easy on the API. */
const REQUEST_GAP_MS = 150;

const KIT_EXPORTS = [...Object.values(SKILL_TYPE_TO_EXPORT), "tuneBreakAttacks"];

/** The attack, sequence and buff keys a character's data has, read from its own module. */
export async function loadCharacterLocalKeys(characterKey: string): Promise<CharacterLocalKeys> {
  const indexPath = path.join(srcDir, "characters", characterKey, "index.ts");
  const mod = await import(`${pathToFileURL(indexPath).href}?t=${Date.now()}`);
  const data = mod.getData() as Record<string, unknown>;
  const keys: CharacterLocalKeys = { skills: new Set(), attacks: [], chains: new Set(), buffs: new Set() };
  type Attack = { key?: string; label?: string; talents?: Record<string, string> };
  for (const exportName of KIT_EXPORTS) {
    const group = data[exportName] as { attacks?: Attack[] } | undefined;
    if (!group) continue;
    keys.skills.add(exportName);
    for (const attack of group.attacks ?? []) {
      if (!attack.key) continue;
      keys.attacks.push({ group: exportName, key: attack.key, label: attack.label ?? "", talent1: attack.talents?.["1"] });
    }
  }
  type Entry = { key?: string; name?: string; details?: string };
  keys.chainTexts = new Map();
  keys.buffTexts = new Map();
  for (const node of (data.resonanceChains as Entry[] | undefined) ?? []) {
    if (!node.key) continue;
    keys.chains.add(node.key);
    keys.chainTexts.set(node.key, { name: node.name ?? "", details: node.details ?? "" });
  }
  for (const buff of (data.buffs as Entry[] | undefined) ?? []) {
    if (!buff.key) continue;
    keys.buffs.add(buff.key);
    keys.buffTexts.set(buff.key, { name: buff.name ?? "", details: buff.details ?? "" });
  }
  keys.teamBuffTexts = new Map();
  for (const buff of (await loadTeamBuffs()).byCharacter[characterKey] ?? []) {
    if (buff.key && buff.details) keys.teamBuffTexts.set(buff.key, { name: buff.name ?? "", details: buff.details });
  }
  return keys;
}

type TeamBuffEntry = { key?: string; name?: string; details?: string; imageUrl?: string };

/** The team buffs (src/buffs/index.ts): by character, and the echo and weapon ones. */
export async function loadTeamBuffs(): Promise<{
  byCharacter: Record<string, TeamBuffEntry[]>;
  echoes: TeamBuffEntry[];
  weapons: TeamBuffEntry[];
}> {
  const mod = await import(pathToFileURL(path.join(srcDir, "buffs/index.ts")).href);
  return { byCharacter: mod.buffsByCharacter, echoes: mod.allEchoBuffs, weapons: mod.allWeaponTeamBuffs };
}

/** A weapon team buff's weapon: its picture's file name is the weapon key. */
export function teamBuffWeaponKey(buff: TeamBuffEntry): string | undefined {
  return buff.imageUrl?.split("/").pop()?.replace(/\.[a-z]+$/i, "");
}

function read(relative: string): string {
  return fs.readFileSync(path.join(srcDir, relative), "utf8");
}

export function localWeaponKeys(): Set<string> {
  return new Set(
    fs.globSync("weapons/*/*.ts", { cwd: srcDir }).map((file) => path.basename(file, ".ts")),
  );
}

export function localEchoKeys(): Set<string> {
  return new Set([...read("echoes/index.ts").matchAll(/^ {2}\w+: \{\n {4}key: "(\w+)",/gm)].map((m) => m[1]!));
}

export function localSetKeys(): Set<string> {
  const keys = new Set<string>();
  for (const match of read("echoes/index.ts").matchAll(/sets: \[([^\]]*)\]/g)) {
    for (const key of match[1]!.matchAll(/"(\w+)"/g)) keys.add(key[1]!);
  }
  return keys;
}

/** Enemy key → English name, from src/enemies/index.ts. */
export function localEnemyNames(): Map<string, string> {
  return new Map(
    [...read("enemies/index.ts").matchAll(/^ {2}(\w+): \{\n {4}imageUrl:[^\n]*\n {4}name: "([^"]*)",/gm)].map(
      (m) => [m[1]!, m[2]!] as [string, string],
    ),
  );
}

/** Each weapon's flavor text, passive name and passive toggles, read from its own module. */
export async function loadLocalWeaponTexts(): Promise<LocalWeaponText[]> {
  const texts: LocalWeaponText[] = [];
  for (const file of fs.globSync("weapons/*/*.ts", { cwd: srcDir })) {
    const mod = await import(pathToFileURL(path.join(srcDir, file)).href);
    if (typeof mod.getWeapon !== "function") continue;
    const info = (await mod.getWeapon())?.info as
      | { description?: string; passiveName?: string; passiveData?: Array<{ key?: string; details?: string }> }
      | undefined;
    if (!info) continue;
    texts.push({
      key: path.basename(file, ".ts"),
      description: info.description,
      passiveName: info.passiveName,
      passives: (info.passiveData ?? []).flatMap((p) => (p.key && p.details ? [{ key: p.key, details: p.details }] : [])),
    });
  }
  const teamBuffs = (await loadTeamBuffs()).weapons;
  for (const text of texts) {
    const own = teamBuffs.filter((buff) => buff.key && buff.details && teamBuffWeaponKey(buff) === text.key);
    if (own.length) text.teamBuffs = own.map((buff) => ({ key: buff.key!, details: buff.details! }));
  }
  return texts;
}

/** Every set bonus ("Frosty Resolve 5 Set") with its English text and toggles, from src/echoes/sets.ts. */
export async function loadLocalSetBonuses(): Promise<LocalSetBonus[]> {
  const mod = await import(pathToFileURL(path.join(srcDir, "echoes/sets.ts")).href);
  const effects = mod.setBonusEffectsTwo as Record<string, { details?: string; passives?: Array<{ key?: string; details?: string }> }>;
  return Object.entries(effects).map(([label, entry]) => ({
    label,
    details: entry.details ?? "",
    passives: (entry.passives ?? []).flatMap((p) => (p.key && p.details ? [{ key: p.key, details: p.details }] : [])),
  }));
}

/**
 * Weapon passive and echo set effect text in every language (#783 PR 3c):
 * one weapon detail request per weapon and language. Returns what changed
 * and the toggles left in English.
 */
export async function refreshPassiveText(
  options: { weaponKey?: string; setsOnly?: boolean } = {},
): Promise<{ changed: string[]; unmatched: string[] }> {
  const changed: string[] = [];
  const unmatched = new Set<string>();
  const locals = options.setsOnly
    ? []
    : (await loadLocalWeaponTexts()).filter((w) => !options.weaponKey || w.key === options.weaponKey);
  const byKey = new Map(locals.map((w) => [w.key.toLowerCase(), w]));
  const ids = new Map<string, number>();
  for (const entry of locals.length ? await fetchWeaponList() : []) {
    const local = byKey.get(toCharacterKey(entry.Name).toLowerCase());
    if (local && !ids.has(local.key)) ids.set(local.key, entry.Id);
  }
  const enDetails = new Map<string, Awaited<ReturnType<typeof fetchWeaponDetail>>>();
  for (const [key, id] of ids) {
    enDetails.set(key, await fetchWeaponDetail(id));
    await sleep(REQUEST_GAP_MS);
  }
  const setLocals = options.weaponKey ? [] : await loadLocalSetBonuses();
  // Echo team buffs not named after an echo are set buffs.
  const echoKeys = new Set((await loadLocalEchoTexts()).map((echo) => echo.key));
  const setTeamBuffs = options.weaponKey
    ? []
    : (await loadTeamBuffs()).echoes.flatMap((buff) =>
        buff.key && buff.details && !echoKeys.has(buff.key) ? [{ key: buff.key, name: buff.name ?? "", details: buff.details }] : [],
      );
  const enEchoes = options.weaponKey ? [] : await fetchEchoList();
  for (const lang of CONTENT_LANGUAGES) {
    const file = weaponsTextFilePath(lang);
    const current: WeaponsText = fs.existsSync(file)
      ? (JSON.parse(fs.readFileSync(file, "utf8")) as WeaponsText)
      : { weapons: {}, passives: {} };
    // One weapon (or none) keeps the rest of the file; a full run rewrites it.
    const partial = options.weaponKey || options.setsOnly;
    const next: WeaponsText = partial
      ? { weapons: { ...current.weapons }, passives: { ...current.passives }, teamBuffs: { ...current.teamBuffs } }
      : { weapons: {}, passives: {}, teamBuffs: {} };
    for (const local of locals) {
      const id = ids.get(local.key);
      const en = enDetails.get(local.key);
      if (id === undefined || !en) {
        unmatched.add(`${local.key} (no API weapon)`);
        continue;
      }
      const other = await fetchWeaponDetail(id, { lang });
      await sleep(REQUEST_GAP_MS);
      const built = buildWeaponText(local, en, other);
      delete next.weapons[local.key];
      delete next.passives[local.key];
      delete next.teamBuffs![local.key];
      if (built.weapon.description || built.weapon.passiveName) next.weapons[local.key] = built.weapon;
      if (Object.keys(built.passives).length) next.passives[local.key] = built.passives;
      if (Object.keys(built.teamBuffs).length) next.teamBuffs![local.key] = built.teamBuffs;
      for (const key of built.unmatched) unmatched.add(`${local.key}: ${key}`);
    }
    if (!Object.keys(next.teamBuffs ?? {}).length) delete next.teamBuffs;
    if (!options.setsOnly && writeIfChanged(file, stableJson(mergeText(next, readOverrides(lang).weapons)))) changed.push(`${lang}/weapons.json`);

    if (!options.weaponKey) {
      const sets = buildSetsText(setLocals, enEchoes, await fetchEchoList({ lang }), setTeamBuffs);
      for (const key of sets.unmatched) unmatched.add(`set: ${key}`);
      const text: SetsText = { passives: sets.passives };
      if (Object.keys(sets.teamBuffs).length) text.teamBuffs = sets.teamBuffs;
      if (writeIfChanged(setsTextFilePath(lang), stableJson(mergeText(text, readOverrides(lang).sets)))) changed.push(`${lang}/sets.json`);
      await sleep(REQUEST_GAP_MS);
    }
  }
  return { changed, unmatched: [...unmatched] };
}

/** Each echo's skill text and its hand-written buff text, from src/echoes/index.ts. */
export async function loadLocalEchoTexts(): Promise<LocalEchoText[]> {
  const mod = await import(pathToFileURL(path.join(srcDir, "echoes/index.ts")).href);
  const echoes = mod.mainEchoesData as Record<string, { key: string; details?: string; modifiers?: Array<{ key?: string; details?: string }> }>;
  const teamBuffs = new Map((await loadTeamBuffs()).echoes.map((buff) => [buff.key, buff.details]));
  return Object.values(echoes).map((echo) => ({
    ...(teamBuffs.get(echo.key) ? { teamBuff: teamBuffs.get(echo.key) } : {}),
    key: echo.key,
    details: echo.details ?? "",
    buffs: (echo.modifiers ?? []).every((m) => m.key)
      ? (echo.modifiers ?? []).flatMap((m) => (m.details && m.details !== echo.details ? [{ key: m.key!, details: m.details }] : []))
      : [],
  }));
}

/**
 * Main echo skill and buff text in every language (#783 PR 3d): one echo
 * detail request per echo and language. `echoKeys` limits it to some echoes
 * (the rest of each file is kept).
 */
export async function refreshEchoText(options: { echoKeys?: string[] } = {}): Promise<{ changed: string[]; unmatched: string[] }> {
  const changed: string[] = [];
  const unmatched = new Set<string>();
  const wanted = options.echoKeys ? new Set(options.echoKeys) : null;
  const locals = (await loadLocalEchoTexts()).filter((e) => !wanted || wanted.has(e.key));
  const byKey = new Map(locals.map((e) => [e.key.toLowerCase(), e]));
  // Skips the list's variant entries that reuse an echo's name (#801).
  const ids = new Map<string, number>();
  for (const [key, id] of echoIdsByKey(await fetchEchoList(), toEchoKey)) {
    const local = byKey.get(key);
    if (local) ids.set(local.key, id);
  }
  const enDetails = new Map<string, Awaited<ReturnType<typeof fetchEchoDetail>>>();
  for (const [key, id] of ids) {
    enDetails.set(key, await fetchEchoDetail(id));
    await sleep(REQUEST_GAP_MS);
  }
  for (const lang of CONTENT_LANGUAGES) {
    const file = echoesTextFilePath(lang);
    const current: EchoesText = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as EchoesText) : {};
    const next: EchoesText = wanted ? { ...current } : {};
    for (const local of locals) {
      delete next[local.key];
      const id = ids.get(local.key);
      const en = enDetails.get(local.key);
      if (id === undefined || !en) {
        unmatched.add(`${local.key} (no API echo)`);
        continue;
      }
      const other = await fetchEchoDetail(id, { lang });
      await sleep(REQUEST_GAP_MS);
      const built = buildEchoText(local, en, other);
      if (built.text.details || built.text.buffs) next[local.key] = built.text;
      for (const item of built.unmatched) unmatched.add(item);
    }
    if (writeIfChanged(file, stableJson(mergeText(next, readOverrides(lang).echoes)))) changed.push(`${lang}/echoes.json`);
  }
  return { changed, unmatched: [...unmatched] };
}

type NamesArea = "weapons" | "echoes" | "sets" | "enemies";

/** Rewrites the given names areas (not characters) in every language. Used by `generate weapon`, `import echoes` and `generate enemies` too. */
export async function refreshNames(areas: NamesArea[]): Promise<string[]> {
  const changed: string[] = [];
  const wanted = new Set(areas);
  const needsEchoes = wanted.has("echoes") || wanted.has("sets");
  const en = {
    weapons: wanted.has("weapons") ? await fetchWeaponList() : [],
    echoes: needsEchoes ? await fetchEchoList() : [],
    monsters: wanted.has("enemies") ? await fetchMonsterList() : [],
  };
  for (const lang of CONTENT_LANGUAGES) {
    if (wanted.has("weapons")) {
      const names = weaponNames(en.weapons, await fetchWeaponList({ lang }), localWeaponKeys());
      if (writeNamesArea(lang, "weapons", names)) changed.push(`${lang} weapons`);
    }
    if (needsEchoes) {
      const other = await fetchEchoList({ lang });
      if (wanted.has("echoes") && writeNamesArea(lang, "echoes", echoNames(en.echoes, other, localEchoKeys()))) {
        changed.push(`${lang} echoes`);
      }
      if (wanted.has("sets") && writeNamesArea(lang, "sets", setNames(en.echoes, other, localSetKeys()))) {
        changed.push(`${lang} sets`);
      }
    }
    if (wanted.has("enemies")) {
      const names = enemyNames(en.monsters, await fetchMonsterList({ lang }), localEnemyNames());
      if (writeNamesArea(lang, "enemies", names)) changed.push(`${lang} enemies`);
    }
    await sleep(REQUEST_GAP_MS);
  }
  return changed;
}

/**
 * One character's kit text and name in every language. `generate character`
 * calls this after writing the folder; returns what it couldn't match.
 */
export async function writeCharacterText(
  key: string,
  id: number,
  options: { beta?: boolean; otherLists?: Map<ContentLanguage, ApiCharacterListItem[]> } = {},
): Promise<{ changed: string[]; unmatched: string[] }> {
  const local = await loadCharacterLocalKeys(key);
  const en = await fetchCharacterDetail(id, { beta: options.beta });
  const changed: string[] = [];
  const unmatched = new Set<string>();
  for (const lang of CONTENT_LANGUAGES) {
    await sleep(REQUEST_GAP_MS);
    const other = await fetchCharacterDetail(id, { beta: options.beta, lang });
    const fromList = options.otherLists?.get(lang)?.find((entry) => entry.Id === id)?.Name;
    const raw = fromList ?? (typeof other.Name === "string" ? other.Name : (other.Name?.Content ?? ""));
    const name = characterNames([{ key, id }], [{ Id: id, Name: raw } as ApiCharacterListItem])[key];
    const { text: generated, unmatched: missing } = buildCharacterKitText(en, other, local, { name });
    const text = applyKitOverrides(generated, key, local.attacks, readOverrides(lang));
    for (const item of missing) unmatched.add(item);
    if (writeIfChanged(kitFilePath(lang, key), stableJson(text))) changed.push(`${lang}/characters/${key}.json`);
    if (name) {
      const current = readNames(lang).characters ?? {};
      if (current[key] !== name && writeNamesArea(lang, "characters", { ...current, [key]: name })) {
        changed.push(`${lang} name`);
      }
    }
  }
  return { changed, unmatched: [...unmatched] };
}

/**
 * `backfill overrides`: puts src/i18n/overrides/<lang>.json on top of the
 * files already there, with no download. For adding hand-written text; a
 * removed override needs `backfill text` to bring the generated text back.
 */
export async function runApplyOverrides(): Promise<void> {
  const keys = getCharacterFolderKeys();
  const attacks = new Map<string, CharacterLocalKeys["attacks"]>();
  for (const key of keys) attacks.set(key, (await loadCharacterLocalKeys(key)).attacks);
  const changed: string[] = [];
  const apply = (file: string, merge: (current: object) => object) => {
    const current = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as object) : {};
    const next = merge(current);
    if (next !== current && writeIfChanged(file, stableJson(next))) changed.push(path.relative(projectRoot, file));
  };
  for (const lang of CONTENT_LANGUAGES) {
    const overrides = readOverrides(lang);
    for (const key of keys) apply(kitFilePath(lang, key), (text) => applyKitOverrides(text, key, attacks.get(key)!, overrides));
    apply(weaponsTextFilePath(lang), (text) => mergeText(text, overrides.weapons));
    apply(setsTextFilePath(lang), (text) => mergeText(text, overrides.sets));
    apply(echoesTextFilePath(lang), (text) => mergeText(text, overrides.echoes));
  }
  console.log(changed.length ? `Updated ${changed.length} file(s):\n${changed.join("\n")}` : "Already up to date.");
}

/**
 * The other-language step at the end of a generator. A failure here (say the
 * API is down) doesn't undo what the generator wrote: it becomes a review
 * item saying to run `backfill text` later.
 */
export async function updateTextAfterGenerate(label: string, work: () => Promise<string[]>): Promise<string[]> {
  try {
    return await withSpinner(label, work, () => `${label}: done`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return [`${label} failed (${message}). Run \`npm run cli -- backfill text\` later.`];
  }
}

export interface BackfillTextOptions {
  character?: string;
}

export async function runBackfillText(options: BackfillTextOptions = {}): Promise<void> {
  const apiList = await withSpinner(
    "Fetching the character list",
    () => fetchCharacterList(),
    (result) => `Loaded ${result.length} characters`,
  );
  const allKeys = getCharacterFolderKeys();
  const keys = options.character ? allKeys.filter((key) => key === options.character) : allKeys;
  if (options.character && keys.length === 0) {
    throw new Error(`No character folder named "${options.character}" under src/characters.`);
  }
  const { resolved, unresolved } = await withSpinner(
    `Resolving ${keys.length} character(s) to API ids`,
    () => resolveCharacterIds(keys, apiList),
    (result) => `Resolved ${result.resolved.length}/${keys.length}`,
  );

  const otherLists = new Map<ContentLanguage, ApiCharacterListItem[]>();
  for (const lang of CONTENT_LANGUAGES) {
    otherLists.set(lang, await fetchCharacterList({ lang }));
    await sleep(REQUEST_GAP_MS);
  }

  const notices: string[] = [];
  if (!options.character) {
    for (const lang of CONTENT_LANGUAGES) {
      writeNamesArea(lang, "characters", characterNames(resolved, otherLists.get(lang)!));
    }
    await withSpinner(
      "Writing weapon, echo, set and enemy names",
      () => refreshNames(["weapons", "echoes", "sets", "enemies"]),
      (result) => (result.length ? `Updated ${result.join(", ")}` : "Names already up to date"),
    );
    const passives = await withSpinner(
      "Writing weapon passive and echo set text",
      () => refreshPassiveText(),
      (result) => (result.changed.length ? `Updated ${result.changed.join(", ")}` : "Passive text already up to date"),
    );
    const echoText = await withSpinner(
      "Writing main echo text",
      () => refreshEchoText(),
      (result) => (result.changed.length ? `Updated ${result.changed.join(", ")}` : "Echo text already up to date"),
    );
    if (echoText.unmatched.length) {
      notices.push(`Echo skill and buff text left in English (values differ, or no unique match): ${echoText.unmatched.length}`);
    }
    if (passives.unmatched.length) {
      notices.push(`Weapon and set toggles left in English (reworded, or no unique match): ${passives.unmatched.length}`);
    }
  }

  let updated = 0;
  for (const { key, id } of resolved) {
    try {
      const { changed, unmatched } = await writeCharacterText(key, id, { otherLists });
      if (changed.length) updated += 1;
      console.log(`${key}: ${changed.length ? `updated ${changed.length} file(s)` : "already up to date"}${unmatched.length ? `, ${unmatched.length} left in English` : ""}`);
      if (unmatched.length) notices.push(`${key}: left in English (no API match): ${unmatched.join(", ")}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(`${key}: FAILED: ${message}`);
      notices.push(`${key}: failed — ${message}`);
    }
  }
  for (const { key, reason } of unresolved) {
    notices.push(`${key}: could not resolve to an API character — ${reason}`);
  }
  console.log(`\nWrote text for ${updated}/${keys.length} character(s) in ${CONTENT_LANGUAGES.length} languages.`);
  printReviewChecklist(notices);
}
