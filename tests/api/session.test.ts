// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  GRANT_PRIVATE,
  SESSION_COOKIE,
  clearSessionCookie,
  sessionCookie,
  signSession,
  verifySession,
  type SessionPayload,
} from "../../api/_lib/session";
import { readCookie, isSecureRequest } from "../../api/_lib/cookies";
import { readAuthConfig } from "../../api/_lib/config";

const SECRET = "test-secret-0123456789";
const NOW = 1_800_000_000;

function payload(overrides: Partial<SessionPayload> = {}): SessionPayload {
  return {
    v: 1,
    sub: "123",
    name: "Rover",
    grants: [GRANT_PRIVATE],
    checkedAt: NOW,
    exp: NOW + 3600,
    ...overrides,
  };
}

function base64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

describe("session tokens (ADR 0064)", () => {
  it("round-trips a signed payload", async () => {
    const token = await signSession(payload(), SECRET);
    expect(await verifySession(token, SECRET, 1, NOW)).toEqual(payload());
  });

  it("rejects a payload edited after signing", async () => {
    const token = await signSession(payload({ grants: [] }), SECRET);
    const [, signature] = token.split(".");
    const forged = `${base64UrlJson(payload({ grants: [GRANT_PRIVATE, "admin"] }))}.${signature}`;
    expect(await verifySession(forged, SECRET, 1, NOW)).toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const token = await signSession(payload(), "some-other-secret");
    expect(await verifySession(token, SECRET, 1, NOW)).toBeNull();
  });

  it("rejects an unsigned or malformed token", async () => {
    expect(await verifySession(base64UrlJson(payload()), SECRET, 1, NOW)).toBeNull();
    expect(await verifySession(`${base64UrlJson(payload())}.`, SECRET, 1, NOW)).toBeNull();
    expect(await verifySession("a.b.c", SECRET, 1, NOW)).toBeNull();
    expect(await verifySession("not base64!.sig", SECRET, 1, NOW)).toBeNull();
    expect(await verifySession("", SECRET, 1, NOW)).toBeNull();
    expect(await verifySession(null, SECRET, 1, NOW)).toBeNull();
  });

  it("rejects a signed token with the wrong shape", async () => {
    const token = await signSession({ sub: "123" } as unknown as SessionPayload, SECRET);
    expect(await verifySession(token, SECRET, 1, NOW)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signSession(payload({ exp: NOW }), SECRET);
    expect(await verifySession(token, SECRET, 1, NOW)).toBeNull();
  });

  it("rejects a token from an older session version (log everyone out)", async () => {
    const token = await signSession(payload({ v: 1 }), SECRET);
    expect(await verifySession(token, SECRET, 2, NOW)).toBeNull();
  });
});

describe("session cookie", () => {
  it("is HttpOnly, SameSite=Lax, site-wide and Secure on https", () => {
    const cookie = sessionCookie("abc.def", true);
    expect(cookie).toContain(`${SESSION_COOKIE}=abc.def`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=2592000");
    expect(cookie).toContain("Secure");
  });

  it("drops Secure on plain-http localhost", () => {
    expect(sessionCookie("abc.def", false)).not.toContain("Secure");
    expect(isSecureRequest(new Request("http://localhost:5173/api/auth/session"))).toBe(false);
    expect(isSecureRequest(new Request("https://www.wutheringtools.com/api/auth/session"))).toBe(true);
  });

  it("clears with Max-Age=0", () => {
    expect(clearSessionCookie(true)).toMatch(new RegExp(`^${SESSION_COOKIE}=; .*Max-Age=0`));
  });

  it("reads one cookie out of the header", () => {
    const request = new Request("https://x.test/", { headers: { cookie: "a=1; wwo_session=tok.sig; b=2" } });
    expect(readCookie(request, SESSION_COOKIE)).toBe("tok.sig");
    expect(readCookie(request, "missing")).toBeNull();
  });
});

describe("readAuthConfig", () => {
  const full = {
    DISCORD_CLIENT_ID: "client",
    DISCORD_CLIENT_SECRET: "secret",
    DISCORD_GUILD_ID: "guild",
    DISCORD_ROLE_ID: "role",
    AUTH_SESSION_SECRET: SECRET,
  };

  it("is null until every required variable is set", () => {
    expect(readAuthConfig({})).toBeNull();
    expect(readAuthConfig({ ...full, DISCORD_ROLE_ID: "" })).toBeNull();
  });

  it("defaults the session version to 1 and trims the origin", () => {
    expect(readAuthConfig(full)).toMatchObject({ sessionVersion: 1, origin: null });
    expect(
      readAuthConfig({ ...full, AUTH_SESSION_VERSION: "3", AUTH_ORIGIN: "https://www.wutheringtools.com/" }),
    ).toMatchObject({ sessionVersion: 3, origin: "https://www.wutheringtools.com" });
  });
});
