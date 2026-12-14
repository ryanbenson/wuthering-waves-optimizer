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
  fetchWeaponList,
  type ApiCharacterListItem,
  type ContentLanguage,
} from "../lib/api.js";
import { getCharacterFolderKeys, resolveCharacterIds, sleep } from "../lib/characterIds.js";
import {
  buildCharacterKitText,
  characterNames,
  echoNames,
  enemyNames,
  kitFilePath,
  readNames,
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
  return keys;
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
    const { text, unmatched: missing } = buildCharacterKitText(en, other, local, { name });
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
