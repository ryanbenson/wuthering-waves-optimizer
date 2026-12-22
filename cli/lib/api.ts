/**
 * Languages the game text is fetched in besides English (#783, ADR 0068).
 * English is the source: it's written into the content files, and every other
 * language goes to src/i18n/content/<lang>/. The codes are the API's.
 */
export const CONTENT_LANGUAGES = ["zh-Hans", "zh-Hant", "ja", "ko", "de", "fr", "es"] as const;
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];
export type ApiLanguage = "en" | ContentLanguage;

const API_ROOT = "https://api-v2.encore.moe/api";
const apiBase = (area: "character" | "weapon" | "echo" | "monster", lang: ApiLanguage = "en") =>
  `${API_ROOT}/${lang}/${area}`;

const WEAPON_API_BASE = apiBase("weapon");

/** Appends Encore's `v=Beta` query param, which switches responses to the beta-server dataset (may include unreleased content). */
export function withBetaParam(url: string, beta: boolean): string {
  if (!beta) {
    return url;
  }
  return `${url}${url.includes("?") ? "&" : "?"}v=Beta`;
}

export interface ApiCharacterListItem {
  Id: number;
  Name: string;
  QualityId: number;
  Element: {
    Name: string;
  };
  WeaponType: {
    Name: string;
  };
}

export interface ApiLocalizedText {
  Content: string;
}

export interface ApiCharacterDetail {
  Id: number;
  Name: string | ApiLocalizedText;
  NickName?: ApiLocalizedText;
  QualityId: number;
  ElementName: string;
  WeaponTypeName: string;
  favorRole?: {
    Sex: ApiLocalizedText;
  } | null;
  Properties: Array<{
    Name: string;
    BaseValue: number;
    GrowthValues: Array<{
      growthId: number;
      level: number;
      value: number;
    }>;
  }>;
  Skills: ApiSkill[];
  ResonantChain?: ApiResonantChain[];
  SkillTree?: ApiSkillTreeNode[];
  /**
   * Per-character card art used for the build card portrait. Distinct from
   * RoleStand (a shared/generic story banner, not per-character) and from
   * RolePortrait (a square activity-page portrait) — FormationRoleCard is
   * the tall formation-roster card art, which is what the build card wants.
   */
  FormationRoleCard?: string;
}

export interface ApiSkillTreeNode {
  PropertyNodeTitle: string;
  PropertyNodeDescribe: string;
}

export interface ApiResonantChain {
  GroupIndex: number;
  NodeName: string;
  AttributesDescription: string;
  /** Sometimes a full URL, sometimes a path relative to ENCORE_ASSET_BASE — see resolveEncoreAssetUrl. */
  NodeIcon?: string;
}

/** Encore's CDN root for asset paths returned as relative (e.g. NodeIcon) rather than absolute URLs. */
const ENCORE_ASSET_BASE = "https://api.encore.moe/resource/Data";

/**
 * The API's own asset host (api-v2) can lag behind a new version: in 4.0 it
 * 404'd every new echo picture while the storage host served them, old and
 * new alike. Point resource links at the storage host instead.
 */
