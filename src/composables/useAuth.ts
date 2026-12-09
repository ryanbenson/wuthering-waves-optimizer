import { computed, ref } from "vue";

/**
 * Who's logged in, from the server's signed session cookie (ADR 0064).
 * Kept in memory only, never in localStorage or Pinia: the HttpOnly cookie is
 * the source of truth and the server re-checks it on every private request,
 * so this state only decides what the UI shows.
 */

export type AuthStatus = "unknown" | "loading" | "ready";

export type AuthUser = { id: string; name: string };

type SessionResponse = {
  configured?: boolean;
  loggedIn?: boolean;
  user?: AuthUser;
  grants?: string[];
};

const status = ref<AuthStatus>("unknown");
const configured = ref(false);
const user = ref<AuthUser | null>(null);
const grants = ref<string[]>([]);
let inflight: Promise<void> | null = null;

function setLoggedOut() {
  user.value = null;
  grants.value = [];
}

async function fetchSession(): Promise<void> {
  status.value = "loading";
  try {
    const response = await fetch("/api/auth/session", {
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    // Hosts without the API (static preview, a SPA fallback) answer HTML or 404: logged out.
    const isJson = response.headers.get("content-type")?.includes("application/json");
    const data: SessionResponse = response.ok && isJson ? await response.json() : {};
    configured.value = data.configured === true;
    if (data.loggedIn && data.user) {
      user.value = { id: String(data.user.id), name: String(data.user.name) };
      grants.value = Array.isArray(data.grants) ? data.grants.map(String) : [];
    } else {
      setLoggedOut();
    }
  } catch {
    configured.value = false;
    setLoggedOut();
  } finally {
    status.value = "ready";
  }
}

export function useAuth() {
  /** Loads the session once; later calls share the first request unless `force`. */
  function load(force = false): Promise<void> {
    if (!force && (inflight || status.value === "ready")) return inflight ?? Promise.resolve();
    inflight = fetchSession().finally(() => {
      inflight = null;
    });
    return inflight;
  }

  /** Clears the session cookie on the server. Resolves false if the server refused. */
  async function logout(): Promise<boolean> {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      if (!response.ok) return false;
      setLoggedOut();
      return true;
    } catch {
      return false;
    }
  }

  return {
    status,
    configured,
    user,
    grants,
    isLoggedIn: computed(() => user.value !== null),
    hasGrant: (grant: string) => grants.value.includes(grant),
    load,
    logout,
  };
}

/** Test helper: back to the state before any load. */
export function resetAuthState() {
  status.value = "unknown";
  configured.value = false;
  inflight = null;
  setLoggedOut();
}
