/**
 * `backfill glossary` (#784): writes src/i18n/ui/glossary.json, the game's
 * own words for elements, weapon types, skill types and stats in every
 * language, from released characters and 5-star weapons. Translations of the
 * app's text use it (see docs/src-i18n.md); the app doesn't import it.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  CONTENT_LANGUAGES,
  fetchCharacterDetail,
  fetchCharacterList,
  fetchWeaponDetail,
  fetchWeaponList,
  type ApiCharacterDetail,
  type ApiLanguage,
  type ApiWeaponDetail,
} from "../lib/api.js";
import { sleep } from "../lib/characterIds.js";
import { addGlossaryPairs, buildGlossary, type GlossaryVotes } from "../lib/glossary.js";
import { withSpinner } from "../lib/progress.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const glossaryPath = path.resolve(__dirname, "../../src/i18n/ui/glossary.json");
const REQUEST_GAP_MS = 150;

/** The terms a character's data gives, in a fixed order so two languages line up. */
function characterTerms(detail: ApiCharacterDetail): Array<Array<string | undefined>> {
  const treeTitles = (detail.SkillTree ?? []).map((node) => node.PropertyNodeTitle);
  return [
    [detail.ElementName, detail.WeaponTypeName],
    detail.Properties.map((property) => property.Name),
    detail.Skills.map((skill) => skill.SkillType),
    treeTitles,
  ];
}

function weaponTerms(detail: ApiWeaponDetail): Array<Array<string | undefined>> {
  return [detail.Properties.map((property) => property.Name)];
}

async function collect<T>(
  votes: GlossaryVotes,
  ids: number[],
  fetchDetail: (id: number, lang: ApiLanguage) => Promise<T>,
  terms: (detail: T) => Array<Array<string | undefined>>,
): Promise<void> {
  for (const id of ids) {
    const english = terms(await fetchDetail(id, "en"));
    await sleep(REQUEST_GAP_MS);
    for (const lang of CONTENT_LANGUAGES) {
      const translated = terms(await fetchDetail(id, lang));
      await sleep(REQUEST_GAP_MS);
      english.forEach((list, i) => addGlossaryPairs(votes, lang, list, translated[i] ?? []));
    }
  }
}

export async function runBackfillGlossary(): Promise<void> {
  const votes: GlossaryVotes = new Map();
  await withSpinner(
    "Reading characters in every language",
    async () => {
      const characters = await fetchCharacterList();
      await collect(votes, characters.map((c) => c.Id), (id, lang) => fetchCharacterDetail(id, { lang }), characterTerms);
      return characters.length;
    },
    (count) => `${count} characters`,
  );
  await withSpinner(
    "Reading 5-star weapons in every language",
    async () => {
      const weapons = (await fetchWeaponList()).filter((weapon) => weapon.QualityId === 5);
      await collect(votes, weapons.map((w) => w.Id), (id, lang) => fetchWeaponDetail(id, { lang }), weaponTerms);
      return weapons.length;
    },
    (count) => `${count} weapons`,
  );
  const glossary = buildGlossary(votes);
  fs.writeFileSync(glossaryPath, `${JSON.stringify(glossary, null, 2)}\n`);
  console.log(`Wrote ${Object.keys(glossary).length} terms to ${path.relative(process.cwd(), glossaryPath)}`);
}
