/**
 * Auth API configuration, read from environment variables (ADR 0064).
 * Written against web-standard APIs only (no Node imports) so the same code
 * runs as a Vercel function, in the Vite dev middleware and in Vitest.
 */

export type AuthConfig = {
  clientId: string;
  clientSecret: string;
  guildId: string;
  roleId: string;
  sessionSecret: string;
  /** Bumping AUTH_SESSION_VERSION logs every session out. */
  sessionVersion: number;
  /** Optional fixed public origin (e.g. https://www.wutheringtools.com); defaults to the request's. */
  origin: string | null;
};

export type Env = Record<string, string | undefined>;

export function processEnv(): Env {
  return (globalThis as { process?: { env: Env } }).process?.env ?? {};
}

/** The config, or null when sign-in isn't set up (local dev, preview deploys without secrets). */
export function readAuthConfig(env: Env = processEnv()): AuthConfig | null {
  const clientId = env.DISCORD_CLIENT_ID?.trim();
  const clientSecret = env.DISCORD_CLIENT_SECRET?.trim();
  const guildId = env.DISCORD_GUILD_ID?.trim();
  const roleId = env.DISCORD_ROLE_ID?.trim();
  const sessionSecret = env.AUTH_SESSION_SECRET?.trim();
  if (!clientId || !clientSecret || !guildId || !roleId || !sessionSecret) {
    return null;
  }
  const version = Number.parseInt(env.AUTH_SESSION_VERSION ?? "1", 10);
  return {
    clientId,
    clientSecret,
    guildId,
    roleId,
    sessionSecret,
    sessionVersion: Number.isFinite(version) ? version : 1,
    origin: env.AUTH_ORIGIN?.trim().replace(/\/+$/, "") || null,
  };
}

/** The site origin redirects and the Discord redirect_uri are built from. */
export function publicOrigin(request: Request, config: Pick<AuthConfig, "origin"> | null): string {
  return config?.origin ?? new URL(request.url).origin;
}

export const CALLBACK_PATH = "/api/auth/discord/callback";
