// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import type { AuthConfig } from "../../api/_lib/config";
import { hasRequiredRole, type FetchLike } from "../../api/_lib/discord";
import {
  STATE_COOKIE,
  handleCallback,
  handleLogout,
  handleSession,
  handleStart,
  requireGrant,
} from "../../api/_lib/handlers";
import { GRANT_PRIVATE, SESSION_COOKIE, signSession, nowSeconds } from "../../api/_lib/session";

const ORIGIN = "https://www.wutheringtools.com";
const CONFIG: AuthConfig = {
  clientId: "client-id",
  clientSecret: "client-secret",
  guildId: "guild-1",
  roleId: "role-ok",
  sessionSecret: "test-session-secret",
  sessionVersion: 1,
  origin: null,
};

function setCookies(response: Response): string[] {
  return response.headers.getSetCookie();
}

function cookieValue(response: Response, name: string): string | undefined {
  const cookie = setCookies(response).find((c) => c.startsWith(`${name}=`));
  return cookie?.split(";")[0].slice(name.length + 1);
}

function callbackRequest(params: Record<string, string>, stateCookie: string | null = "state-1") {
  const url = new URL(`${ORIGIN}/api/auth/discord/callback`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = {};
  if (stateCookie) headers.cookie = `${STATE_COOKIE}=${stateCookie}`;
  return new Request(url, { headers });
}

/** A fake Discord: token exchange, member lookup (status + body), revoke. */
function fakeDiscord(member: { status: number; body?: unknown }, tokenOk = true) {
  const calls: string[] = [];
  const fetchFn: FetchLike = vi.fn(async (input: string) => {
    calls.push(input);
    if (input.endsWith("/oauth2/token")) {
      return tokenOk
        ? Response.json({ access_token: "discord-token" })
        : new Response("bad", { status: 400 });
    }
    if (input.endsWith("/oauth2/token/revoke")) return new Response(null, { status: 200 });
    if (input.includes("/users/@me/guilds/")) {
      return member.body === undefined
        ? new Response(null, { status: member.status })
        : Response.json(member.body, { status: member.status });
    }
    throw new Error(`unexpected fetch ${input}`);
  });
  return { fetchFn, calls };
}

const MEMBER_WITH_ROLE = {
  roles: ["other", "role-ok"],
  nick: null,
  user: { id: "42", username: "rover", global_name: "Rover" },
};

async function sessionCookieFor(grants: string[] = [GRANT_PRIVATE], v = 1) {
  const now = nowSeconds();
  const token = await signSession(
    { v, sub: "42", name: "Rover", grants, checkedAt: now, exp: now + 3600 },
    CONFIG.sessionSecret,
  );
  return `${SESSION_COOKIE}=${token}`;
}

describe("handleStart", () => {
  it("redirects to Discord with state, scopes and our callback, and sets the state cookie", () => {
    const response = handleStart(new Request(`${ORIGIN}/api/auth/discord/start`), CONFIG);
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location")!);
    expect(location.origin + location.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(location.searchParams.get("client_id")).toBe("client-id");
    expect(location.searchParams.get("scope")).toBe("identify guilds.members.read");
    expect(location.searchParams.get("redirect_uri")).toBe(`${ORIGIN}/api/auth/discord/callback`);
    const state = location.searchParams.get("state");
    expect(state).toBeTruthy();
    expect(cookieValue(response, STATE_COOKIE)).toBe(state);
    expect(setCookies(response)[0]).toContain("HttpOnly");
  });

  it("uses AUTH_ORIGIN for the redirect_uri when set", () => {
    const response = handleStart(new Request("https://internal.vercel.app/api/auth/discord/start"), {
      ...CONFIG,
      origin: ORIGIN,
    });
    const location = new URL(response.headers.get("location")!);
    expect(location.searchParams.get("redirect_uri")).toBe(`${ORIGIN}/api/auth/discord/callback`);
  });

  it("sends the user back to /login when sign-in isn't configured", () => {
    const response = handleStart(new Request(`${ORIGIN}/api/auth/discord/start`), null);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=not-configured`);
  });
});

describe("handleCallback", () => {
  it("signs a session and lands on / when the member has the role", async () => {
    const { fetchFn, calls } = fakeDiscord({ status: 200, body: MEMBER_WITH_ROLE });
    const response = await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), CONFIG, fetchFn);

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/`);
    expect(cookieValue(response, STATE_COOKIE)).toBe("");
    expect(cookieValue(response, SESSION_COOKIE)).toBeTruthy();
    expect(calls.some((c) => c.endsWith("/users/@me/guilds/guild-1/member"))).toBe(true);
    expect(calls.some((c) => c.endsWith("/oauth2/token/revoke"))).toBe(true);

    const session = await handleSession(
      new Request(`${ORIGIN}/api/auth/session`, {
        headers: { cookie: `${SESSION_COOKIE}=${cookieValue(response, SESSION_COOKIE)}` },
      }),
      CONFIG,
    );
    expect(await session.json()).toEqual({
      configured: true,
      loggedIn: true,
      user: { id: "42", name: "Rover" },
      grants: [GRANT_PRIVATE],
    });
  });

  it("rejects a member without the role", async () => {
    const { fetchFn } = fakeDiscord({ status: 200, body: { ...MEMBER_WITH_ROLE, roles: ["other"] } });
    const response = await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), CONFIG, fetchFn);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=not-authorized`);
    expect(cookieValue(response, SESSION_COOKIE)).toBeUndefined();
  });

  it("rejects someone who isn't in the server", async () => {
    const { fetchFn } = fakeDiscord({ status: 404 });
    const response = await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), CONFIG, fetchFn);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=not-authorized`);
    expect(cookieValue(response, SESSION_COOKIE)).toBeUndefined();
  });

  it("fails on a state mismatch or a missing state cookie, before calling Discord", async () => {
    for (const request of [
      callbackRequest({ code: "abc", state: "forged" }),
      callbackRequest({ code: "abc", state: "state-1" }, null),
    ]) {
      const { fetchFn } = fakeDiscord({ status: 200, body: MEMBER_WITH_ROLE });
      const response = await handleCallback(request, CONFIG, fetchFn);
      expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=failed`);
      expect(fetchFn).not.toHaveBeenCalled();
    }
  });

  it("reports a cancel when the user declines on Discord", async () => {
    const { fetchFn } = fakeDiscord({ status: 200, body: MEMBER_WITH_ROLE });
    const response = await handleCallback(
      callbackRequest({ error: "access_denied", state: "state-1" }),
      CONFIG,
      fetchFn,
    );
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=cancelled`);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("fails when Discord refuses the code or errors", async () => {
    const refused = fakeDiscord({ status: 200, body: MEMBER_WITH_ROLE }, false);
    expect(
      (await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), CONFIG, refused.fetchFn)).headers.get(
        "location",
      ),
    ).toBe(`${ORIGIN}/login?error=failed`);

    const errored = fakeDiscord({ status: 500 });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(
      (await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), CONFIG, errored.fetchFn)).headers.get(
        "location",
      ),
    ).toBe(`${ORIGIN}/login?error=failed`);
  });

  it("reports not-configured without config", async () => {
    const { fetchFn } = fakeDiscord({ status: 200, body: MEMBER_WITH_ROLE });
    const response = await handleCallback(callbackRequest({ code: "abc", state: "state-1" }), null, fetchFn);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/login?error=not-configured`);
  });
});

describe("handleSession", () => {
  it("says not configured without config", async () => {
    const response = await handleSession(new Request(`${ORIGIN}/api/auth/session`), null);
    expect(await response.json()).toEqual({ configured: false, loggedIn: false });
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("is logged out without a cookie, and clears a bad one", async () => {
    expect(await (await handleSession(new Request(`${ORIGIN}/api/auth/session`), CONFIG)).json()).toEqual({
      configured: true,
      loggedIn: false,
    });

    const response = await handleSession(
      new Request(`${ORIGIN}/api/auth/session`, { headers: { cookie: `${SESSION_COOKIE}=forged.token` } }),
      CONFIG,
    );
    expect((await response.json()).loggedIn).toBe(false);
    expect(setCookies(response)[0]).toContain("Max-Age=0");
  });

  it("is logged out after the session version is bumped", async () => {
    const response = await handleSession(
      new Request(`${ORIGIN}/api/auth/session`, { headers: { cookie: await sessionCookieFor() } }),
      { ...CONFIG, sessionVersion: 2 },
    );
    expect((await response.json()).loggedIn).toBe(false);
  });
});

describe("handleLogout", () => {
  it("clears the cookie on a same-origin POST", () => {
    const response = handleLogout(
      new Request(`${ORIGIN}/api/auth/logout`, { method: "POST", headers: { origin: ORIGIN } }),
      CONFIG,
    );
    expect(response.status).toBe(204);
    expect(setCookies(response)[0]).toMatch(new RegExp(`^${SESSION_COOKIE}=; .*Max-Age=0`));
  });

  it("accepts Sec-Fetch-Site same-origin when there's no Origin header", () => {
    const response = handleLogout(
      new Request(`${ORIGIN}/api/auth/logout`, { method: "POST", headers: { "sec-fetch-site": "same-origin" } }),
      CONFIG,
    );
    expect(response.status).toBe(204);
  });

  it("refuses GET and cross-site POSTs", () => {
    expect(handleLogout(new Request(`${ORIGIN}/api/auth/logout`), CONFIG).status).toBe(405);
    const crossSite = handleLogout(
      new Request(`${ORIGIN}/api/auth/logout`, { method: "POST", headers: { origin: "https://evil.example" } }),
      CONFIG,
    );
    expect(crossSite.status).toBe(403);
    expect(setCookies(crossSite)).toEqual([]);
  });
});

describe("requireGrant", () => {
  it("401 without a session, 403 without the grant, the session with it", async () => {
    const anonymous = await requireGrant(new Request(`${ORIGIN}/api/x`), CONFIG, GRANT_PRIVATE);
    expect(anonymous.response?.status).toBe(401);

    const noGrant = await requireGrant(
      new Request(`${ORIGIN}/api/x`, { headers: { cookie: await sessionCookieFor([]) } }),
      CONFIG,
      GRANT_PRIVATE,
    );
    expect(noGrant.response?.status).toBe(403);

    const allowed = await requireGrant(
      new Request(`${ORIGIN}/api/x`, { headers: { cookie: await sessionCookieFor() } }),
      CONFIG,
      GRANT_PRIVATE,
    );
    expect(allowed.session?.sub).toBe("42");
  });
});

describe("hasRequiredRole", () => {
  it("needs the exact role id on a member", () => {
    expect(hasRequiredRole({ roles: ["role-ok"] }, "role-ok")).toBe(true);
    expect(hasRequiredRole({ roles: ["role-okay"] }, "role-ok")).toBe(false);
    expect(hasRequiredRole(null, "role-ok")).toBe(false);
  });
});
