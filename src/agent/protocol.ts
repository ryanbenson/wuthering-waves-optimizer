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
/**
 * Bumped when the snapshot's shape or units change (2: every *Pct is a percent,
 * echoes carry grades, every slot is listed; 3: echoes carry inInventory,
 * replacements carry equippedBy; 4: build.enemy, rotation.topAttacks,
 * substatRolls and nextSequence, #781). Only the server checks it.
 */
export const AGENT_SNAPSHOT_VERSION = 4;

export type AgentRole = "user" | "assistant";

export type AgentChatMessage = { role: AgentRole; content: string };

/**
 * What a suggested question asks for, so the server can recognise it without
 * reading the wording (#782). Typed questions never carry one.
 * kitSummary: "How does {name} work?", answered from a cache shared by all users.
 */
export type AgentIntent = { kind: "kitSummary"; characterKey: string };

export type AgentChatRequest = {
  messages: AgentChatMessage[];
  snapshot: AgentSnapshot;
  intent?: AgentIntent;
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
  /** Percent, e.g. 34.2 for +34.2%. */
  deltaPct?: number;
};

export type AgentErrorCode =
  | "unauthorized"
  | "forbidden"
  | "disabled"
  | "not_configured"
  | "bad_request"
  | "rate_limited"
  /** This user sent too many messages this hour or day (#776). */
  | "user_rate_limited"
  | "too_many_steps"
  /** One message needed more model calls or tokens than allowed (#776). */
  | "budget_exceeded"
  | "upstream_error";

export type AgentUsage = {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  /** Estimated from AGENT_PRICE_* when the server knows the model's prices. */
  costUsd: number | null;
};

/** Messages this user has left in the current hour and day (#778). */
export type AgentRemaining = { hour: number; day: number };

export type AgentEvent =
  /** `remaining`: absent when the server couldn't count (no store, or it failed). */
  | { type: "RUN_STARTED"; remaining?: AgentRemaining }
  | { type: "STEP_STARTED"; id: string; label: string; parentId?: string }
  | { type: "STEP_FINISHED"; id: string }
  | { type: "TEXT_MESSAGE_CONTENT"; delta: string }
  | { type: "CARD"; card: AgentCard }
  /**
   * `unverified`: numbers in the answer that no tool or message in the
   * conversation gave (#770). Absent when every number checked out.
   * `truncated`: the reply hit the length limit and stops early (#776).
   */
  | { type: "RUN_FINISHED"; usage: AgentUsage; unverified?: string[]; truncated?: boolean }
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
  /** The Substat Score's letter grade, as the echo tiles show it (E, D, C, B, A, S, SS, SSS). */
  grade: string | null;
  /** True while the echo has fewer than 5 substats (the tiles add a "*"). */
  provisional: boolean;
  /**
   * False for an echo saved on the character but not found in the inventory
   * (#773): it's still graded, but has no echoId, so no card.
   */
  inInventory: boolean;
};

export type AgentStat = { key: string; label: string; value: string };

export type AgentEnemy = {
  level: number;
  /** Base DEF before level scaling: 800 for most enemies, 1600 at Defense Level 3 (#791). */
  baseDef: number;
  /** "Calamity", "Overlord", ... as the enemy settings name it. */
  type: string;
  /** The resistance that applies to this character's element, in percent (10 for 10%). */
  resistancePct: number;
};

/** One attack's part of the rotation, repeats merged (#781). */
export type AgentRotationAttack = {
  label: string;
  /** The attack's type, e.g. "Resonance Skill", "Echo". */
  type: string;
  /** Total across every use of the attack in the rotation. */
  damage: number;
  /** How many times the rotation uses the attack (rows merged, counts added). */
  times: number;
  /** Percent of the rotation's total (41.2 for 41.2%). */
  sharePct: number;
};

export type AgentRotation = {
  damage: number;
  damageType: string;
  /** The rotation's name, or the attack's label when the target is one attack. */
  label?: string;
  /** Up to ROTATION_TOP_ATTACKS attacks, biggest first. Absent when the target is one attack. */
  topAttacks?: AgentRotationAttack[];
};

/** One average roll of a priority substat, added to the build and measured (#781). */
export type AgentSubstatRoll = {
  stat: string;
  /** The roll's size: a percent for percent stats (7.5 = 7.5%), points for flat ones. */
  rollValue: number;
  /** Rotation damage change in percent. */
  gainPct: number;
};

/** The next sequence node switched on, measured against the current rotation (#781). */
export type AgentNextSequence = {
  sequence: number;
  /** Rotation damage change in percent, from the node's buffs only. */
  gainPct: number;
};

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
  rotation: AgentRotation | null;
  /** The enemy the calculator's damage assumes (the character's enemy settings), #781. */
  enemy: AgentEnemy;
  /** The character's priority substats (labels, highest weight first), from the Substat Score weights. */
  prioritySubstats: string[];
};

export type AgentRosterEntry = { key: string; name: string; level: string; sequence: number };

export type AgentWeaponOption = {
  key: string;
  name: string;
  rarity: number;
  /**
   * Rotation damage change vs. the user's current weapon (at its current
   * refinement), with this weapon at R1. Percent, e.g. 34.2 for +34.2%.
   * statOnlyPct: passive off (a lower bound). fullyBuffedPct: passive fully
   * active, the number the weapon browser shows.
   */
  statOnlyPct: number | null;
  fullyBuffedPct: number | null;
};

/** One equipped slot (0-based). Every equipped slot is listed, even with no candidates. */
export type AgentEchoUpgrade = {
  slot: number;
  current: AgentEcho;
  /** The character's priority substats this echo doesn't have, by label. */
  missingPrioritySubstats: string[];
  /**
   * Better inventory echoes of the same cost; deltaPct is the rotation damage
   * change in percent (6.2 for +6.2%). equippedBy: other resonators wearing
   * it now, by name (#773).
   */
  candidates: Array<AgentEcho & { deltaPct: number; equippedBy: string[] }>;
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
  /** Sorted by gain. Empty without a rotation or priority substats. */
  substatRolls: AgentSubstatRoll[];
  /** Null at max sequence, or with no rotation to measure. */
  nextSequence: AgentNextSequence | null;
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
    substatRolls: [],
    nextSequence: null,
  };
}
