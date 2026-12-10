/**
 * Shared pieces for the build assistant's tools (ADR 0065). A tool is a plain
 * definition (name, description, zod parameters, pure `execute`) so tests and
 * a later MCP server can use it without the Agents SDK; agents.ts wraps it
 * with the SDK's `tool()`.
 *
 * Parameters are all required (optional ones are `.nullable()`), which
 * OpenAI's strict tool schemas need. Tools never throw for bad input: they
 * return `{ error, suggestions }` so the model can recover.
 */
import type { z } from "zod";
import type { AgentRunContext } from "../context.js";
import type { AgentEcho } from "../../../../src/agent/protocol.js";
import type { AgentGameData, GameCharacter } from "../../../../src/agent/gameData.js";

export type AgentToolDef<S extends z.ZodObject = z.ZodObject> = {
  name: string;
  description: string;
  parameters: S;
  /** The status line the panel shows while it runs; null hides the step. */
  step: string | null;
  execute: (input: z.infer<S>, context: AgentRunContext) => unknown;
};

export function defineAgentTool<S extends z.ZodObject>(def: AgentToolDef<S>): AgentToolDef<S> {
  return def;
}

export type ToolError = { error: string; suggestions?: string[] };

export function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Best matches for `query` among `entries`, for lookups and "did you mean" suggestions. */
export function fuzzyMatches<T extends { key: string; name: string }>(query: string, entries: T[], limit = 5): T[] {
  const q = normalizeName(query);
  if (!q) return [];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return entries
    .map((entry) => {
      const name = normalizeName(entry.name);
      const key = normalizeName(entry.key);
      let score = 0;
      if (name === q || key === q) score = 100;
      else if (name.startsWith(q) || key.startsWith(q)) score = 60;
      else if (name.includes(q) || key.includes(q)) score = 40;
      else {
        const hits = words.filter((word) => entry.name.toLowerCase().includes(word)).length;
        score = hits ? 10 * hits : 0;
      }
      return { entry, score };
    })
    .filter((match) => match.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit)
    .map((match) => match.entry);
}

export function resolveCharacter(gameData: AgentGameData, value: string): GameCharacter | ToolError {
  const exact = gameData.characters[value];
  if (exact) return exact;
  const all = Object.values(gameData.characters);
  const byName = all.find((c) => normalizeName(c.name) === normalizeName(value) || normalizeName(c.key) === normalizeName(value));
  if (byName) return byName;
  return { error: "unknown_character", suggestions: fuzzyMatches(value, all).map((c) => `${c.name} (${c.key})`) };
}

export function isToolError(value: unknown): value is ToolError {
  return Boolean(value && typeof value === "object" && "error" in value);
}

export function round(value: number | null | undefined, digits = 1): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/** The character this conversation is about: an explicit one, else the snapshot's. */
export function contextCharacter(context: AgentRunContext, value: string | null): GameCharacter | ToolError {
  const target = value ?? context.snapshot.characterKey;
  if (!target) return { error: "no_character", suggestions: ["Ask which character the user means."] };
  return resolveCharacter(context.gameData, target);
}

/**
 * The open character's signature and suggested weapons (#770). The calculator's
 * "passive fully active" figure assumes every passive effect triggers, which
 * isn't true for every kit (Glint of Clouds needs Tune Strain - Shifting,
 * which Cartethyia can't apply), so only these weapons are compared on it;
 * others are compared with their passive off.
 */
export function recommendedWeapons(context: AgentRunContext): { signature: string | null; suggested: Map<string, string> } {
  const character = contextCharacter(context, context.snapshot.build?.characterKey ?? null);
  if (isToolError(character)) return { signature: null, suggested: new Map() };
  return { signature: character.signatureWeapon, suggested: new Map(character.suggestedWeapons.map((w) => [w.key, w.label])) };
}

/** The user's sequence for a character, or null if they don't own them. */
export function ownedSequence(context: AgentRunContext, characterKey: string): number | null {
  const { build, roster } = context.snapshot;
  if (build?.characterKey === characterKey) return build.sequence;
  const entry = roster.find((r) => r.key === characterKey);
  return entry ? entry.sequence : null;
}

export function ownsCharacter(context: AgentRunContext, characterKey: string): boolean {
  return ownedSequence(context, characterKey) !== null;
}

/** An echo as the model sees it: rounded, no empty fields. */
export function compactEcho(echo: AgentEcho): Record<string, unknown> {
  return {
    echoId: echo.echoId,
    name: echo.name,
    cost: echo.cost,
    rarity: echo.rarity,
    mainStat: echo.mainStat,
    set: echo.set,
    substats: echo.substats.map((s) => `${s.stat} ${round(s.value, 1)}`),
    score: round(echo.score, 0),
    // The app's letter grade; "*" while the echo has fewer than 5 substats, as on the echo tiles.
    grade: echo.grade ? `${echo.grade}${echo.provisional ? "*" : ""}` : null,
  };
}

/** Every echo id the snapshot knows about, for card validation. */
export function findSnapshotEcho(context: AgentRunContext, echoId: string): { echo: AgentEcho; deltaPct?: number } | null {
  const { build, echoUpgrades, tuning } = context.snapshot;
  for (const echo of build?.echoes ?? []) if (echo.echoId === echoId) return { echo };
  for (const upgrade of echoUpgrades) {
    if (upgrade.current.echoId === echoId) return { echo: upgrade.current };
    for (const candidate of upgrade.candidates) if (candidate.echoId === echoId) return { echo: candidate, deltaPct: candidate.deltaPct };
  }
  for (const pick of tuning) if (pick.echo.echoId === echoId) return { echo: pick.echo };
  return null;
}
