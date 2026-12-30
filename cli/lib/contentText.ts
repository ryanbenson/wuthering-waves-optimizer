/**
 * Game text in other languages (#783, ADR 0068). English stays in the content
 * files and is the fallback; these helpers match another language's API
 * response to the app's own keys and write src/i18n/content/<lang>/.
 *
 * Text is matched by the API's ids, never by text: an id is the same in every
 * language, and the app's keys come from the English text. A key the app
 * doesn't have (renamed by hand, or never generated) is skipped, so the app
 * shows its English text there.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type {
  ApiCharacterDetail,
  ApiCharacterListItem,
  ApiEchoDetail,
  ApiEchoFetter,
  ApiEchoListItem,
  ApiMonsterListItem,
  ApiWeaponListItem,
  ContentLanguage,
} from "./api.js";
import { wrapDescriptionHtml } from "./html.js";
import { toAttackKey, toCharacterKey, toEchoKey } from "./naming.js";
import { SKILL_TYPE_TO_EXPORT } from "./skillAttacks.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../..");
export const CONTENT_TEXT_DIR = path.join(projectRoot, "src/i18n/content");
export const TEXT_OVERRIDES_DIR = path.join(projectRoot, "src/i18n/overrides");

export type ContentArea = "characters" | "weapons" | "echoes" | "sets" | "enemies";

/** `<lang>/names.json`: display names by area and app key. */
export type ContentNames = Partial<Record<ContentArea, Record<string, string>>>;

/** `<lang>/characters/<Key>.json`: one character's kit text. */
export interface CharacterKitText {
  name?: string;
  /** By attack file export (`skillAttacks`, `tuneBreakAttacks`, ...): the skill's heading and description. */
  skills?: Record<string, { name: string; description: string }>;
  /** Attack labels by attack key. */
  attacks?: Record<string, string>;
  /**
   * Sequence nodes by key: the node's own name (no "Sequence Node N:" prefix)
   * and its details. A node split by hand may have details only.
   */
  chains?: Record<string, { name?: string; details?: string }>;
  /** Buffs by key: inherent skills, and hand-written buffs made of whole game paragraphs (name only when it's a game title). */
  buffs?: Record<string, { name?: string; details?: string }>;
  /**
   * The character's team buffs (what they give teammates, src/buffs/index.ts)
   * by key, matched by value (PR 3e). The name only when it's a skill or
   * sequence node's own, after the app's English prefix ("Outro: ").
   */
  teamBuffs?: Record<string, { name?: string; details?: string }>;
}

/** One attack as the app has it: which attack file, its key, English label and level 1 multiplier. */
export interface LocalAttack {
  group: string;
  key: string;
  label: string;
  talent1?: string;
}

/** What a character's kit text can attach to, read from the app's own files. */
export interface CharacterLocalKeys {
  /** Attack file exports the character has (`skillAttacks`, ...). */
  skills: Set<string>;
  attacks: LocalAttack[];
  chains: Set<string>;
  buffs: Set<string>;
  /** English name and details of each sequence entry and buff, for paragraph matching. */
  chainTexts?: Map<string, { name: string; details: string }>;
  buffTexts?: Map<string, { name: string; details: string }>;
  /** The character's team buffs (src/buffs/index.ts), by key. */
  teamBuffTexts?: Map<string, { name: string; details: string }>;
}

/** A description's paragraphs: the raw HTML of each, and its plain text for comparing. */
interface Paragraph {
  html: string;
  text: string;
}

const plain = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[.。]$/, "");

/** Splits description HTML at line breaks, dropping the wrapper and empty lines. */
export function paragraphs(html: string): Paragraph[] {
  const inner = html.trim().replace(/^<div[^>]*>/i, "").replace(/<\/div>$/i, "");
  return inner
    .split(/<br\s*\/?>/i)
    .map((part) => ({ html: part.trim(), text: plain(part) }))
    .filter((part) => part.text.length > 0);
}

/** An English game description and the same description in the other language. */
export interface DescriptionPair {
  en: string;
  other: string;
}

/**
 * Text for a hand-written buff or split sequence entry (#783 PR 2): when every
 * paragraph of its English text is a whole paragraph of one game description,
 * the same paragraphs of that description in the other language. The two must
 * have the same number of paragraphs, and only one description may match, so
 * reworded or partial text stays English. The name comes along when it's a
 * title line in that description.
 */
export function matchParagraphs(
  entry: { name: string; details: string },
  pairs: DescriptionPair[],
): { name?: string; details: string } | null {
  const wanted = paragraphs(entry.details).map((p) => p.text);
  if (!wanted.length || wanted.join(" ").length < 15) return null;
  const wantedName = plain(entry.name.replace(/^Sequence Node \d+:\s*/i, ""));
  const results = new Map<string, { name?: string; details: string }>();
  for (const pair of pairs) {
    const en = paragraphs(pair.en);
    const other = paragraphs(pair.other);
    if (!en.length || en.length !== other.length) continue;
    const indexes = wanted.map((text) => en.findIndex((p) => p.text === text));
    if (indexes.some((i) => i < 0)) continue;
    const details = `<div>${indexes.map((i) => other[i]!.html).join("<br>")}</div>`;
    const titleIndex = en.findIndex((p) => p.text === wantedName);
    const name = titleIndex >= 0 ? cleanName(other[titleIndex]!.html.replace(/<[^>]*>/g, " ")) : undefined;
    results.set(details, name ? { name, details } : { details });
  }
  return results.size === 1 ? [...results.values()][0]! : null;
}

const TUNE_BREAK_EXPORT = "tuneBreakAttacks";

