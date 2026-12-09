/**
 * What every tool in one assistant run can read (ADR 0065): the browser's
 * snapshot, the generated game data, and `emit` for cards. The SDK passes the
 * same object to the orchestrator's and the Build Advisor's tools, so a card
 * either agent asks for reaches the stream.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AgentCard, AgentEvent, AgentSnapshot } from "../../../src/agent/protocol.js";
import type { AgentGameData } from "../../../src/agent/gameData.js";

export type AgentRunContext = {
  snapshot: AgentSnapshot;
  gameData: AgentGameData;
  emit: (event: AgentEvent) => void;
  /** Cards already sent this run, so a repeat call doesn't show one twice. */
  shownCards: Set<string>;
};

export function createRunContext(
  snapshot: AgentSnapshot,
  gameData: AgentGameData,
  emit: (event: AgentEvent) => void,
): AgentRunContext {
  return { snapshot, gameData, emit, shownCards: new Set() };
}

/** Sends a card once per run. */
export function emitCard(context: AgentRunContext, card: AgentCard): void {
  const id = `${card.kind}:${card.key}:${card.label ?? ""}`;
  if (context.shownCards.has(id)) return;
  context.shownCards.add(id);
  context.emit({ type: "CARD", card });
}

const GAME_DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "generated", "agent-game-data.json");
let cached: Promise<AgentGameData> | null = null;

/**
 * The game data written at build time (scripts/agentGameData.ts). Read from
 * disk, not imported, so type-checking doesn't need the gitignored file;
 * vercel.json's includeFiles ships it with the function.
 */
export function loadGameData(): Promise<AgentGameData> {
  cached ??= readFile(GAME_DATA_FILE, "utf8").then((text) => JSON.parse(text) as AgentGameData);
  cached.catch(() => {
    cached = null;
  });
  return cached;
}
