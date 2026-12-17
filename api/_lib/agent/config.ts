/**
 * Build assistant configuration from environment variables (ADR 0065).
 * Every value is server-only: none of these may carry a VITE_ prefix, which
 * would put them in the browser bundle.
 */
import { processEnv, type Env } from "../config.js";

export type AgentConfig = {
  apiKey: string;
  /** AGENT_ENABLED=true; anything else answers 503 without calling OpenAI. */
  enabled: boolean;
  model: string;
  advisorModel: string;
  maxOutputTokens: number;
  /** Empty to send no reasoning setting (for models that don't take one). */
  reasoningEffort: "minimal" | "low" | "medium" | "high" | null;
  tracingDisabled: boolean;
  /** Traces keep prompts and tool output only outside production. */
  traceSensitiveData: boolean;
  /** US$ per million tokens, for the cost readout; null when unknown. */
  pricePerMillion: { input: number; output: number } | null;
  /** Hard caps for one message, across the orchestrator and the advisor (#776). */
  maxRequestsPerMessage: number;
  maxTokensPerMessage: number;
  /** Messages one user may send per hour and per day (#776). */
  userLimits: { perHour: number; perDay: number };
  /** Upstash Redis REST endpoint for the per-user counts and the shared kit summaries (#782); null keeps both in memory. */
  limitStore: { url: string; token: string } | null;
};

export const DEFAULT_AGENT_MODEL = "gpt-6-luna";
export const DEFAULT_MAX_OUTPUT_TOKENS = 1200;
export const DEFAULT_MAX_REQUESTS_PER_MESSAGE = 12;
export const DEFAULT_MAX_TOKENS_PER_MESSAGE = 60_000;
export const DEFAULT_USER_LIMITS = { perHour: 30, perDay: 150 };
/** The default model's list prices (US$ per million tokens), for the readout only. */
export const DEFAULT_MODEL_PRICES = { input: 0.1, output: 0.5 };

const EFFORTS = ["minimal", "low", "medium", "high"] as const;

/** The config, or null when OPENAI_API_KEY isn't set (the assistant isn't configured). */
export function readAgentConfig(env: Env = processEnv()): AgentConfig | null {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = env.AGENT_MODEL?.trim() || DEFAULT_AGENT_MODEL;
  const maxTokens = positiveInt(env.AGENT_MAX_OUTPUT_TOKENS);
  const effortValue = env.AGENT_REASONING_EFFORT?.trim().toLowerCase() ?? "low";
  const reasoningEffort = (EFFORTS as readonly string[]).includes(effortValue)
    ? (effortValue as AgentConfig["reasoningEffort"])
    : null;
  return {
    apiKey,
    enabled: env.AGENT_ENABLED?.trim().toLowerCase() === "true",
    model,
    advisorModel: env.AGENT_ADVISOR_MODEL?.trim() || model,
    maxOutputTokens: maxTokens ?? DEFAULT_MAX_OUTPUT_TOKENS,
    reasoningEffort,
    tracingDisabled: ["1", "true"].includes(env.OPENAI_AGENTS_DISABLE_TRACING?.trim().toLowerCase() ?? ""),
    traceSensitiveData: env.VERCEL_ENV !== "production",
    pricePerMillion: readPrices(env, model),
    maxRequestsPerMessage: positiveInt(env.AGENT_MAX_REQUESTS_PER_MESSAGE) ?? DEFAULT_MAX_REQUESTS_PER_MESSAGE,
    maxTokensPerMessage: positiveInt(env.AGENT_MAX_TOKENS_PER_MESSAGE) ?? DEFAULT_MAX_TOKENS_PER_MESSAGE,
    userLimits: {
      perHour: positiveInt(env.AGENT_USER_LIMIT_PER_HOUR) ?? DEFAULT_USER_LIMITS.perHour,
      perDay: positiveInt(env.AGENT_USER_LIMIT_PER_DAY) ?? DEFAULT_USER_LIMITS.perDay,
    },
    limitStore: readLimitStore(env),
  };
}

function positiveInt(value: string | undefined): number | null {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// The Vercel Marketplace's Upstash integration sets KV_REST_API_*; Upstash's own console gives UPSTASH_REDIS_REST_*.
function readLimitStore(env: Env): AgentConfig["limitStore"] {
  const url = (env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL)?.trim();
  const token = (env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN)?.trim();
  return url && token ? { url, token } : null;
}

function readPrices(env: Env, model: string): AgentConfig["pricePerMillion"] {
  const input = Number.parseFloat(env.AGENT_PRICE_INPUT_PER_M ?? "");
  const output = Number.parseFloat(env.AGENT_PRICE_OUTPUT_PER_M ?? "");
  if (Number.isFinite(input) && Number.isFinite(output)) return { input, output };
  return model === DEFAULT_AGENT_MODEL ? DEFAULT_MODEL_PRICES : null;
}