export function preferEncoreStorageHost(url: string): string {
  return url.replace(/^https:\/\/api-v2\.encore\.moe\/resource\//, "https://s3-storage-api.encore.moe/resource/");
}

/** Normalizes an Encore asset reference to a fully-qualified URL, whether the API returned it as an absolute URL already or as a path relative to ENCORE_ASSET_BASE. */
export function resolveEncoreAssetUrl(assetPath: string): string {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  return `${ENCORE_ASSET_BASE}${assetPath.startsWith("/") ? "" : "/"}${assetPath}`;
}

export interface ApiDamageListEntry {
  EntryNumber: number;
  Type: string;
  SubType?: string;
  PropertyName?: string;
  DmgType?: string;
  RateLv: string[];
}

export interface ApiSkill {
  SkillType: string;
  SkillName: string;
  SkillDescribe: string;
  SkillAttributes: Array<{
    attributeId: number;
    attributeName: string;
    values?: string[];
    Description?: string;
  }>;
  SkillDetailNum?: string[];
  DamageList?: ApiDamageListEntry[];
  Icon?: string;
}

interface CharacterListResponse {
  roleList: ApiCharacterListItem[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API request failed (${response.status}): ${url}`);
  }
  return response.json() as Promise<T>;
}

export async function fetchCharacterList(
  options: { beta?: boolean; lang?: ApiLanguage } = {},
): Promise<ApiCharacterListItem[]> {
  const data = await fetchJson<CharacterListResponse>(
    withBetaParam(apiBase("character", options.lang), options.beta ?? false),
  );
  // API returns oldest-first; reverse so newest characters appear first.
  return [...data.roleList].reverse();
}

export function getNameFromDetailField(detail: ApiCharacterDetail): string {
  if (typeof detail.Name === "string") {
    return detail.Name.trim();
  }
  return detail.Name?.Content?.trim() ?? "";
}

export function getNickNameFromDetail(detail: ApiCharacterDetail): string {
  return detail.NickName?.Content?.trim() ?? "";
}

export function getSuggestedCharacterName(
  detail: ApiCharacterDetail,
  listItem?: ApiCharacterListItem,
): string {
  const nameFromField = getNameFromDetailField(detail);
  if (nameFromField) {
    return nameFromField;
  }

  const nickName = getNickNameFromDetail(detail);
  if (nickName) {
    return nickName;
  }

  if (listItem?.Name && listItem.Name !== "Unknown") {
    return listItem.Name;
  }

  return "";
}

/** True when the detail API has no Name — common for unreleased beta characters. */
export function isCharacterNameUncertain(detail: ApiCharacterDetail): boolean {
  return getNameFromDetailField(detail) === "";
}

export function getCharacterNameUncertaintyHints(
  detail: ApiCharacterDetail,
  listItem?: ApiCharacterListItem,
): string[] {
  const hints: string[] = [];

  if (listItem?.Name === "Unknown") {
    hints.push('list API name is "Unknown"');
  }
  if (!getNameFromDetailField(detail)) {
    hints.push("detail API Name is empty");
  }

  const nickName = getNickNameFromDetail(detail);
  if (nickName) {
    hints.push(`NickName is "${nickName}"`);
  }

  return hints;
}

export function getCharacterName(detail: ApiCharacterDetail): string {
  const name = getSuggestedCharacterName(detail);
  if (!name) {
    throw new Error(
      `Character ID ${detail.Id} has no Name or NickName in API response`,
    );
  }
  return name;
}

export async function fetchCharacterDetail(
  id: number,
  options: { beta?: boolean; lang?: ApiLanguage } = {},
): Promise<ApiCharacterDetail> {
  const data = await fetchJson<ApiCharacterDetail & { roleList?: unknown }>(
    withBetaParam(`${apiBase("character", options.lang)}/${id}`, options.beta ?? false),
  );

  if (data.roleList !== undefined) {
    throw new Error(
      `API returned character list instead of detail for ID ${id}`,
    );
  }

  return data;
}

export interface ApiWeaponListItem {
  Id: number;
  Name: string;
  QualityId: number;
  TypeName: string;
}

export interface ApiWeaponDetail {
  ItemId: number;
  WeaponName: string;
  QualityId: number;
  WeaponTypeName: string;
  ResonName: string;
  Desc: string;
  DescParams?: Array<{ ArrayString: string[] }>;
  ObtainedShowDescription?: string;
  BgDescription?: string;
  AttributesDescription?: string;
  Properties: Array<{
    Name: string;
    GrowthValues: Array<{
      Level: number;
      Value: string;
    }>;
  }>;
}

interface WeaponListResponse {
  weapons: ApiWeaponListItem[];
}

export async function fetchWeaponList(
  options: { lang?: ApiLanguage } = {},
): Promise<ApiWeaponListItem[]> {
  const data = await fetchJson<WeaponListResponse>(`${apiBase("weapon", options.lang)}?v=Beta`);
  return [...data.weapons].reverse();
}

export function getSuggestedWeaponName(
  detail: ApiWeaponDetail,
  listItem?: ApiWeaponListItem,
): string {
  const nameFromField = detail.WeaponName?.trim() ?? "";
  if (nameFromField) {
    return nameFromField;
  }

  if (listItem?.Name && listItem.Name !== "Unknown") {
    return listItem.Name;
  }

  return "";
}

export function isWeaponNameUncertain(detail: ApiWeaponDetail): boolean {
  return (detail.WeaponName?.trim() ?? "") === "";
}

export function getWeaponNameUncertaintyHints(
  detail: ApiWeaponDetail,
  listItem?: ApiWeaponListItem,
): string[] {
  const hints: string[] = [];

  if (listItem?.Name === "Unknown") {
    hints.push('list API name is "Unknown"');
  }
  if (!detail.WeaponName?.trim()) {
    hints.push("detail API WeaponName is empty");
  }

  return hints;
}

export function getWeaponName(detail: ApiWeaponDetail): string {
  const name = getSuggestedWeaponName(detail);
  if (!name) {
    throw new Error(
      `Weapon ID ${detail.ItemId} has no WeaponName in API response`,
    );
  }
  return name;
}

export async function fetchWeaponDetail(
  id: number,
  options: { lang?: ApiLanguage } = {},
): Promise<ApiWeaponDetail> {
  const data = await fetchJson<ApiWeaponDetail & { weapons?: unknown }>(
    `${options.lang ? apiBase("weapon", options.lang) : WEAPON_API_BASE}/${id}?v=Beta`,
  );

  if (data.weapons !== undefined) {
    throw new Error(`API returned weapon list instead of detail for ID ${id}`);
  }

  return data;
}

export interface ApiEchoFetter {
  Id: number;
  /** Pieces needed: 2, 3, 5 (1 for one-piece sets). */
  Key: number;
  Name: string;
  /** A template: values are `{0}`, `{1}`... (older sets have them inline). */
  EffectDescription?: string;
}

export interface ApiEchoFetterGroup {
  Id: number;
  Name: string;
  Fetters?: ApiEchoFetter[];
}

export interface ApiEchoListItem {
  Id: number;
  Name: string;
  Rarity: number;
  /** Absolute URL to the echo's icon on Encore's CDN; hot-linked as the echo image. */
  Icon?: string;
  FetterGroups: ApiEchoFetterGroup[];
}

interface EchoListResponse {
  Echo: ApiEchoListItem[];
}

export async function fetchEchoList(
  options: { beta?: boolean; lang?: ApiLanguage } = {},
): Promise<ApiEchoListItem[]> {
  const data = await fetchJson<EchoListResponse>(
    withBetaParam(apiBase("echo", options.lang), options.beta ?? false),
  );
  return data.Echo;
}

/** The parts of an echo's detail used for its text in other languages (#783 PR 3d). */
export interface ApiEchoDetail {
  MonsterId?: number;
  Skill?: {
    /** The skill text with rank 5 values filled in; paragraphs split by `<br>`. */
    DescriptionEx?: string;
    /** Each rank's values, in the order the text uses them. */
    LevelDescStrArray?: Array<{ ArrayString: string[] }>;
  };
}

export async function fetchEchoDetail(
  id: number,
  options: { lang?: ApiLanguage; beta?: boolean } = {},
): Promise<ApiEchoDetail> {
  return fetchJson<ApiEchoDetail>(withBetaParam(`${apiBase("echo", options.lang)}/${id}`, options.beta ?? false));
}

const MONSTER_API_BASE = apiBase("monster");

export interface ApiMonsterListItem {
  Id: number;
  Icon: string;
  Name: string;
  Rarity: string;
  RarityId: number;
  Element: {
    Id: number;
    Name: string;
  };
}

interface MonsterListResponse {
  monsterList: ApiMonsterListItem[];
}

export async function fetchMonsterList(
  options: { lang?: ApiLanguage } = {},
): Promise<ApiMonsterListItem[]> {
  const data = await fetchJson<MonsterListResponse>(apiBase("monster", options.lang));
  return data.monsterList;
}

export interface ApiMonsterProperty {
  Value: number;
  Name: string;
}

export interface ApiMonsterDetail {
  Id: number;
  Name: string;
  Icon: string;
  Rarity: string;
  Properties: Record<string, ApiMonsterProperty>;
  /** The in-game description, with <br> line breaks. */
  DiscoveredDes?: string;
}

export async function fetchMonsterDetail(id: number): Promise<ApiMonsterDetail> {
  return fetchJson<ApiMonsterDetail>(`${MONSTER_API_BASE}/${id}`);
}
