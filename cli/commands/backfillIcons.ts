import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  fetchCharacterDetail,
  fetchCharacterList,
  resolveEncoreAssetUrl,
  type ApiCharacterDetail,
} from "../lib/api.js";
import { getCharacterFolderKeys, resolveCharacterIds, sleep } from "../lib/characterIds.js";
import { getCombatInherentSkills } from "../lib/buffs.js";
import {
  patchBasicFileFields,
  patchResonanceChainIcons,
  patchSkillAttackIcon,
} from "../lib/iconBackfill.js";
import { withSpinner } from "../lib/progress.js";
import { printReviewChecklist } from "../lib/reviewNotices.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../..");
const charactersDir = path.join(projectRoot, "src/characters");

// SkillType -> attack file export name, matching cli/lib/skillAttacks.ts's
// SKILL_TYPE_TO_EXPORT. "Tune Break" isn't in that map (tuneBreakAttacks.ts
// has its own generator in cli/lib/tuneBreakAttacks.ts) but uses the exact
// same {name, description, icon, attacks} shape, so it patches the same way.
const SKILL_TYPE_TO_FILE: Record<string, string> = {
  "Normal Attack": "basicAttacks.ts",
  "Resonance Skill": "skillAttacks.ts",
  "Resonance Liberation": "liberationAttacks.ts",
  "Intro Skill": "introAttacks.ts",
  "Forte Circuit": "forteCircuitAttacks.ts",
  "Outro Skill": "outroAttacks.ts",
  "Tune Break": "tuneBreakAttacks.ts",
};

interface CharacterBackfillOutcome {
  key: string;
  changedFiles: string[];
  notices: string[];
}

async function backfillCharacter(
  key: string,
  detail: ApiCharacterDetail,
): Promise<CharacterBackfillOutcome> {
  const characterDir = path.join(charactersDir, key);
  const changedFiles: string[] = [];
  const notices: string[] = [];

  const resonanceChainsPath = path.join(characterDir, "resonanceChains.ts");
  if (fs.existsSync(resonanceChainsPath) && detail.ResonantChain) {
    const iconBySequence = new Map<number, string>();
    for (const chain of detail.ResonantChain) {
      if (chain.NodeIcon) {
        iconBySequence.set(chain.GroupIndex, resolveEncoreAssetUrl(chain.NodeIcon));
      }
    }
    const content = fs.readFileSync(resonanceChainsPath, "utf8");
    const result = patchResonanceChainIcons(content, iconBySequence);
    notices.push(...result.notices);
    if (result.changed) {
      fs.writeFileSync(resonanceChainsPath, result.content);
      changedFiles.push("resonanceChains.ts");
    }
  }

  for (const [skillType, fileName] of Object.entries(SKILL_TYPE_TO_FILE)) {
    const filePath = path.join(characterDir, fileName);
    if (!fs.existsSync(filePath)) {
      continue;
    }
    const skill = detail.Skills.find((entry) => entry.SkillType === skillType);
    if (!skill?.Icon) {
      notices.push(`${fileName}: no Icon from the API for "${skillType}".`);
      continue;
    }
    const content = fs.readFileSync(filePath, "utf8");
    const result = patchSkillAttackIcon(content, skill.Icon);
    notices.push(...result.notices.map((notice) => `${fileName}: ${notice}`));
    if (result.changed) {
      fs.writeFileSync(filePath, result.content);
      changedFiles.push(fileName);
    }
  }

  const basicPath = path.join(characterDir, "basic.ts");
  if (fs.existsSync(basicPath)) {
    const combatInherentSkills = getCombatInherentSkills(detail);
    if (combatInherentSkills.length !== 2) {
      notices.push(
        `basic.ts: expected 2 combat inherent skills but found ${combatInherentSkills.length}.`,
      );
    }
    const inherentSkillIcons = combatInherentSkills
      .map((skill) => skill.Icon)
      .filter((icon): icon is string => Boolean(icon));

    const content = fs.readFileSync(basicPath, "utf8");
    const result = patchBasicFileFields(content, {
      image: detail.FormationRoleCard,
      inherentSkillIcons,
    });
    notices.push(...result.notices);
    if (result.changed) {
      fs.writeFileSync(basicPath, result.content);
      changedFiles.push("basic.ts");
    }
  }

  return { key, changedFiles, notices };
}

export interface BackfillIconsOptions {
  character?: string;
}

export async function runBackfillIcons(
  options: BackfillIconsOptions = {},
): Promise<void> {
  const apiList = await withSpinner(
    "Fetching character list from Encore API",
    () => fetchCharacterList(),
    (result) => `Loaded ${result.length} characters`,
  );

  const allFolderKeys = getCharacterFolderKeys();
  const folderKeys = options.character
    ? allFolderKeys.filter((key) => key === options.character)
    : allFolderKeys;

  if (options.character && folderKeys.length === 0) {
    throw new Error(
      `No character folder named "${options.character}" under src/characters.`,
    );
  }

  const { resolved, unresolved } = await withSpinner(
    `Resolving ${folderKeys.length} character(s) to API IDs`,
    () => resolveCharacterIds(folderKeys, apiList),
    (result) => `Resolved ${result.resolved.length}/${folderKeys.length}`,
  );

  const outcomes: CharacterBackfillOutcome[] = [];
  const allNotices: string[] = [];

  for (const { key, id } of resolved) {
    try {
      const detail = await fetchCharacterDetail(id);
      const outcome = await backfillCharacter(key, detail);
      outcomes.push(outcome);
      console.log(
        `${key}: ${
          outcome.changedFiles.length > 0
            ? `updated ${outcome.changedFiles.join(", ")}`
            : "already up to date"
        }`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(`${key}: FAILED: ${message}`);
      allNotices.push(`${key}: failed to backfill — ${message}`);
    }
    await sleep(150);
  }

  for (const outcome of outcomes) {
    for (const notice of outcome.notices) {
      allNotices.push(`${outcome.key} — ${notice}`);
    }
  }
  for (const { key, reason } of unresolved) {
    allNotices.push(`${key}: could not resolve to an API character — ${reason}`);
  }

  const totalChangedFiles = outcomes.reduce(
    (sum, outcome) => sum + outcome.changedFiles.length,
    0,
  );
  console.log(
    `\nBackfilled ${outcomes.filter((o) => o.changedFiles.length > 0).length}/${folderKeys.length} character(s), ${totalChangedFiles} file(s) changed.`,
  );

  printReviewChecklist(allNotices);
}
