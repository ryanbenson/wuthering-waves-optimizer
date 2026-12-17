import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetAuthState, useAuth } from "../../src/composables/useAuth";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

describe("useAuth (ADR 0064)", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    resetAuthState();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads a logged-in session once", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ configured: true, loggedIn: true, user: { id: "42", name: "Rover" }, grants: ["private"] }),
    );
    const auth = useAuth();

    await Promise.all([auth.load(), auth.load()]);
    await auth.load();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/auth/session");
    expect(auth.isLoggedIn.value).toBe(true);
    expect(auth.user.value).toEqual({ id: "42", name: "Rover" });
    expect(auth.hasGrant("private")).toBe(true);
    expect(auth.hasGrant("other")).toBe(false);
    expect(auth.configured.value).toBe(true);
    expect(auth.status.value).toBe("ready");
  });

  it("treats a network error, an HTML fallback or a 404 as logged out", async () => {
    const auth = useAuth();
    for (const result of [
      Promise.reject(new Error("offline")),
      Promise.resolve(new Response("<!doctype html>", { headers: { "content-type": "text/html" } })),
      Promise.resolve(new Response("nope", { status: 404 })),
    ]) {
      fetchMock.mockReturnValueOnce(result);
      await auth.load(true);
      expect(auth.isLoggedIn.value).toBe(false);
      expect(auth.configured.value).toBe(false);
      expect(auth.status.value).toBe("ready");
    }
  });

  it("logs out with a POST and clears the user", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ configured: true, loggedIn: true, user: { id: "42", name: "Rover" }, grants: ["private"] }),
    );
    const auth = useAuth();
    await auth.load();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect(await auth.logout()).toBe(true);
    expect(fetchMock.mock.calls[1]).toEqual(["/api/auth/logout", { method: "POST", credentials: "same-origin" }]);
    expect(auth.isLoggedIn.value).toBe(false);
    expect(auth.hasGrant("private")).toBe(false);
  });

  it("stays logged in when the server refuses the logout", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ configured: true, loggedIn: true, user: { id: "42", name: "Rover" }, grants: [] }),
    );
    const auth = useAuth();
    await auth.load();

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect(await auth.logout()).toBe(false);
    expect(auth.isLoggedIn.value).toBe(true);
  });
});
