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
};

export const DEFAULT_AGENT_MODEL = "gpt-6-luna";
export const DEFAULT_MAX_OUTPUT_TOKENS = 1200;
/** The default model's list prices (US$ per million tokens), for the readout only. */
export const DEFAULT_MODEL_PRICES = { input: 0.1, output: 0.5 };

const EFFORTS = ["minimal", "low", "medium", "high"] as const;

/** The config, or null when OPENAI_API_KEY isn't set (the assistant isn't configured). */
export function readAgentConfig(env: Env = processEnv()): AgentConfig | null {
  const apiKey = env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  const model = env.AGENT_MODEL?.trim() || DEFAULT_AGENT_MODEL;
  const maxTokens = Number.parseInt(env.AGENT_MAX_OUTPUT_TOKENS ?? "", 10);
  const effortValue = env.AGENT_REASONING_EFFORT?.trim().toLowerCase() ?? "low";
  const reasoningEffort = (EFFORTS as readonly string[]).includes(effortValue)
    ? (effortValue as AgentConfig["reasoningEffort"])
    : null;
  return {
    apiKey,
    enabled: env.AGENT_ENABLED?.trim().toLowerCase() === "true",
    model,
    advisorModel: env.AGENT_ADVISOR_MODEL?.trim() || model,
    maxOutputTokens: Number.isFinite(maxTokens) && maxTokens > 0 ? maxTokens : DEFAULT_MAX_OUTPUT_TOKENS,
    reasoningEffort,
    tracingDisabled: ["1", "true"].includes(env.OPENAI_AGENTS_DISABLE_TRACING?.trim().toLowerCase() ?? ""),
    traceSensitiveData: env.VERCEL_ENV !== "production",
    pricePerMillion: readPrices(env, model),
  };
}

function readPrices(env: Env, model: string): AgentConfig["pricePerMillion"] {
  const input = Number.parseFloat(env.AGENT_PRICE_INPUT_PER_M ?? "");
  const output = Number.parseFloat(env.AGENT_PRICE_OUTPUT_PER_M ?? "");
  if (Number.isFinite(input) && Number.isFinite(output)) return { input, output };
  return model === DEFAULT_AGENT_MODEL ? DEFAULT_MODEL_PRICES : null;
}
