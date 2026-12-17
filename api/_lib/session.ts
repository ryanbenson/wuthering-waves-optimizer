/**
 * Signed session tokens (ADR 0064): `base64url(JSON payload).base64url(HMAC-SHA256)`.
 * The cookie is HttpOnly, so page scripts can't read it, and any change to the
 * payload breaks the signature, so it can't be edited to grant access.
 */

import { clearCookie, readCookie, serializeCookie } from "./cookies.js";

export const SESSION_COOKIE = "wwo_session";
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

/** What a session lets its holder use. Today only the Discord role grants "private". */
export const GRANT_PRIVATE = "private";

export type SessionPayload = {
  /** AUTH_SESSION_VERSION when signed; a mismatch means logged out. */
  v: number;
  /** Discord user id. */
  sub: string;
  /** Discord display name. */
  name: string;
  grants: string[];
  /** Unix seconds when the grants were last checked with Discord. */
  checkedAt: number;
  /** Unix seconds when the session expires. */
  exp: number;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  if (!/^[A-Za-z0-9_-]*$/.test(value)) return null;
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}

export function randomToken(byteLength = 32): string {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));
}

export async function signSession(payload: SessionPayload, secret: string): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

function isSessionPayload(value: unknown): value is SessionPayload {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.v === "number" &&
    typeof p.sub === "string" &&
    typeof p.name === "string" &&
    Array.isArray(p.grants) &&
    p.grants.every((grant) => typeof grant === "string") &&
    typeof p.checkedAt === "number" &&
    typeof p.exp === "number"
  );
}

/** The payload if `token` was signed with `secret`, is unexpired and matches `version`; otherwise null. */
export async function verifySession(
  token: string | null | undefined,
  secret: string,
  version: number,
  now = nowSeconds(),
): Promise<SessionPayload | null> {
  if (!token) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  const signatureBytes = fromBase64Url(signature);
  if (!signatureBytes) return null;
  // crypto.subtle.verify compares in constant time.
  const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), signatureBytes, encoder.encode(body));
  if (!valid) return null;
  const bodyBytes = fromBase64Url(body);
  if (!bodyBytes) return null;
  let payload: unknown;
  try {
    payload = JSON.parse(decoder.decode(bodyBytes));
  } catch {
    return null;
  }
  if (!isSessionPayload(payload)) return null;
  if (payload.v !== version || payload.exp <= now) return null;
  return payload;
}

export function readSessionCookie(request: Request): string | null {
  return readCookie(request, SESSION_COOKIE);
}

export function sessionCookie(token: string, secure: boolean): string {
  return serializeCookie(SESSION_COOKIE, token, { maxAge: SESSION_MAX_AGE_SECONDS, path: "/", secure });
}

export function clearSessionCookie(secure: boolean): string {
  return clearCookie(SESSION_COOKIE, "/", secure);
}
