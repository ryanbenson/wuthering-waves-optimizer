/**
 * What every tool in one assistant run can read (ADR 0065): the browser's
 * snapshot, the generated game data, and `emit` for cards. Only the
 * orchestrator has the card tools (#768); the SDK passes the same object to
 * the Build Advisor's tools too.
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
  /** Cards already sent this run, by kind:key, so a repeat call doesn't show one twice. */
  shownCards: Map<string, string>;
  /** Every tool result this run, as the JSON the model saw: the sources for the numbers check (#770). */
  toolOutputs: string[];
};

export function createRunContext(
  snapshot: AgentSnapshot,
  gameData: AgentGameData,
  emit: (event: AgentEvent) => void,
): AgentRunContext {
  return { snapshot, gameData, emit, shownCards: new Map(), toolOutputs: [] };
}

/** The identity of a card: one per kind and key in a turn. */
export function cardId(card: Pick<AgentCard, "kind" | "key">): string {
  return `${card.kind}:${card.key}`;
}

/**
 * Sends a card once per run. Asking again for the same kind and key with a
 * different label sends it again, and the panel replaces the first one
 * (the later label wins) instead of adding a second card.
 */
export function emitCard(context: AgentRunContext, card: AgentCard): void {
  const id = cardId(card);
  const body = JSON.stringify(card);
  if (context.shownCards.get(id) === body) return;
  context.shownCards.set(id, body);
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
