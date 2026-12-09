/**
 * The auth endpoints' logic (ADR 0064), with config and fetch passed in so
 * Vercel functions, the Vite dev middleware and tests share one code path.
 * Each file under api/auth/ is a thin wrapper around one of these.
 */

import { CALLBACK_PATH, publicOrigin, type AuthConfig } from "./config.js";
import { clearCookie, isSecureRequest, readCookie, serializeCookie } from "./cookies.js";
import {
  buildAuthorizeUrl,
  exchangeCode,
  fetchGuildMember,
  hasRequiredRole,
  memberDisplayName,
  revokeToken,
  type FetchLike,
} from "./discord.js";
import {
  GRANT_PRIVATE,
  SESSION_MAX_AGE_SECONDS,
  clearSessionCookie,
  nowSeconds,
  randomToken,
  readSessionCookie,
  sessionCookie,
  signSession,
  verifySession,
  type SessionPayload,
} from "./session.js";

export const STATE_COOKIE = "wwo_oauth_state";
const STATE_COOKIE_PATH = "/api/auth";
const STATE_MAX_AGE_SECONDS = 10 * 60;

export type LoginError = "not-authorized" | "cancelled" | "failed" | "not-configured";

export type SessionResponse =
  | { configured: boolean; loggedIn: false }
  | { configured: true; loggedIn: true; user: { id: string; name: string }; grants: string[] };

const NO_STORE = { "Cache-Control": "no-store" };

function redirect(location: string, cookies: string[] = []): Response {
  const headers = new Headers({ Location: location, ...NO_STORE });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function json(body: unknown, status = 200, cookies: string[] = []): Response {
  const headers = new Headers({ "Content-Type": "application/json", ...NO_STORE });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

function loginErrorUrl(origin: string, error: LoginError): string {
  return `${origin}/login?error=${error}`;
}

/** GET /api/auth/discord/start — sends the browser to Discord with a fresh state value. */
export function handleStart(request: Request, config: AuthConfig | null): Response {
  const origin = publicOrigin(request, config);
  if (!config) return redirect(loginErrorUrl(origin, "not-configured"));
  const state = randomToken();
  const secure = isSecureRequest(request);
  return redirect(buildAuthorizeUrl(config, `${origin}${CALLBACK_PATH}`, state), [
    serializeCookie(STATE_COOKIE, state, { maxAge: STATE_MAX_AGE_SECONDS, path: STATE_COOKIE_PATH, secure }),
  ]);
}

/**
 * GET /api/auth/discord/callback — checks state, asks Discord for the user's
 * roles in our server, and signs a session only when they have the role.
 * The Discord token is revoked and never stored.
 */
export async function handleCallback(
  request: Request,
  config: AuthConfig | null,
  fetchFn: FetchLike,
): Promise<Response> {
  const origin = publicOrigin(request, config);
  const secure = isSecureRequest(request);
  const clearState = clearCookie(STATE_COOKIE, STATE_COOKIE_PATH, secure);
  const fail = (error: LoginError) => redirect(loginErrorUrl(origin, error), [clearState]);

  if (!config) return fail("not-configured");

  const url = new URL(request.url);
  const expectedState = readCookie(request, STATE_COOKIE);
  const state = url.searchParams.get("state");
  if (!expectedState || !state || state !== expectedState) return fail("failed");
  if (url.searchParams.get("error")) return fail("cancelled");
  const code = url.searchParams.get("code");
  if (!code) return fail("failed");

  try {
    const accessToken = await exchangeCode(fetchFn, config, code, `${origin}${CALLBACK_PATH}`);
    if (!accessToken) return fail("failed");
    const member = await fetchGuildMember(fetchFn, accessToken, config.guildId);
    await revokeToken(fetchFn, config, accessToken);

    if (!member?.user?.id || !hasRequiredRole(member, config.roleId)) return fail("not-authorized");

    const now = nowSeconds();
    const payload: SessionPayload = {
      v: config.sessionVersion,
      sub: member.user.id,
      name: memberDisplayName(member),
      grants: [GRANT_PRIVATE],
      checkedAt: now,
      exp: now + SESSION_MAX_AGE_SECONDS,
    };
    const token = await signSession(payload, config.sessionSecret);
    return redirect(`${origin}/`, [clearState, sessionCookie(token, secure)]);
  } catch (error) {
    console.error("Discord sign-in failed", error);
    return fail("failed");
  }
}

/** The verified session on this request, or null. */
export async function getSession(request: Request, config: AuthConfig | null): Promise<SessionPayload | null> {
  if (!config) return null;
  return verifySession(readSessionCookie(request), config.sessionSecret, config.sessionVersion);
}

/** GET /api/auth/session — who's logged in, for the app's UI. Never the source of truth for access. */
export async function handleSession(request: Request, config: AuthConfig | null): Promise<Response> {
  if (!config) return json({ configured: false, loggedIn: false } satisfies SessionResponse);
  const session = await getSession(request, config);
  if (!session) {
    // Drop an expired/forged/old-version cookie so the browser stops sending it.
    const stale = readSessionCookie(request) ? [clearSessionCookie(isSecureRequest(request))] : [];
    return json({ configured: true, loggedIn: false } satisfies SessionResponse, 200, stale);
  }
  return json({
    configured: true,
    loggedIn: true,
    user: { id: session.sub, name: session.name },
    grants: session.grants,
  } satisfies SessionResponse);
}

/** Same-site check for state-changing POSTs, so another site can't log you out. */
export function isSameOrigin(request: Request, config: AuthConfig | null): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    return origin === new URL(request.url).origin || origin === config?.origin;
  }
  return request.headers.get("sec-fetch-site") === "same-origin";
}

/** POST /api/auth/logout — clears the session cookie. */
export function handleLogout(request: Request, config: AuthConfig | null): Response {
  if (request.method !== "POST") {
    return json({ error: "method-not-allowed" }, 405);
  }
  if (!isSameOrigin(request, config)) {
    return json({ error: "forbidden" }, 403);
  }
  return new Response(null, {
    status: 204,
    headers: { "Set-Cookie": clearSessionCookie(isSecureRequest(request)), ...NO_STORE },
  });
}

/**
 * For future private endpoints: the session when it holds `grant`, otherwise
 * a 401 (not logged in) or 403 (logged in without it) response to return.
 * This server-side check is what actually protects a private feature.
 */
export async function requireGrant(
  request: Request,
  config: AuthConfig | null,
  grant: string,
): Promise<{ session: SessionPayload; response?: never } | { session?: never; response: Response }> {
  const session = await getSession(request, config);
  if (!session) return { response: json({ error: "unauthorized" }, 401) };
  if (!session.grants.includes(grant)) return { response: json({ error: "forbidden" }, 403) };
  return { session };
}
