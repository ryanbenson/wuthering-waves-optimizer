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
  /** Sequence nodes by key: the node's own name (no "Sequence Node N:" prefix) and its details. */
  chains?: Record<string, { name: string; details: string }>;
  /** Inherent skills by buff key. */
  buffs?: Record<string, { name: string; details: string }>;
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
  for (const attack of local.attacks) {
    if (!attacks[attack.key]) unmatched.push(`attack ${attack.key}`);
  }
  for (const key of localBuffs.filter((buff) => buff.startsWith("InherentSkill"))) {
    if (!buffs[key]) unmatched.push(`buff ${key}`);
  }

  // Sequence nodes by number: each node's key starts with "SequenceNode<n>".
  const chains: NonNullable<CharacterKitText["chains"]> = {};
  for (const node of other.ResonantChain ?? []) {
    const key = [...local.chains].find((chain) => new RegExp(`^SequenceNode${node.GroupIndex}(?!\\d)`).test(chain));
    if (key && node.NodeName?.trim()) {
      chains[key] = {
        name: cleanName(node.NodeName),
        details: wrapDescriptionHtml(node.AttributesDescription ?? ""),
      };
    }
  }
  for (const key of local.chains) {
    if (!chains[key]) unmatched.push(`sequence ${key}`);
  }

  if (Object.keys(skills).length) text.skills = skills;
  if (Object.keys(attacks).length) text.attacks = attacks;
  if (Object.keys(chains).length) text.chains = chains;
  if (Object.keys(buffs).length) text.buffs = buffs;
  return { text, unmatched };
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

export function readNames(lang: ContentLanguage): ContentNames {
  const file = namesFilePath(lang);
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as ContentNames) : {};
}

/** Replaces one area of a language's names file, leaving the other areas. */
export function writeNamesArea(lang: ContentLanguage, area: ContentArea, names: Record<string, string>): boolean {
  const current = readNames(lang);
  return writeIfChanged(namesFilePath(lang), stableJson({ ...current, [area]: names }));
}
