/**
 * Character kit text in the chosen language (#783 PR 2, ADR 0068): skill
 * headings and descriptions, sequence nodes and inherent skills. Each
 * character's file is its own chunk, fetched the first time that character's
 * kit is shown in that language. English is the fallback for anything the
 * file lacks, and while it loads.
 *
 * Display only, like contentLanguage.ts: keys never change, and the
 * calculator and workers never import this.
 */
import { shallowRef } from "vue";
import { contentLanguage, type ContentLanguage } from "./contentLanguage";
import { uiText } from "./ui";

/** Shape of `content/<lang>/characters/<Key>.json` (written by cli/lib/contentText.ts). */
export interface CharacterKitText {
  name?: string;
  skills?: Record<string, { name: string; description: string }>;
  attacks?: Record<string, string>;
  /** A node or buff may have details only (its English name stays), or a hand-written name only (#858). */
  chains?: Record<string, { name?: string; details?: string }>;
  /** Inherent skills, and hand-written buffs made of whole game paragraphs (name only when it's a game title). */
  buffs?: Record<string, { name?: string; details?: string }>;
  /** The character's team buffs (what they give teammates), matched by value (PR 3e). */
  teamBuffs?: Record<string, { name?: string; details?: string }>;
}

const kitLoaders = import.meta.glob<CharacterKitText>("./content/*/characters/*.json", { import: "default" });

/** `<lang>/<Key>` → loaded text. Replaced (not mutated) on each load so readers update. */
const loaded = shallowRef<ReadonlyMap<string, CharacterKitText>>(new Map());
const requested = new Set<string>();

function store(id: string, text: CharacterKitText) {
  const next = new Map(loaded.value);
  next.set(id, text);
  loaded.value = next;
}

/** Loads one character's kit text in one language. Resolves once it's showable (or there's none). */
export async function loadKitText(lang: ContentLanguage, characterKey: string): Promise<void> {
  const id = `${lang}/${characterKey}`;
  const loader = kitLoaders[`./content/${lang}/characters/${characterKey}.json`];
  if (lang === "en" || !loader || requested.has(id)) return;
  requested.add(id);
  try {
    store(id, await loader());
  } catch {
    // A failed chunk leaves the English showing; allow a retry on the next read.
    requested.delete(id);
  }
}

/**
 * The character's kit text in the language now showing, or null (English,
 * still loading, or none). Reading it starts the load, so callers just read.
 */
export function kitText(characterKey: string | null | undefined): CharacterKitText | null {
  const lang = contentLanguage();
  if (lang === "en" || !characterKey) return null;
  const text = loaded.value.get(`${lang}/${characterKey}`);
  if (!text) void Promise.resolve().then(() => loadKitText(lang, characterKey));
  return text ?? null;
}

/**
 * A sequence node's or buff's text to show. `untranslated` is true when the
 * language's file has loaded but has nothing for it, so the English shows and
 * the card can ask players for the in-game text.
 */
export interface KitEntryText {
  name: string;
  details: string;
  untranslated: boolean;
}

/** A skill (attack file export such as `skillAttacks`): heading and description. */
export function kitSkill(
  characterKey: string | null | undefined,
  exportName: string,
  english: { name?: string; description?: string },
): { name?: string; description?: string } {
  const text = kitText(characterKey)?.skills?.[exportName];
  return {
    name: text?.name?.trim() ? text.name : english.name,
    description: text?.description?.trim() ? text.description : english.description,
  };
}

/**
 * A sequence node. The file holds only the node's own name; "Sequence Node N:"
 * is the app's text, shown in the same language (#784).
 */
export function kitChain(
  characterKey: string | null | undefined,
  chain: { key: string; name: string; details: string },
): KitEntryText {
  const kit = kitText(characterKey);
  const text = kit?.chains?.[chain.key];
  const node = /^Sequence Node (\d+):\s/.exec(chain.name)?.[1];
  const prefix = node ? uiText("character.sequenceNode", { n: node }) : null;
  const name = text?.name?.trim() ? (prefix ? `${prefix} ${text.name}` : text.name) : chain.name;
  const translated = !!text?.details?.trim();
  return { name, details: translated ? text!.details! : chain.details, untranslated: !!kit && !translated };
}

/**
 * A buff: inherent skills, and hand-written buffs whose text is whole game
 * paragraphs. Reworded buffs aren't in the file and stay English; a matched
 * buff without a game title keeps its English name.
 */
export function kitBuff(
  characterKey: string | null | undefined,
  buff: { key: string; name: string; details: string },
): KitEntryText {
  const kit = kitText(characterKey);
  const text = kit?.buffs?.[buff.key];
  const translated = !!text?.details?.trim();
  return {
    name: text?.name?.trim() ? text.name : buff.name,
    details: translated ? text!.details! : buff.details,
    // Stat bonuses are app text ("Stat Bonus: ATK+"), translated with the UI (#784), not game text.
    untranslated: !!kit && !translated && !buff.key.startsWith("StatBonus"),
  };
}

/**
 * A character's attack name (`label`) by attack key (#783 PR 2b). Only the
 * character's own attacks are in the file; echo, set and weapon attacks, and
 * names renamed by hand, stay English.
 */
export function kitAttack(characterKey: string | null | undefined, attackKey: string | null | undefined, english: string): string {
  if (!attackKey) return english;
  const text = kitText(characterKey)?.attacks?.[attackKey];
  return text?.trim() ? text : english;
}