/** One line of display text: the API sometimes breaks a name over lines. */
export function cleanName(text: string | undefined | null): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** "Type: Name", as the English headings read, unless the name already starts with its type ("Tune Break: Pistols"). */
function skillHeading(skill: { SkillType: string; SkillName: string }): string {
  const type = cleanName(skill.SkillType);
  const name = cleanName(skill.SkillName);
  return name.toLowerCase().startsWith(type.toLowerCase()) ? name : `${type}: ${name}`;
}

function exportForSkillType(skillType: string): string | undefined {
  if (skillType === "Tune Break") return TUNE_BREAK_EXPORT;
  return SKILL_TYPE_TO_EXPORT[skillType];
}

/** False for markup that could run script: script-like tags, `on…=` handlers, `javascript:` URLs. */
export function isSafeHtml(html: string): boolean {
  return !/<\s*(script|iframe|object|embed|link|meta|style)\b|\son[a-z]+\s*=|javascript:/i.test(html);
}

const sameKey = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const sameText = (a: string, b: string) => cleanName(a).toLowerCase() === cleanName(b).toLowerCase();

type ApiSkillWithId = ApiCharacterDetail["Skills"][number] & { SkillId?: number };
type ApiAttribute = ApiCharacterDetail["Skills"][number]["SkillAttributes"][number];

/**
 * The API attribute an app attack came from, within the same skill: by key
 * (any case; older characters capitalised differently), else by its level 1
 * multiplier when exactly one attribute has it.
 */
function findAttribute(attack: LocalAttack, attributes: ApiAttribute[]): ApiAttribute | undefined {
  const byKey = attributes.find((attribute) => sameKey(toAttackKey(attribute.attributeName), attack.key));
  if (byKey) return byKey;
  if (!attack.talent1) return undefined;
  const byValue = attributes.filter((attribute) => attribute.values?.[0] === attack.talent1);
  return byValue.length === 1 ? byValue[0] : undefined;
}

/**
 * Kit text for one character in another language. `en` links each piece to
 * the app's keys; `other` supplies the text, matched by skill id, attribute id
 * and sequence number. An attack is only translated while its English label
 * is still the API's own name (or that name plus " DMG"): a label renamed by
 * hand, say "Skill DMG" to "Art of Violence DMG", says more than the API's
 * text would, so it stays English.
 */
