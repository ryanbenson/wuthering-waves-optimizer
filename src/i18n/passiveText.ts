/**
 * Weapon, echo set and main echo text in the chosen language (#783 PR 3c,
 * 3d, 3e): weapon flavor text, passive names, the text of each weapon passive
 * and set effect toggle, echo skill and main echo buff text, and echo, set and
 * weapon team buff text. One file per area and language, fetched the first time something
 * from it is shown. English is the fallback, and shows while it loads.
 *
 * Display only, like contentLanguage.ts: keys never change, and the
 * calculator and workers never import this.
 */
import { shallowRef } from "vue";
import { contentLanguage, type ContentLanguage } from "./contentLanguage";

/** `content/<lang>/weapons.json` (written by cli/lib/contentText.ts). */
export interface WeaponsText {
  weapons?: Record<string, { description?: string; passiveName?: string }>;
  /** Toggle text by weapon key, then passive key (a weapon series shares passive keys). */
  passives?: Record<string, Record<string, string>>;
  /** Team buff text by weapon key, then buff key (PR 3e). */
  teamBuffs?: Record<string, Record<string, string>>;
}

/** `content/<lang>/sets.json`: set effect toggle text by passive key, and set team buff text by buff key. */
export interface SetsText {
  passives?: Record<string, string>;
  teamBuffs?: Record<string, string>;
}

/** `content/<lang>/echoes.json`: echo skill text, hand-written main echo buff text and team buff text, by echo key. */
export type EchoesText = Record<string, { details?: string; buffs?: Record<string, string>; teamBuff?: string }>;

type Area = "weapons" | "sets" | "echoes";

const loaders = {
  weapons: import.meta.glob<WeaponsText>("./content/*/weapons.json", { import: "default" }),
  sets: import.meta.glob<SetsText>("./content/*/sets.json", { import: "default" }),
  echoes: import.meta.glob<EchoesText>("./content/*/echoes.json", { import: "default" }),
};

/** `<area>/<lang>` → loaded file. Replaced (not mutated) on each load so readers update. */
const loaded = shallowRef<ReadonlyMap<string, WeaponsText | SetsText | EchoesText>>(new Map());
const requested = new Set<string>();

/** Loads one area's text in one language. Resolves once it's showable (or there's none). */
export async function loadPassiveText(area: Area, lang: ContentLanguage): Promise<void> {
  const id = `${area}/${lang}`;
  const loader = loaders[area][`./content/${lang}/${area}.json`];
  if (lang === "en" || !loader || requested.has(id)) return;
  requested.add(id);
  try {
    const text = await loader();
    const next = new Map(loaded.value);
    next.set(id, text);
    loaded.value = next;
  } catch {
    // A failed chunk leaves the English showing; allow a retry on the next read.
    requested.delete(id);
  }
}

/** The area's file in the language now showing, or null (English, still loading, or none). Reading starts the load. */
function areaText(area: "weapons"): WeaponsText | null;
function areaText(area: "sets"): SetsText | null;
function areaText(area: "echoes"): EchoesText | null;
function areaText(area: Area): WeaponsText | SetsText | EchoesText | null {
  const lang = contentLanguage();
  if (lang === "en") return null;
  const text = loaded.value.get(`${area}/${lang}`);
  if (!text) void Promise.resolve().then(() => loadPassiveText(area, lang));
  return text ?? null;
}

/** A toggle's text to show; `untranslated` when the file loaded but has nothing for it, so the card can ask for the in-game text. */
export interface PassiveEntryText {
  details: string;
  untranslated: boolean;
}

function shown(file: object | null, text: string | undefined, english: string): PassiveEntryText {
  if (text?.trim()) return { details: text, untranslated: false };
  return { details: english, untranslated: !!file && !!english.trim() };
}

/** A weapon passive toggle's text, by weapon key and passive key. */
export function weaponPassiveText(
  weaponKey: string | null | undefined,
  passiveKey: string | null | undefined,
  english: string,
): PassiveEntryText {
  const file = areaText("weapons");
  return shown(file, weaponKey && passiveKey ? file?.passives?.[weaponKey]?.[passiveKey] : undefined, english);
}

/** An echo set effect toggle's text, by passive key. */
export function setPassiveText(passiveKey: string | null | undefined, english: string): PassiveEntryText {
  const file = areaText("sets");
  return shown(file, passiveKey ? file?.passives?.[passiveKey] : undefined, english);
}

/** A weapon's flavor text and passive name, by weapon key; each falls back to English. */
export function weaponInfoText(
  weaponKey: string | null | undefined,
  english: { description?: string; passiveName?: string },
): { description?: string; passiveName?: string } {
  const text = weaponKey ? areaText("weapons")?.weapons?.[weaponKey] : undefined;
  return {
    description: text?.description?.trim() ? text.description : english.description,
    passiveName: text?.passiveName?.trim() ? text.passiveName : english.passiveName,
  };
}

/** An echo's skill text, by echo key. */
export function echoSkillText(echoKey: string | null | undefined, english: string): PassiveEntryText {
  const file = areaText("echoes");
  return shown(file, echoKey ? file?.[echoKey]?.details : undefined, english);
}

/**
 * A main echo buff's text. Most buffs show the echo's skill text
 * (`echoEnglish`), so they get its translation; a buff with text of its own
 * has its own entry.
 */
export function mainEchoBuffText(
  echoKey: string | null | undefined,
  buffKey: string,
  english: string,
  echoEnglish: string | null | undefined,
): PassiveEntryText {
  const file = areaText("echoes");
  const entry = echoKey ? file?.[echoKey] : undefined;
  const text = entry?.buffs?.[buffKey] ?? (echoEnglish && english === echoEnglish ? entry?.details : undefined);
  return shown(file, text, english);
}

/** An echo or echo set team buff's text, by buff key (an echo's key, or a set's). */
export function echoTeamBuffText(buffKey: string, english: string): PassiveEntryText {
  const echoes = areaText("echoes");
  const sets = areaText("sets");
  const text = echoes?.[buffKey]?.teamBuff ?? sets?.teamBuffs?.[buffKey];
  // Untranslated only once both files are in: the buff may be in either.
  return shown(echoes && sets, text, english);
}

/** A weapon team buff's text, by weapon key and buff key. */
export function weaponTeamBuffText(weaponKey: string | null | undefined, buffKey: string, english: string): PassiveEntryText {
  const file = areaText("weapons");
  return shown(file, weaponKey ? file?.teamBuffs?.[weaponKey]?.[buffKey] : undefined, english);
}
