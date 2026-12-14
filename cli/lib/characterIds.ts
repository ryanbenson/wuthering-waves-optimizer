/**
 * Matches the app's character folders to the content API's character ids.
 * Shared by `backfill icons` and `backfill text`.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { fetchCharacterDetail, type ApiCharacterDetail, type ApiCharacterListItem } from "./api.js";
import { toCharacterKey } from "./naming.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../..");
const charactersDir = path.join(projectRoot, "src/characters");

interface LocalBasicInfo {
  name: string;
  element: string;
  gender: string;
  rarity: number;
}

export async function loadLocalBasicInfo(key: string): Promise<LocalBasicInfo | null> {
  const basicPath = path.join(charactersDir, key, "basic.ts");
  if (!fs.existsSync(basicPath)) {
    return null;
  }
  const moduleUrl = `${pathToFileURL(basicPath).href}?t=${Date.now()}`;
  const mod = await import(moduleUrl);
  const info = mod.getCharacterBasicInfo();
  return {
    name: info.name,
    element: info.element,
    gender: info.gender,
    rarity: info.rarity,
  };
}

export function getCharacterFolderKeys(): string[] {
  return fs
    .readdirSync(charactersDir)
    .filter((entry) => fs.statSync(path.join(charactersDir, entry)).isDirectory())
    .sort();
}

export const ROVER_PATTERN = /^Rover(Aero|Havoc|Spectro|Electro)(Male|Female)$/i;

export interface Resolution {
  key: string;
  id: number;
}

export interface UnresolvedCharacter {
  key: string;
  reason: string;
}

async function resolveRoverId(
  folderKey: string,
  match: RegExpExecArray,
  apiList: ApiCharacterListItem[],
  localGender: string,
  detailCache: Map<number, ApiCharacterDetail>,
): Promise<Resolution | UnresolvedCharacter> {
  const element = match[1]!.toLowerCase();
  const candidates = apiList.filter(
    (entry) =>
      entry.Name.replace(/[^a-zA-Z]/g, "").toLowerCase() === `rover${element}`,
  );

  if (candidates.length === 0) {
    return { key: folderKey, reason: `No API entries found for Rover ${element}` };
  }

  for (const candidate of candidates) {
    let detail = detailCache.get(candidate.Id);
    if (!detail) {
      detail = await fetchCharacterDetail(candidate.Id);
      detailCache.set(candidate.Id, detail);
      await sleep(150);
    }
    const apiGender = detail.favorRole?.Sex?.Content?.toLowerCase();
    if (apiGender === localGender.toLowerCase()) {
      return { key: folderKey, id: candidate.Id };
    }
  }

  return {
    key: folderKey,
    reason: `Could not match gender "${localGender}" among ${candidates.length} Rover ${element} candidates (IDs: ${candidates.map((c) => c.Id).join(", ")})`,
  };
}

export async function resolveCharacterIds(
  folderKeys: string[],
  apiList: ApiCharacterListItem[],
): Promise<{ resolved: Resolution[]; unresolved: UnresolvedCharacter[] }> {
  const apiEntriesByKey = new Map<string, ApiCharacterListItem[]>();
  for (const entry of apiList) {
    const key = toCharacterKey(entry.Name);
    if (!apiEntriesByKey.has(key)) {
      apiEntriesByKey.set(key, []);
    }
    apiEntriesByKey.get(key)!.push(entry);
  }

  const resolved: Resolution[] = [];
  const unresolved: UnresolvedCharacter[] = [];
  const detailCache = new Map<number, ApiCharacterDetail>();

  for (const folderKey of folderKeys) {
    const roverMatch = ROVER_PATTERN.exec(folderKey);
    if (roverMatch) {
      const localInfo = await loadLocalBasicInfo(folderKey);
      if (!localInfo) {
        unresolved.push({ key: folderKey, reason: "Could not load basic.ts" });
        continue;
      }
      // A couple of Rover folders have "unknown" in basic.ts's own gender
      // field (a pre-existing data gap) even though the folder name itself
      // spells out the gender (e.g. Roverelectrofemale) — fall back to that.
      const gender =
        localInfo.gender && localInfo.gender.toLowerCase() !== "unknown"
          ? localInfo.gender
          : roverMatch[2]!.toLowerCase();
      const result = await resolveRoverId(
        folderKey,
        roverMatch,
        apiList,
        gender,
        detailCache,
      );
      if ("id" in result) {
        resolved.push(result);
      } else {
        unresolved.push(result);
      }
      continue;
    }

    const candidates = apiEntriesByKey.get(folderKey);
    if (!candidates || candidates.length === 0) {
      unresolved.push({
        key: folderKey,
        reason: "No API character found with a matching name",
      });
      continue;
    }
    if (candidates.length > 1) {
      unresolved.push({
        key: folderKey,
        reason: `${candidates.length} API entries share this name (IDs: ${candidates.map((c) => c.Id).join(", ")}) — needs manual resolution`,
      });
      continue;
    }
    resolved.push({ key: folderKey, id: candidates[0]!.Id });
  }

  return { resolved, unresolved };
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