export function buildCharacterKitText(
  en: ApiCharacterDetail,
  other: ApiCharacterDetail,
  local: CharacterLocalKeys,
  options: { name?: string } = {},
): { text: CharacterKitText; unmatched: string[] } {
  const text: CharacterKitText = {};
  const unmatched: string[] = [];
  if (options.name) text.name = options.name;

  const otherSkills = new Map<number, ApiSkillWithId>();
  for (const skill of other.Skills as ApiSkillWithId[]) {
    if (skill.SkillId !== undefined) otherSkills.set(skill.SkillId, skill);
  }
  const otherAttributes = new Map<number, string>();
  for (const skill of other.Skills) {
    for (const attribute of skill.SkillAttributes ?? []) {
      otherAttributes.set(attribute.attributeId, attribute.attributeName);
    }
  }

  const skills: NonNullable<CharacterKitText["skills"]> = {};
  const attacks: Record<string, string> = {};
  const buffs: NonNullable<CharacterKitText["buffs"]> = {};
  const localBuffs = [...local.buffs];
  for (const skill of en.Skills as ApiSkillWithId[]) {
    const match = skill.SkillId !== undefined ? otherSkills.get(skill.SkillId) : undefined;
    const exportName = exportForSkillType(skill.SkillType);
    if (exportName && local.skills.has(exportName) && match?.SkillName?.trim() && !skills[exportName]) {
      skills[exportName] = {
        name: skillHeading(match),
        description: wrapDescriptionHtml(match.SkillDescribe ?? ""),
      };
    }
    if (skill.SkillType === "Inherent Skill" && skill.SkillName?.trim()) {
      const key = localBuffs.find((buff) => sameKey(buff, `InherentSkill${toAttackKey(skill.SkillName)}`));
      if (key && match?.SkillName?.trim()) {
        buffs[key] = {
          name: skillHeading(match),
          details: wrapDescriptionHtml(match.SkillDescribe ?? ""),
        };
      }
    }
    if (!exportName) continue;
    for (const attack of local.attacks.filter((entry) => entry.group === exportName)) {
      if (attacks[attack.key]) continue;
      const attribute = findAttribute(attack, skill.SkillAttributes ?? []);
      if (!attribute) continue;
      const apiName = attribute.attributeName;
      if (!sameText(attack.label, apiName) && !sameText(attack.label, `${apiName} DMG`)) continue;
      const label = cleanName(otherAttributes.get(attribute.attributeId));
      if (label) attacks[attack.key] = label;
    }
  }
  // Names are looked up by attack key alone: a key with two English names
  // (in two groups) would show one translation for both, so it stays English.
  const englishByKey = new Map<string, Set<string>>();
  for (const attack of local.attacks) {
    englishByKey.set(attack.key, (englishByKey.get(attack.key) ?? new Set()).add(attack.label));
  }
  for (const [key, labels] of englishByKey) {
    if (labels.size > 1 && attacks[key]) {
      delete attacks[key];
      unmatched.push(`attack ${key} (two English names)`);
    }
  }
  for (const attack of local.attacks) {
    if (!attacks[attack.key] && (englishByKey.get(attack.key)?.size ?? 0) <= 1) unmatched.push(`attack ${attack.key}`);
  }

  // Sequence nodes by number, only while the app's key is still the API's
  // node key (any case): a node split by hand into several toggles keeps its
  // English, so a translation never describes more than its toggle does.
  const chains: NonNullable<CharacterKitText["chains"]> = {};
  const otherChains = new Map((other.ResonantChain ?? []).map((node) => [node.GroupIndex, node]));
  const localChains = [...local.chains];
  for (const node of en.ResonantChain ?? []) {
    const key = localChains.find((chain) => sameKey(chain, `SequenceNode${node.GroupIndex}${toAttackKey(node.NodeName)}`));
    const match = otherChains.get(node.GroupIndex);
    if (key && match?.NodeName?.trim()) {
      chains[key] = {
        name: cleanName(match.NodeName),
        details: wrapDescriptionHtml(match.AttributesDescription ?? ""),
      };
    }
  }

  // Hand-written buffs and split sequence entries: whole game paragraphs only.
  const pairs: DescriptionPair[] = [];
  for (const skill of en.Skills as ApiSkillWithId[]) {
    const match = skill.SkillId !== undefined ? otherSkills.get(skill.SkillId) : undefined;
    if (skill.SkillDescribe && match?.SkillDescribe) {
      pairs.push({ en: wrapDescriptionHtml(skill.SkillDescribe), other: wrapDescriptionHtml(match.SkillDescribe) });
    }
  }
  for (const node of en.ResonantChain ?? []) {
    const match = otherChains.get(node.GroupIndex);
    if (node.AttributesDescription && match?.AttributesDescription) {
      pairs.push({ en: wrapDescriptionHtml(node.AttributesDescription), other: wrapDescriptionHtml(match.AttributesDescription) });
    }
  }
  for (const [key, entry] of local.buffTexts ?? []) {
    if (buffs[key] || key.startsWith("StatBonus")) continue;
    const found = matchParagraphs(entry, pairs);
    if (found) buffs[key] = found;
  }
  for (const [key, entry] of local.chainTexts ?? []) {
    if (chains[key]) continue;
    const found = matchParagraphs(entry, pairs);
    if (found) chains[key] = found;
  }

  // Team buffs (PR 3e): by value against every description, one answer only.
  const teamBuffs: NonNullable<CharacterKitText["teamBuffs"]> = {};
  for (const [key, entry] of local.teamBuffTexts ?? []) {
    const found = new Set(
      pairs.map((pair) => matchToggleText(entry.details, pair.en, pair.other)).filter((text): text is string => !!text),
    );
    if (found.size !== 1) {
      unmatched.push(`team buff ${key}`);
      continue;
    }
    const name = teamBuffName(entry.name, en, other);
    teamBuffs[key] = name ? { name, details: [...found][0]! } : { details: [...found][0]! };
  }

  // Descriptions are rendered as HTML, like the English: drop any that could run script.
  for (const [group, entries] of [
    ["skill", skills],
    ["sequence", chains],
    ["buff", buffs],
    ["team buff", teamBuffs],
  ] as const) {
    for (const [key, entry] of Object.entries(entries)) {
      const html = "description" in entry ? entry.description : entry.details;
      if (!isSafeHtml(html)) {
        delete entries[key];
        unmatched.push(`${group} ${key} (unsafe HTML)`);
      }
    }
  }

  for (const key of local.chains) {
    if (!chains[key]) unmatched.push(`sequence ${key}`);
  }
  for (const key of localBuffs.filter((buff) => !buff.startsWith("StatBonus"))) {
    if (!buffs[key] && (key.startsWith("InherentSkill") || local.buffTexts?.has(key))) unmatched.push(`buff ${key}`);
  }

  if (Object.keys(skills).length) text.skills = skills;
  if (Object.keys(attacks).length) text.attacks = attacks;
  if (Object.keys(chains).length) text.chains = chains;
  if (Object.keys(buffs).length) text.buffs = buffs;
  if (Object.keys(teamBuffs).length) text.teamBuffs = teamBuffs;
  return { text, unmatched };
}

/**
 * A team buff's name in the other language, when it names a skill or
 * sequence node: "Outro: Silversnow" → "Outro: " + the outro's name there,
 * "Sequence Node 6: X" likewise (the prefixes are the app's text, #784), or a
 * skill's name on its own. Otherwise undefined (the English shows).
 */
export function teamBuffName(name: string, en: ApiCharacterDetail, other: ApiCharacterDetail): string | undefined {
  const node = /^(Sequence Node (\d+):)\s*(.+)$/.exec(name);
  if (node) {
    const index = Number(node[2]);
    const enNode = (en.ResonantChain ?? []).find((n) => n.GroupIndex === index);
    const otherNode = (other.ResonantChain ?? []).find((n) => n.GroupIndex === index);
    return enNode && otherNode?.NodeName?.trim() && sameText(enNode.NodeName, node[3]!) ? `${node[1]} ${cleanName(otherNode.NodeName)}` : undefined;
  }
  const prefixed = /^([A-Za-z ]+:)\s*(.+)$/.exec(name);
  const prefix = prefixed ? `${prefixed[1]} ` : "";
  const bare = prefixed ? prefixed[2]! : name;
  const otherById = new Map((other.Skills as ApiSkillWithId[]).map((skill) => [skill.SkillId, skill]));
  const skill = (en.Skills as ApiSkillWithId[]).find((s) => s.SkillName && sameText(s.SkillName, bare));
  const match = skill?.SkillId !== undefined ? otherById.get(skill.SkillId) : undefined;
  return match?.SkillName?.trim() ? `${prefix}${cleanName(match.SkillName)}` : undefined;
}

