/**
 * The build assistant's tool registry (ADR 0065). Shaped like MCP tools
 * (name, description, input schema), so an MCP server can expose the same
 * list later.
 */
import { compareWeapons } from "./compareWeapons.js";
import { findGameData } from "./findGameData.js";
import { getCharacterKit } from "./getCharacterKit.js";
import { getContext } from "./getContext.js";
import { getCurrentBuild } from "./getCurrentBuild.js";
import { getNextSequenceValue } from "./getNextSequenceValue.js";
import { getRecommendedTeams } from "./getRecommendedTeams.js";
import { listMyCharacters } from "./listMyCharacters.js";
import { rankEchoUpgrades } from "./rankEchoUpgrades.js";
import { rankSubstatRolls } from "./rankSubstatRolls.js";
import { showCharacterCard, showEchoCard, showTeamCard, showWeaponCard } from "./showCards.js";
import type { AgentToolDef } from "./shared.js";

export const DATA_TOOLS: AgentToolDef<any>[] = [
  getCurrentBuild,
  listMyCharacters,
  findGameData,
  getCharacterKit,
  getRecommendedTeams,
  compareWeapons,
  rankEchoUpgrades,
  rankSubstatRolls,
  getNextSequenceValue,
];

export const DISPLAY_TOOLS: AgentToolDef<any>[] = [showCharacterCard, showWeaponCard, showEchoCard, showTeamCard];

export const CONTEXT_TOOLS: AgentToolDef<any>[] = [getContext];

export const ALL_TOOLS: AgentToolDef<any>[] = [...CONTEXT_TOOLS, ...DATA_TOOLS, ...DISPLAY_TOOLS];

/** Status-line label for a tool name, or null to show no step. */
export function stepLabelFor(toolName: string): string | null {
  if (toolName === ASK_ADVISOR_TOOL) return "Asking the build advisor";
  return ALL_TOOLS.find((t) => t.name === toolName)?.step ?? null;
}

export const ASK_ADVISOR_TOOL = "ask_build_advisor";
