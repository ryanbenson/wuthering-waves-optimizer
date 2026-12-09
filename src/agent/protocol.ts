/**
 * The private build assistant's wire format (ADR 0065), shared by the browser
 * (`useAgentChat`) and the Vercel function (`api/_lib/agent/`). Dependency-free
 * on purpose: the server validates the same shapes with zod, the browser only
 * needs the types.
 */

export const AGENT_CHAT_PATH = "/api/agent/chat";
export const AGENT_MAX_BODY_BYTES = 256 * 1024;
export const AGENT_MAX_MESSAGES = 20;
export const AGENT_MAX_MESSAGE_CHARS = 1000;
export const AGENT_SNAPSHOT_VERSION = 1;

export type AgentRole = "user" | "assistant";

export type AgentChatMessage = { role: AgentRole; content: string };

export type AgentChatRequest = {
  messages: AgentChatMessage[];
  snapshot: AgentSnapshot;
};

/** What an agent can show. Built in the browser from its own data; the server only sends keys. */
export type AgentCardKind = "character" | "weapon" | "echo" | "team";

export type AgentCard = {
  kind: AgentCardKind;
  /**
   * character / weapon: the game key. echo: an `echoId` from the snapshot.
   * team: member keys joined with "+", main character first.
   */
  key: string;
  /** A short tag such as "Signature", "Replace this" or "Equip this instead". */
  label?: string;
  /** Rotation damage change in percent, from the snapshot. */
  deltaPct?: number;
};

export type AgentErrorCode =
  | "unauthorized"
  | "forbidden"
  | "disabled"
  | "not_configured"
  | "bad_request"
  | "rate_limited"
  | "too_many_steps"
  | "upstream_error";

export type AgentUsage = {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  /** Estimated from AGENT_PRICE_* when the server knows the model's prices. */
  costUsd: number | null;
};

export type AgentEvent =
  | { type: "RUN_STARTED" }
  | { type: "STEP_STARTED"; id: string; label: string; parentId?: string }
  | { type: "STEP_FINISHED"; id: string }
  | { type: "TEXT_MESSAGE_CONTENT"; delta: string }
  | { type: "CARD"; card: AgentCard }
  | { type: "RUN_FINISHED"; usage: AgentUsage }
  | { type: "RUN_ERROR"; code: AgentErrorCode; message: string };

/** One server-sent event frame. */
export function encodeAgentEvent(event: AgentEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

/**
 * Splits buffered SSE text into complete events plus the unfinished tail.
 * Frames that aren't valid JSON events are skipped.
 */
export function decodeAgentEvents(buffer: string): { events: AgentEvent[]; rest: string } {
  const events: AgentEvent[] = [];
  const frames = buffer.split("\n\n");
  const rest = frames.pop() ?? "";
  for (const frame of frames) {
    const data = frame
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");
    if (!data) continue;
    try {
      const parsed = JSON.parse(data);
      if (parsed && typeof parsed.type === "string") events.push(parsed as AgentEvent);
    } catch {
      // A malformed frame is dropped rather than ending the stream.
    }
  }
  return { events, rest };
}

// ---- Snapshot: what the browser precomputes with the calculator ----

export type AgentSubstat = { stat: string; value: number };

export type AgentEcho = {
  echoId: string | null;
  key: string | null;
  name: string | null;
  cost: number | null;
  /** 2-5 (5 is gold). */
  rarity: number | null;
  mainStat: string | null;
  set: string | null;
  substats: AgentSubstat[];
  /** Substat Score, 0-100, against this character's weights. */
  score: number | null;
};

export type AgentStat = { key: string; label: string; value: string };

export type AgentBuild = {
  characterKey: string;
  name: string;
  element: string | null;
  weaponType: string | null;
  level: string;
  /** Highest sequence node switched on (0-6). */
  sequence: number;
  talents: Record<string, number>;
  weapon: { key: string; name: string; refinement: number; level: string } | null;
  /** Slot order, 5 entries; an empty slot has every field null. */
  echoes: AgentEcho[];
  stats: AgentStat[];
  rotation: { damage: number; damageType: string } | null;
};

export type AgentRosterEntry = { key: string; name: string; level: string; sequence: number };

export type AgentWeaponOption = {
  key: string;
  name: string;
  rarity: number;
  /** Change vs. the current weapon at R1, passives as stored ("stat only") and at max. */
  statOnlyPct: number | null;
  fullyBuffedPct: number | null;
};

export type AgentEchoUpgrade = {
  slot: number;
  current: AgentEcho;
  candidates: Array<AgentEcho & { deltaPct: number }>;
};

export type AgentTuningPick = {
  echo: AgentEcho;
  tunedCount: number;
  /** Chance (0-100) to reach double crit from here. */
  chancePct: number;
  tag: "keep" | "baseline" | "fodder";
};

export type AgentSnapshot = {
  version: number;
  characterKey: string | null;
  build: AgentBuild | null;
  roster: AgentRosterEntry[];
  weapons: AgentWeaponOption[];
  echoUpgrades: AgentEchoUpgrade[];
  tuning: AgentTuningPick[];
};

export function emptyAgentSnapshot(characterKey: string | null = null): AgentSnapshot {
  return {
    version: AGENT_SNAPSHOT_VERSION,
    characterKey,
    build: null,
    roster: [],
    weapons: [],
    echoUpgrades: [],
    tuning: [],
  };
}
