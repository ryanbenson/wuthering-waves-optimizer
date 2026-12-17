/**
 * Request validation for POST /api/agent/chat (ADR 0065). The snapshot comes
 * from the browser, so it's checked like any untrusted input: known fields
 * only (zod drops the rest), bounded strings and lists, numbers that are
 * finite. The schemas are typed against src/agent/protocol.ts so the two
 * can't drift.
 */
import { z } from "zod";
import {
  AGENT_MAX_MESSAGE_CHARS,
  AGENT_MAX_MESSAGES,
  AGENT_SNAPSHOT_VERSION,
  type AgentChatMessage,
  type AgentEcho,
  type AgentIntent,
  type AgentSnapshot,
} from "../../../src/agent/protocol.js";

/** Matches ROTATION_TOP_ATTACKS in src/agent/snapshot.ts (not imported: that module pulls in the calculator). */
const ROTATION_TOP_ATTACKS = 6;

const key = z.string().trim().min(1).max(80);
const label = z.string().max(120);
const num = z.number().finite();
const nullableKey = key.nullable();

const echo: z.ZodType<AgentEcho> = z.object({
  echoId: z.string().max(80).nullable(),
  key: nullableKey,
  name: label.nullable(),
  cost: num.nullable(),
  rarity: num.nullable(),
  mainStat: z.string().max(40).nullable(),
  set: z.string().max(80).nullable(),
  substats: z.array(z.object({ stat: z.string().max(40), value: num })).max(5),
  score: num.nullable(),
  grade: z.string().max(4).nullable(),
  provisional: z.boolean(),
  inInventory: z.boolean(),
});

const snapshot: z.ZodType<AgentSnapshot> = z.object({
  version: z.literal(AGENT_SNAPSHOT_VERSION),
  characterKey: nullableKey,
  build: z
    .object({
      characterKey: key,
      name: label,
      element: z.string().max(20).nullable(),
      weaponType: z.string().max(20).nullable(),
      level: z.string().max(8),
      sequence: z.number().int().min(0).max(6),
      talents: z.record(z.string().max(20), num),
      weapon: z.object({ key, name: label, refinement: z.number().int().min(1).max(5), level: z.string().max(8) }).nullable(),
      echoes: z.array(echo).max(5),
      stats: z.array(z.object({ key: z.string().max(40), label, value: z.string().max(20) })).max(20),
      rotation: z
        .object({
          damage: num,
          damageType: z.string().max(20),
          label: label.optional(),
          topAttacks: z
            .array(z.object({ label, type: z.string().max(40), damage: num, times: z.number().int().min(1).max(999), sharePct: num }))
            .max(ROTATION_TOP_ATTACKS)
            .optional(),
        })
        .nullable(),
      enemy: z.object({ level: num, baseDef: num.default(800), type: z.string().max(40), resistancePct: num }),
      prioritySubstats: z.array(z.string().max(40)).max(13),
    })
    .nullable(),
  roster: z.array(z.object({ key, name: label, level: z.string().max(8), sequence: z.number().int().min(0).max(6) })).max(200),
  weapons: z
    .array(
      z.object({
        key,
        name: label,
        rarity: z.number().int().min(1).max(5),
        statOnlyPct: num.nullable(),
        fullyBuffedPct: num.nullable(),
      }),
    )
    .max(80),
  echoUpgrades: z
    .array(
      z.object({
        slot: z.number().int().min(0).max(4),
        current: echo,
        missingPrioritySubstats: z.array(z.string().max(40)).max(13),
        candidates: z.array(z.intersection(echo, z.object({ deltaPct: num, equippedBy: z.array(z.string().max(40)).max(10) }))).max(10),
      }),
    )
    .max(5),
  tuning: z
    .array(
      z.object({
        echo,
        tunedCount: z.number().int().min(0).max(5),
        chancePct: num,
        tag: z.enum(["keep", "baseline", "fodder"]),
      }),
    )
    .max(10),
  substatRolls: z.array(z.object({ stat: z.string().max(40), rollValue: num, gainPct: num })).max(13),
  nextSequence: z.object({ sequence: z.number().int().min(1).max(6), gainPct: num }).nullable(),
});

const message: z.ZodType<AgentChatMessage> = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(AGENT_MAX_MESSAGE_CHARS * 8),
});

export const chatRequestSchema = z.object({
  messages: z
    .array(message)
    .min(1)
    .max(AGENT_MAX_MESSAGES)
    .refine((messages) => messages[messages.length - 1]?.role === "user", "the last message must be the user's")
    .refine(
      (messages) => messages.every((m) => m.role !== "user" || (m.content.trim() && m.content.length <= AGENT_MAX_MESSAGE_CHARS)),
      `user messages are 1-${AGENT_MAX_MESSAGE_CHARS} characters`,
    ),
  snapshot,
  intent: (z.object({ kind: z.literal("kitSummary"), characterKey: key }) satisfies z.ZodType<AgentIntent>).optional(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
