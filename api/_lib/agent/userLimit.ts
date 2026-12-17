/**
 * Per-user message limits for the build assistant (#776, ADR 0066): fixed
 * hour and day windows, counted before any model call.
 *
 * The count lives in Upstash Redis when it's configured, so every Vercel
 * instance shares it. Otherwise it's an in-memory count, which only limits
 * each instance separately (local dev, or a deploy without the store).
 * Keys are an HMAC of the Discord id, never the id itself, and expire with
 * their window. If the store fails, the message is allowed: the per-message
 * budget still bounds the cost, and an outage shouldn't switch the assistant off.
 */

export type UserLimits = { perHour: number; perDay: number };

export type LimitCounter = { key: string; ttlSeconds: number };

/**
 * increment: adds one to each counter (creating it with its TTL) and returns the new counts, in order.
 * peek: the current counts (0 when missing), without changing them (#782).
 */
export type LimitStore = {
  increment: (counters: LimitCounter[]) => Promise<number[]>;
  peek: (keys: string[]) => Promise<number[]>;
};

export type UserLimitResult =
  | { allowed: true; remaining: { hour: number; day: number } }
  | { allowed: true; storeError: string }
  | { allowed: false; window: "hour" | "day"; retryAfterSeconds: number };

const HOUR = 3600;
const DAY = 86_400;

export async function checkUserLimit(input: {
  userId: string;
  secret: string;
  limits: UserLimits;
  store: LimitStore;
  now?: number;
}): Promise<UserLimitResult> {
  const { nowSeconds, hourBucket, dayBucket, hourKey, dayKey } = await limitKeys(input);
  let counts: number[];
  try {
    counts = await input.store.increment([
      { key: hourKey, ttlSeconds: HOUR },
      { key: dayKey, ttlSeconds: DAY },
    ]);
  } catch (error) {
    return { allowed: true, storeError: error instanceof Error ? error.message.slice(0, 120) : "store_failed" };
  }
  const [hourCount = 0, dayCount = 0] = counts;
  if (dayCount > input.limits.perDay) {
    return { allowed: false, window: "day", retryAfterSeconds: (dayBucket + 1) * DAY - nowSeconds };
  }
  if (hourCount > input.limits.perHour) {
    return { allowed: false, window: "hour", retryAfterSeconds: (hourBucket + 1) * HOUR - nowSeconds };
  }
  return {
    allowed: true,
    remaining: {
      hour: Math.max(0, input.limits.perHour - hourCount),
      day: Math.max(0, input.limits.perDay - dayCount),
    },
  };
}

async function limitKeys(input: { userId: string; secret: string; now?: number }) {
  const nowSeconds = Math.floor((input.now ?? Date.now()) / 1000);
  const id = await hashUserId(input.userId, input.secret);
  const hourBucket = Math.floor(nowSeconds / HOUR);
  const dayBucket = Math.floor(nowSeconds / DAY);
  return { nowSeconds, hourBucket, dayBucket, hourKey: `agent:limit:${id}:h:${hourBucket}`, dayKey: `agent:limit:${id}:d:${dayBucket}` };
}

/**
 * Messages left this hour and day without using one (#782): for an answer
 * that doesn't count, such as a cached kit summary. Null if the store fails.
 */
export async function peekUserLimit(input: {
  userId: string;
  secret: string;
  limits: UserLimits;
  store: LimitStore;
  now?: number;
}): Promise<{ hour: number; day: number } | null> {
  const { hourKey, dayKey } = await limitKeys(input);
  try {
    const [hourCount = 0, dayCount = 0] = await input.store.peek([hourKey, dayKey]);
    return { hour: Math.max(0, input.limits.perHour - hourCount), day: Math.max(0, input.limits.perDay - dayCount) };
  } catch {
    return null;
  }
}

/** The message shown when a user is over the limit. */
export function userLimitMessage(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));
  const wait =
    minutes < 60
      ? `${minutes} minute${minutes === 1 ? "" : "s"}`
      : `${Math.ceil(minutes / 60)} hour${Math.ceil(minutes / 60) === 1 ? "" : "s"}`;
  return `You've hit the assistant's limit for now. Try again in ${wait}.`;
}

/** HMAC-SHA256 of the user id with the session secret, hex, shortened: the stored key never holds the id. */
export async function hashUserId(userId: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(`agent-limit:${userId}`)));
  return Array.from(signature.subarray(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Upstash Redis over its REST API: one pipeline request per message, no client library. */
export function createUpstashStore(
  config: { url: string; token: string },
  fetchFn: typeof fetch = fetch,
  timeoutMs = 1500,
): LimitStore {
  return {
    async increment(counters) {
      const commands = counters.flatMap(({ key, ttlSeconds }) => [
        ["INCR", key],
        ["EXPIRE", key, String(ttlSeconds), "NX"],
      ]);
      const response = await fetchFn(`${config.url.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(commands),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`limit store returned ${response.status}`);
      const results = (await response.json()) as Array<{ result?: unknown; error?: string }>;
      return counters.map((_, i) => {
        const incr = results[i * 2];
        if (!incr || incr.error || typeof incr.result !== "number") throw new Error("limit store gave no count");
        return incr.result;
      });
    },
    async peek(keys) {
      const response = await fetchFn(config.url.replace(/\/$/, ""), {
        method: "POST",
        headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
        body: JSON.stringify(["MGET", ...keys]),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`limit store returned ${response.status}`);
      const body = (await response.json()) as { result?: unknown; error?: string };
      const counts = body.result;
      if (body.error || !Array.isArray(counts)) throw new Error("limit store gave no counts");
      // MGET gives null for a missing key, and counts as strings.
      return keys.map((_, i) => Number(counts[i]) || 0);
    },
  };
}

/** Counts in this instance's memory: the fallback without Upstash. */
export function createMemoryStore(): LimitStore {
  const counts = new Map<string, { count: number; expiresAt: number }>();
  return {
    async increment(counters) {
      const now = Date.now();
      for (const [key, entry] of counts) if (entry.expiresAt <= now) counts.delete(key);
      return counters.map(({ key, ttlSeconds }) => {
        const entry = counts.get(key) ?? { count: 0, expiresAt: now + ttlSeconds * 1000 };
        entry.count += 1;
        counts.set(key, entry);
        return entry.count;
      });
    },
    async peek(keys) {
      const now = Date.now();
      return keys.map((key) => {
        const entry = counts.get(key);
        return entry && entry.expiresAt > now ? entry.count : 0;
      });
    },
  };
}