/**
 * Names from two lists of the same things, joined by id: the English entry
 * gives the app key (`toKey`, compared without case), the other gives the
 * name. Only keys the app has are kept.
 */
export function namesById<T extends { Id: number; Name: string }>(
  en: T[],
  other: T[],
  toKey: (entry: T) => string | null,
  knownKeys: Set<string>,
): Record<string, string> {
  const otherById = new Map(other.map((entry) => [entry.Id, entry]));
  // Keys compare without case: older content capitalised differently ("BloodpactsPledge").
  const appKey = new Map([...knownKeys].map((key) => [key.toLowerCase(), key]));
  const names: Record<string, string> = {};
  for (const entry of en) {
    const derived = toKey(entry);
    const key = derived ? appKey.get(derived.toLowerCase()) : undefined;
    if (!key || names[key]) continue;
    const name = cleanName(otherById.get(entry.Id)?.Name);
    if (name) names[key] = name;
  }
  return names;
}

/** Character names: list ids resolved to folders, with ♀/♂ after Rover, whose "(Female)" is the app's own text. */
export function characterNames(
  resolved: Array<{ key: string; id: number }>,
  other: ApiCharacterListItem[],
): Record<string, string> {
  const byId = new Map(other.map((entry) => [entry.Id, entry]));
  const names: Record<string, string> = {};
  for (const { key, id } of resolved) {
    const name = cleanName(byId.get(id)?.Name);
    if (!name) continue;
    const rover = /^Rover[a-z]*?(Female|Male)$/i.exec(key);
    names[key] = rover ? `${name} ${rover[1]!.toLowerCase() === "female" ? "♀" : "♂"}` : name;
  }
  return names;
}

export const weaponNames = (en: ApiWeaponListItem[], other: ApiWeaponListItem[], known: Set<string>) =>
  namesById(en, other, (entry) => toCharacterKey(entry.Name), known);

export const echoNames = (en: ApiEchoListItem[], other: ApiEchoListItem[], known: Set<string>) =>
  namesById(en, other, (entry) => toEchoKey(entry.Name), known);

/** Echo set names, from the sets each echo belongs to. */
export function setNames(en: ApiEchoListItem[], other: ApiEchoListItem[], known: Set<string>): Record<string, string> {
  const flat = (list: ApiEchoListItem[]) => list.flatMap((echo) => echo.FetterGroups ?? []);
  return namesById(flat(en), flat(other), (group) => toEchoKey(group.Name), known);
}

/** Enemies by their English name (the app's enemy keys get a suffix on repeats, so the name is the link). */
export function enemyNames(
  en: ApiMonsterListItem[],
  other: ApiMonsterListItem[],
  localEnglishNames: Map<string, string>,
): Record<string, string> {
  const otherById = new Map(other.map((entry) => [entry.Id, entry]));
  const byEnglish = new Map<string, string>();
  for (const entry of en) {
    const name = cleanName(otherById.get(entry.Id)?.Name);
    const english = cleanName(entry.Name).toLowerCase();
    if (name && !byEnglish.has(english)) byEnglish.set(english, name);
  }
  const names: Record<string, string> = {};
  for (const [key, english] of localEnglishNames) {
    const name = byEnglish.get(cleanName(english).toLowerCase());
    if (name) names[key] = name;
  }
  return names;
}

/** JSON with sorted keys and a final newline, so regenerating unchanged text leaves no diff. */
export function stableJson(value: unknown): string {
  const sort = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map(sort);
    if (input && typeof input === "object") {
      return Object.fromEntries(
        Object.keys(input as Record<string, unknown>)
          .sort()
          .map((key) => [key, sort((input as Record<string, unknown>)[key])]),
      );
    }
    return input;
  };
  return `${JSON.stringify(sort(value), null, 2)}\n`;
}

/** Writes the file only when its content changed. Returns whether it did. */
export function writeIfChanged(filePath: string, content: string): boolean {
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, "utf8") === content) return false;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  return true;
}

export function namesFilePath(lang: ContentLanguage): string {
  return path.join(CONTENT_TEXT_DIR, lang, "names.json");
}

export function kitFilePath(lang: ContentLanguage, characterKey: string): string {
  return path.join(CONTENT_TEXT_DIR, lang, "characters", `${characterKey}.json`);
}

/**
 * `src/i18n/overrides/<lang>.json`: text written by hand (#860, #858), for
 * what the game data has no match for. The areas have the same shape as the
 * generated files they go on top of. An entry may have a name only: its
 * description stays English until someone translates it.
 */
export interface TextOverrides {
  /** Attack names shared by many characters, by English label ("Tune Break DMG"). */
  attackNames?: Record<string, string>;
  characters?: Record<string, Pick<CharacterKitText, "attacks" | "chains" | "buffs" | "teamBuffs">>;
  weapons?: Partial<WeaponsText>;
  sets?: Partial<SetsText>;
  echoes?: EchoesText;
}

export function overridesFilePath(lang: ContentLanguage): string {
  return path.join(TEXT_OVERRIDES_DIR, `${lang}.json`);
}

export function readOverrides(lang: ContentLanguage): TextOverrides {
  const file = overridesFilePath(lang);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as TextOverrides) : {};
}

/** Generated text with hand-written text on top, field by field. Neither input is changed. */
export function mergeText<T extends object>(generated: T, overrides: object | undefined): T {
  if (!overrides) return generated;
  const isObject = (value: unknown): value is object => !!value && typeof value === "object";
  const merged = { ...generated } as Record<string, unknown>;
  for (const [key, value] of Object.entries(overrides)) {
    const current = merged[key];
    merged[key] = isObject(value) ? mergeText(isObject(current) ? current : {}, value) : value;
  }
  return merged as T;
}

