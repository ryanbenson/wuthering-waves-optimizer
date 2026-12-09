/** Discord OAuth2 calls for the auth API (ADR 0064). `fetch` is passed in so tests stay offline. */

import type { AuthConfig } from "./config.js";

export const DISCORD_API = "https://discord.com/api/v10";
export const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
/** identify: who you are; guilds.members.read: your roles in the one server we check. */
export const DISCORD_SCOPES = "identify guilds.members.read";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export type DiscordMember = {
  roles: string[];
  nick?: string | null;
  user?: { id: string; username: string; global_name?: string | null };
};

export function buildAuthorizeUrl(config: Pick<AuthConfig, "clientId">, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    scope: DISCORD_SCOPES,
    redirect_uri: redirectUri,
    state,
    prompt: "none",
  });
  return `${DISCORD_AUTHORIZE_URL}?${params.toString()}`;
}

function basicAuth(config: Pick<AuthConfig, "clientId" | "clientSecret">): string {
  return `Basic ${btoa(`${config.clientId}:${config.clientSecret}`)}`;
}

/** Exchanges the authorization code for an access token; null when Discord refuses. */
export async function exchangeCode(
  fetchFn: FetchLike,
  config: Pick<AuthConfig, "clientId" | "clientSecret">,
  code: string,
  redirectUri: string,
): Promise<string | null> {
  const response = await fetchFn(`${DISCORD_API}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: basicAuth(config),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri }).toString(),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { access_token?: unknown };
  return typeof data.access_token === "string" ? data.access_token : null;
}

/** The user's member record in `guildId`, or null when they aren't in the server. Throws on other errors. */
export async function fetchGuildMember(
  fetchFn: FetchLike,
  accessToken: string,
  guildId: string,
): Promise<DiscordMember | null> {
  const response = await fetchFn(`${DISCORD_API}/users/@me/guilds/${encodeURIComponent(guildId)}/member`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Discord member lookup failed: ${response.status}`);
  }
  const data = (await response.json()) as Partial<DiscordMember>;
  return { roles: Array.isArray(data.roles) ? data.roles : [], nick: data.nick ?? null, user: data.user };
}

/** Best effort: we never keep the token, so tell Discord it's done. */
export async function revokeToken(
  fetchFn: FetchLike,
  config: Pick<AuthConfig, "clientId" | "clientSecret">,
  accessToken: string,
): Promise<void> {
  try {
    await fetchFn(`${DISCORD_API}/oauth2/token/revoke`, {
      method: "POST",
      headers: {
        Authorization: basicAuth(config),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ token: accessToken, token_type_hint: "access_token" }).toString(),
    });
  } catch {
    // Ignored: the token expires on its own.
  }
}

export function hasRequiredRole(member: DiscordMember | null, roleId: string): boolean {
  return Boolean(member && member.roles.includes(roleId));
}

export function memberDisplayName(member: DiscordMember): string {
  return member.nick || member.user?.global_name || member.user?.username || "Discord user";
}
