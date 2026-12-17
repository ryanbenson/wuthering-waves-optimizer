/**
 * The shared cache of kit summaries (#782, ADR 0067). Values are text the
 * model wrote from a character's kit data alone, so they hold nothing about
 * any user. Upstash Redis when it's configured (the same store as the
 * per-user limits), otherwise this instance's memory.
 */

/** 30 days: a changed kit, prompt or model gets a new key, so this only clears out old versions. */
export const SUMMARY_TTL_SECONDS = 30 * 86_400;

export type SummaryCache = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, ttlSeconds?: number) => Promise<void>;
};

/** Upstash Redis over its REST API: one command per call, no client library. */
export function createUpstashSummaryCache(
  config: { url: string; token: string },
  fetchFn: typeof fetch = fetch,
  timeoutMs = 1500,
): SummaryCache {
  async function command(args: string[]): Promise<unknown> {
    const response = await fetchFn(config.url.replace(/\/$/, ""), {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`summary cache returned ${response.status}`);
    const body = (await response.json()) as { result?: unknown; error?: string };
    if (body.error) throw new Error("summary cache gave an error");
    return body.result;
  }
  return {
    async get(key) {
      const result = await command(["GET", key]);
      return typeof result === "string" ? result : null;
    },
    async set(key, value, ttlSeconds = SUMMARY_TTL_SECONDS) {
      await command(["SET", key, value, "EX", String(ttlSeconds)]);
    },
  };
}

/** This instance's memory: the fallback without Upstash. */
export function createMemorySummaryCache(now: () => number = Date.now): SummaryCache {
  const entries = new Map<string, { value: string; expiresAt: number }>();
  return {
    async get(key) {
      const entry = entries.get(key);
      if (!entry) return null;
      if (entry.expiresAt <= now()) {
        entries.delete(key);
        return null;
      }
      return entry.value;
    },
    async set(key, value, ttlSeconds = SUMMARY_TTL_SECONDS) {
      entries.set(key, { value, expiresAt: now() + ttlSeconds * 1000 });
    },
  };
}