/** One character's generated kit text with the hand-written text on top. */
export function applyKitOverrides(
  text: CharacterKitText,
  characterKey: string,
  attacks: LocalAttack[],
  overrides: TextOverrides,
): CharacterKitText {
  // A shared name only fills a gap, and only when the key has that one English name.
  const shared: Record<string, string> = {};
  for (const { key, label } of attacks) {
    const name = overrides.attackNames?.[label];
    if (name && !text.attacks?.[key] && attacks.every((other) => other.key !== key || other.label === label)) shared[key] = name;
  }
  const withShared = Object.keys(shared).length ? mergeText(text, { attacks: shared }) : text;
  return mergeText(withShared, overrides.characters?.[characterKey]);
}

export function readNames(lang: ContentLanguage): ContentNames {
  const file = namesFilePath(lang);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as ContentNames) : {};
}

/** Replaces one area of a language's names file, leaving the other areas. */
export function writeNamesArea(lang: ContentLanguage, area: ContentArea, names: Record<string, string>): boolean {
  const current = readNames(lang);
  return writeIfChanged(namesFilePath(lang), stableJson({ ...current, [area]: names }));
}

// ---------------------------------------------------------------------------
// Passive text: weapon passives and echo set effects (#783 PR 3c).
//
// The app splits a passive into toggles, each holding part of the game's
// description, often reworded. A toggle is translated only when its numbers
// pick out exactly one run of whole sentences in the game's English and
// exactly one in the other language. Numbers read the same in every language,
// so a run with the same numbers states the same values; a reworded toggle,
// or a language that merges or splits the sentences differently, stays
// English.
// ---------------------------------------------------------------------------

/** One value as it reads on screen: decimal comma to dot, trailing zeros dropped ("22.50%" → "22.5%"). */
function normalizeNumber(raw: string): string {
  const compact = raw.replace(/\s+/g, "").replace(/(\d),(\d)/g, "$1.$2");
  return compact.replace(/(\.\d*?)0+(?=%|$)/, "$1").replace(/\.(?=%|$)/, "");
}

/** A rank list ("14/14/14/14/14") of one repeated value reads as that value, as the app writes it. */
function collapseRankList(raw: string): string {
  const parts = raw.split("/").map((part) => normalizeNumber(part));
  return parts.every((part) => part === parts[0]) ? parts[0]! : parts.join("/");
}

const NUMBER_TOKEN = /\d+(?:[.,]\d+)?\s?%?(?:\s?\/\s?\d+(?:[.,]\d+)?\s?%?)*/g;

const textOf = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ");

/** The values a piece of text states, sorted: what has to agree between languages. */
export function numberTokens(html: string): string[] {
  return [...textOf(html).matchAll(NUMBER_TOKEN)].map((m) => collapseRankList(m[0])).sort();
}

/**
 * Splits description HTML into sentences (pieces of the original HTML).
 * Breaks after 。！？ and line breaks, and after . ! ? followed by a space or
 * the end; never inside a tag, never before a lowercase letter, and never
 * after a known abbreviation ("Crit. Rate", "Krit. SCH"): a split there would
 * let a run start mid-sentence. Not splitting only ever means fewer matches.
 */
export function sentences(html: string): string[] {
  const pieces: string[] = [];
  let start = 0;
  let inTag = false;
  for (let i = 0; i < html.length; i += 1) {
    const ch = html[i]!;
    if (ch === "<") {
      const br = /^<br\s*\/?>/i.exec(html.slice(i));
      if (br) {
        pieces.push(html.slice(start, i));
        start = i + br[0].length;
        i = start - 1;
        continue;
      }
      inTag = true;
    } else if (ch === ">") {
      inTag = false;
    } else if (ch === "\n" && !inTag) {
      pieces.push(html.slice(start, i));
      start = i + 1;
    } else if (
      !inTag &&
      ("。！？".includes(ch) ||
        (".!?".includes(ch) && (i + 1 >= html.length || /\s/.test(html[i + 1]!)) && !(ch === "." && notSentenceEnd(html, i))))
    ) {
      pieces.push(html.slice(start, i + 1));
      start = i + 1;
    }
  }
  pieces.push(html.slice(start));
  return pieces.map((piece) => piece.trim()).filter((piece) => textOf(piece).trim().length > 0);
}

/** Words shortened with a period in the game's text, in any language. */
const ABBREVIATION = /(?:^|[^\p{L}])(?:crit|krit|crít|sek|seg|max|min|ca|bzw|usw|etc|lv|lvl|nr|niv|nv|approx|env|pt|pkt|stk|std)$/iu;

/** A period that doesn't end a sentence: after an abbreviation, or followed by a lowercase word. */
function notSentenceEnd(html: string, dot: number): boolean {
  if (ABBREVIATION.test(textOf(html.slice(Math.max(0, dot - 12), dot)).trimEnd())) return true;
  const next = /^\s+(?:<[^>]*>)*(\p{L})/u.exec(html.slice(dot + 1));
  return !!next && next[1] !== next[1]!.toUpperCase();
}

const sameTokens = (a: string[], b: string[]) => a.length === b.length && a.every((token, i) => token === b[i]);

/** The one run of sentences, starting and ending on a sentence with a value, whose values are `wanted`; null if none or several. */
function uniqueRun(description: string, wanted: string[]): string | null {
  const parts = sentences(description);
  const tokens = parts.map((part) => numberTokens(part));
  const runs: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    if (!tokens[i]!.length) continue;
    for (let j = i; j < parts.length; j += 1) {
      if (!tokens[j]!.length) continue;
      const together = tokens.slice(i, j + 1).flat().sort();
      if (sameTokens(together, wanted)) runs.push(parts.slice(i, j + 1).join(" "));
    }
  }
  return runs.length === 1 ? runs[0]! : null;
}

/**
 * A toggle's text in the other language, or null. `en` and `other` are the
 * same game description in English and the other language. CJK sentences are
 * joined without the space `uniqueRun` puts between them.
 */
export function matchToggleText(toggleEnglish: string, en: string, other: string): string | null {
  const wanted = numberTokens(toggleEnglish);
  if (!wanted.length) return null;
  if (!uniqueRun(en, wanted)) return null;
  const run = uniqueRun(other, wanted);
  return run ? run.replace(/([。！？])\s+/g, "$1") : null;
}

/**
 * A weapon description as the app writes it: each value span becomes
 * `<span class="param">`, with a repeated rank list shown once; other spans
 * keep only their text.
 */
export function formatWeaponDescription(html: string): string {
  return html
    .replace(/<span[^>]*>([^<]*)<\/span>/g, (_, inner: string) =>
      /\d/.test(inner) ? `<span class="param">${collapseRankList(inner)}</span>` : inner,
    )
    .replace(/\s*\n\s*/g, " ")
    .trim();
}

/** Plain text for comparing a template with the app's English. */
const flat = (html: string) =>
  textOf(html).replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim().replace(/[.。]$/, "");

const PLACEHOLDER = /\{(\d+)\}/g;
const escapeRegExp = (text: string) => text.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
const wrapSetValue = (value: string) => `<span class="Param">${value.trim()}</span>`;

/**
 * Placeholder values for a set effect, read from the app's English (the
 * echo list gives templates like "Resonance Skill DMG + {0}"):
 * - when the English template matches the app's text, by placeholder number;
 * - else, when there's one placeholder and the app's text has one value, that value.
 * Null when neither holds; `{}` for a template without placeholders.
 */
export function setTemplateValues(enTemplate: string, appEnglish: string): Record<string, string> | null {
  const placeholders = [...enTemplate.matchAll(PLACEHOLDER)].map((m) => m[1]!);
  if (!placeholders.length) return {};
  const pattern = escapeRegExp(flat(enTemplate)).replace(/\\\{(\d+)\\\}|\{(\d+)\}/g, "(.+?)");
  const match = new RegExp(`^${pattern}$`, "i").exec(flat(appEnglish));
  if (match) {
    const values: Record<string, string> = {};
    for (const [i, id] of placeholders.entries()) {
      const value = match[i + 1]!;
      if (values[id] !== undefined && values[id] !== value) return null;
      values[id] = value;
    }
    return values;
  }
  const ids = new Set(placeholders);
  const appValues = [...textOf(appEnglish).matchAll(NUMBER_TOKEN)].map((m) => m[0].trim());
  return ids.size === 1 && appValues.length === 1 ? { [placeholders[0]!]: appValues[0]! } : null;
}

/** A set template with its values filled in (and shown as values); inline percentages get the same look. */
export function fillSetTemplate(template: string, values: Record<string, string>): string | null {
  let missing = false;
  const filled = template.replace(PLACEHOLDER, (_, id: string) => {
    if (values[id] === undefined) missing = true;
    return values[id] !== undefined ? `\u0000${values[id]}\u0001` : "";
  });
  if (missing) return null;
  return filled
    .replace(/(\d+(?:[.,]\d+)?\s?%)(?![^\u0000]*\u0001)/g, (value) => wrapSetValue(value))
    .replace(/\u0000([^\u0001]*)\u0001/g, (_, value: string) => wrapSetValue(value))
    .replace(/\s*\n\s*/g, " ")
    .trim();
}

/**
 * `<lang>/weapons.json`: weapon flavor text and passive names by weapon key;
 * passive toggle text by weapon key, then passive key (a weapon series shares
 * passive keys, e.g. `RhetoricATK`).
 */
export interface WeaponsText {
  weapons: Record<string, { description?: string; passiveName?: string }>;
  passives: Record<string, Record<string, string>>;
  /** Team buff text (src/buffs/index.ts `allWeaponTeamBuffs`) by weapon key, then buff key (PR 3e). */
  teamBuffs?: Record<string, Record<string, string>>;
}

/** `<lang>/sets.json`: set effect toggle text by passive key. */
export interface SetsText {
  passives: Record<string, string>;
  /** Set team buff text (src/buffs/index.ts `allEchoBuffs`) by buff key (PR 3e). */
  teamBuffs?: Record<string, string>;
}

/** What the app has for one weapon, read from its file. */
export interface LocalWeaponText {
  key: string;
  description?: string;
  passiveName?: string;
  passives: Array<{ key: string; details: string }>;
  /** Team buffs this weapon gives (PR 3e). */
  teamBuffs?: Array<{ key: string; details: string }>;
}

/**
 * One weapon's text in another language. The flavor text and passive name
 * only while the app's English is still the API's; each toggle by
 * `matchToggleText`.
 */
export function buildWeaponText(
  local: LocalWeaponText,
  en: { BgDescription?: string; ResonName?: string; Desc?: string },
  other: { BgDescription?: string; ResonName?: string; Desc?: string },
): {
  weapon: { description?: string; passiveName?: string };
  passives: Record<string, string>;
  teamBuffs: Record<string, string>;
  unmatched: string[];
} {
  const weapon: { description?: string; passiveName?: string } = {};
  if (local.description && en.BgDescription && other.BgDescription && flat(local.description) === flat(en.BgDescription)) {
    weapon.description = cleanName(other.BgDescription);
  }
  if (local.passiveName && en.ResonName && other.ResonName && sameText(local.passiveName, en.ResonName)) {
    weapon.passiveName = cleanName(other.ResonName);
  }
  const passives: Record<string, string> = {};
  const unmatched: string[] = [];
  const enDesc = formatWeaponDescription(en.Desc ?? "");
  const otherDesc = formatWeaponDescription(other.Desc ?? "");
  for (const passive of local.passives) {
    const text = enDesc && otherDesc ? matchToggleText(passive.details, enDesc, otherDesc) : null;
    if (text && isSafeHtml(text)) passives[passive.key] = text;
    else unmatched.push(passive.key);
  }
  const teamBuffs: Record<string, string> = {};
  for (const buff of local.teamBuffs ?? []) {
    const text = enDesc && otherDesc ? matchToggleText(buff.details, enDesc, otherDesc) : null;
    if (text && isSafeHtml(text)) teamBuffs[buff.key] = text;
    else unmatched.push(`team buff ${buff.key}`);
  }
  return { weapon, passives, teamBuffs, unmatched };
}

/** One set bonus as the app has it ("Frosty Resolve 5 Set"): its full English text and its toggles. */
export interface LocalSetBonus {
  label: string;
  details: string;
  passives: Array<{ key: string; details: string }>;
}

/**
 * Set effect toggles in another language, from the echo lists' set templates
 * (joined by set id and piece count). The English template is filled from the
 * app's own English (`setTemplateValues`), the other language's with the same
 * values, then each toggle by `matchToggleText`.
 */
export function buildSetsText(
  locals: LocalSetBonus[],
  en: ApiEchoListItem[],
  other: ApiEchoListItem[],
  teamBuffs: LocalTeamBuff[] = [],
): { passives: Record<string, string>; teamBuffs: Record<string, string>; unmatched: string[] } {
  const groups = (list: ApiEchoListItem[]) => {
    const byId = new Map<number, { Name: string; Fetters: ApiEchoFetter[] }>();
    for (const echo of list) {
      for (const group of echo.FetterGroups ?? []) {
        if (!byId.has(group.Id)) byId.set(group.Id, { Name: group.Name, Fetters: group.Fetters ?? [] });
      }
    }
    return byId;
  };
  const enGroups = groups(en);
  const otherGroups = groups(other);
  const passives: Record<string, string> = {};
  const unmatched: string[] = [];
  // A set's team buff (src/buffs/index.ts, named after the set) is matched
  // against each of that set's effects; it needs one answer.
  const teamFound = new Map<string, Set<string>>(teamBuffs.map((buff) => [buff.key, new Set()]));
  for (const local of locals) {
    const label = /^(.+) (\d+) Set$/.exec(local.label);
    const groupId = label
      ? [...enGroups.entries()].find(([, group]) => sameText(group.Name, label[1]!))?.[0]
      : undefined;
    const pieces = label ? Number(label[2]) : NaN;
    const enFetter = groupId !== undefined ? enGroups.get(groupId)?.Fetters.find((f) => f.Key === pieces) : undefined;
    const otherFetter = groupId !== undefined ? otherGroups.get(groupId)?.Fetters.find((f) => f.Key === pieces) : undefined;
    const values = enFetter?.EffectDescription ? setTemplateValues(enFetter.EffectDescription, local.details) : null;
    const enText = values && enFetter?.EffectDescription ? fillSetTemplate(enFetter.EffectDescription, values) : null;
    const otherText = values && otherFetter?.EffectDescription ? fillSetTemplate(otherFetter.EffectDescription, values) : null;
    for (const passive of local.passives) {
      const text = enText && otherText ? matchToggleText(passive.details, enText, otherText) : null;
      if (text && isSafeHtml(text)) passives[passive.key] = text;
      else unmatched.push(passive.key);
    }
    for (const buff of teamBuffs) {
      if (!label || !sameText(buff.name.replace(/\s*\(.*\)$/, ""), label[1]!)) continue;
      const text = enText && otherText ? matchToggleText(buff.details, enText, otherText) : null;
      if (text) teamFound.get(buff.key)!.add(text);
    }
  }
  const teamTexts: Record<string, string> = {};
  for (const [key, found] of teamFound) {
    const text = found.size === 1 ? [...found][0]! : null;
    if (text && isSafeHtml(text)) teamTexts[key] = text;
    else unmatched.push(`team buff ${key}`);
  }
  return { passives, teamBuffs: teamTexts, unmatched };
}

/** A team buff from src/buffs/index.ts: its key, English name and text. */
export interface LocalTeamBuff {
  key: string;
  name: string;
  details: string;
}

export function weaponsTextFilePath(lang: ContentLanguage): string {
  return path.join(CONTENT_TEXT_DIR, lang, "weapons.json");
}

export function setsTextFilePath(lang: ContentLanguage): string {
  return path.join(CONTENT_TEXT_DIR, lang, "sets.json");
}

// ---------------------------------------------------------------------------
// Main echo text (#783 PR 3d): the echo skill text and main echo buffs.
// ---------------------------------------------------------------------------

/**
 * An echo skill's text with every rank's values, as the app writes it
 * ("225.00%/270.00%/…/405.00%" in a `param` span; a value the same at every
 * rank shown once). The game gives the text with rank 5 values filled in and
 * each rank's values separately: each value in the text takes the first
 * unused parameter with that rank 5 value. Paragraphs are joined with newlines
 * inside `<span class="description">`, like the app's English. Null when a
 * value can't be placed.
 */
export function echoSkillText(detail: ApiEchoDetail): string | null {
  const text = detail.Skill?.DescriptionEx;
  const ranks = detail.Skill?.LevelDescStrArray?.map((rank) => rank.ArrayString) ?? [];
  if (!text || !ranks.length) return null;
  const top = ranks[ranks.length - 1]!;
  const used = new Set<number>();
  let failed = false;
  const place = (value: string): string | null => {
    const index = top.findIndex((candidate, i) => !used.has(i) && candidate === value);
    if (index < 0) return null;
    used.add(index);
    const list = ranks.map((rank) => rank[index] ?? "");
    if (list.some((entry) => !entry)) failed = true;
    return `<span class="param">${list.every((entry) => entry === list[0]) ? list[0] : list.join("/")}</span>`;
  };
  // The game's rich text tags (<color=…>, <SapTag=…>) aren't HTML: keep their text only.
  const plain = text.replace(/<\/?(?:color|SapTag)\b[^>]*>/gi, "");
  // A value with a flat part ("32.00%+64") is one game value; tried whole first (#801).
  const filled = plain.replace(/\d+(?:[.,]\d+)?%?(?:\+\d+(?:[.,]\d+)?%?)?/g, (value) => {
    const whole = place(value);
    if (whole) return whole;
    return value
      .split("+")
      .map((part) => place(part) ?? part)
      .join("+");
  });
  if (failed) return null;
  const parts = filled.split(/<br\s*\/?>|\n/i).map((part) => part.trim()).filter(Boolean);
  return `<span class="description">${parts.join("\n")}</span>`;
}

/** An echo text's paragraphs (newlines or `<br>`), without the description wrapper. */
function echoParagraphs(html: string): string[] {
  const inner = html.trim().replace(/^<span class="description">/, "").replace(/<\/span>$/, "");
  return inner.split(/<br\s*\/?>|\n/i).map((part) => part.trim()).filter((part) => textOf(part).trim());
}

/**
 * Same paragraphs, each stating the same values. With `rankFiveOnly`, a value
 * in `a` may also be just the rank 5 value of a rank list in `b` (some of the
 * app's English lists only that).
 */
function sameValuesByParagraph(a: string, b: string, rankFiveOnly = false): boolean {
  const left = echoParagraphs(a);
  const right = echoParagraphs(b);
  if (left.length !== right.length) return false;
  return left.every((part, i) => {
    const wanted = numberTokens(part);
    const given = numberTokens(right[i]!);
    if (sameTokens(wanted, given)) return true;
    if (!rankFiveOnly) return false;
    const lastRank = given.map((token) => (wanted.includes(token) ? token : token.split("/").pop()!)).sort();
    return sameTokens(wanted, lastRank);
  });
}

/** The skill's values (the `param` spans `echoSkillText` placed), sorted. */
function paramTokens(html: string): string[] {
  return [...html.matchAll(/<span class="param">([^<]*)<\/span>/g)].map((m) => m[1]!).sort();
}

/** What the app has for one echo: its skill text and the buffs with text of their own. */
export interface LocalEchoText {
  key: string;
  details: string;
  /** Buffs whose `details` differ from the echo's (hand-written). */
  buffs: Array<{ key: string; details: string }>;
  /** Its team buff's text (src/buffs/index.ts `allEchoBuffs`), if it gives one (PR 3e). */
  teamBuff?: string;
}

/**
 * One echo's text in another language. The skill text is the game's, used
 * when the game's English has the same paragraphs as the app's English, each
 * with the same values (the app's wording may be older, never its numbers),
 * and the other language states every one of the skill's values (its
 * paragraph breaks and hit-count wording may differ). Hand-written buff text
 * by `matchToggleText`.
 */
export function buildEchoText(
  local: LocalEchoText,
  en: ApiEchoDetail,
  other: ApiEchoDetail,
): { text: { details?: string; buffs?: Record<string, string>; teamBuff?: string }; unmatched: string[] } {
  const enText = echoSkillText(en);
  const otherText = echoSkillText(other);
  const text: { details?: string; buffs?: Record<string, string>; teamBuff?: string } = {};
  const unmatched: string[] = [];
  if (
    enText &&
    otherText &&
    isSafeHtml(otherText) &&
    sameValuesByParagraph(local.details, enText, true) &&
    paramTokens(enText).length > 0 &&
    sameTokens(paramTokens(enText), paramTokens(otherText))
  ) {
    text.details = otherText;
  } else {
    unmatched.push(`${local.key} (skill text)`);
  }
  for (const buff of local.buffs) {
    const match = enText && otherText ? matchToggleText(buff.details, enText, otherText) : null;
    if (match && isSafeHtml(match)) (text.buffs ??= {})[buff.key] = match;
    else unmatched.push(`${local.key}: ${buff.key}`);
  }
  if (local.teamBuff) {
    const match = enText && otherText ? matchToggleText(local.teamBuff, enText, otherText) : null;
    if (match && isSafeHtml(match)) text.teamBuff = match;
    else unmatched.push(`${local.key} (team buff)`);
  }
  return { text, unmatched };
}

/** `<lang>/echoes.json`: echo skill text, hand-written buff text and team buff text by echo key. */
export type EchoesText = Record<string, { details?: string; buffs?: Record<string, string>; teamBuff?: string }>;

export function echoesTextFilePath(lang: ContentLanguage): string {
  return path.join(CONTENT_TEXT_DIR, lang, "echoes.json");
}
