---
status: accepted
date: 2026-12-09
tags: [api, auth, privacy, security]
---

# 64. Private Discord sign-in on Vercel functions

## Context

The app runs entirely in the browser, with no accounts and no server of its own. Upcoming opt-in features (betas, AI experiments that cost money per call) need to be limited to invited people (issue #763). The issue asks for:
- a sign-in only reachable at `/login`, with nothing in the app linking to it
- access only for members of the Wuthering Tools Discord server who have one role
- a login state that survives reloads and can't be faked by editing localStorage or the URL
- a Log out item in the "…" menu while logged in

## Decision

1. **The first server-side code is Vercel functions under `api/`.** The site already deploys on Vercel. The functions use only web-standard APIs (`Request`, `Response`, `fetch`, Web Crypto), with no Node imports and no new dependencies, so the same code runs as a function, in the dev middleware and in Vitest. The logic lives in `api/_lib/` (Vercel doesn't turn underscore folders into endpoints); each `api/auth/**` file is a thin wrapper.
   **Superseded 2026-12-09 (ADR [0065](0065-private-build-assistant.md)):** the auth endpoints still follow this, but the build assistant's endpoint (`api/agent/chat.ts`) adds server-only dependencies (`@openai/agents`, `zod`) and reads its generated game data with `fs`.
2. **Sessions are a signed, HttpOnly cookie.** The cookie is `wwo_session`: `base64url(JSON).base64url(HMAC-SHA256)`, signed with `AUTH_SESSION_SECRET`. It is HttpOnly, SameSite=Lax, Secure on https, and lasts 30 days. There's no database, and the Discord token is revoked after the role check and never stored.
3. **The role is checked once, at sign-in.** The callback asks Discord for the user's member record in `DISCORD_GUILD_ID` (scope `guilds.members.read`) and signs a session only when it holds `DISCORD_ROLE_ID`. Bumping `AUTH_SESSION_VERSION` (or rotating the secret) logs everyone out.
4. **Sessions carry grants, not provider details.** A session lists what its holder may use (`grants: ["private"]`) and when that was checked (`checkedAt`). Server code asks for a grant (`requireGrant`), so a later source of access (Patreon, a bring-your-own key, paid usage) can grant the same thing without changing endpoints.
5. **Only the server protects anything.** The browser learns who's logged in from `GET /api/auth/session` (`useAuth`, memory only, never persisted). That only decides what the UI shows: anyone can change client code. Every private feature must do its work behind an endpoint that calls `requireGrant`.
6. **`npm run dev` serves `api/` through a dev-only Vite plugin** (`scripts/devApiPlugin.ts`), with secrets read from `.env.local`. Without the variables, the endpoints answer "not configured" and the app works as before.

## Consequences

- Pros: no third-party auth service, no new dependencies, no stored tokens or user database. A session can't be forged or edited, and logging everyone out is one env change.
- Cons: losing the role doesn't end a session until it expires (up to 30 days) or the version is bumped. Discord only accepts registered redirect URLs, so sign-in works on production and localhost but not on random preview deploys. The app now has server code and secrets to look after.

## Guidance

- New private endpoints: put them under `api/`, call `requireGrant(request, readAuthConfig(), GRANT_PRIVATE)` first, and return its response when it refuses.
- Never put grants, tokens or "is logged in" flags in localStorage or Pinia, and never gate anything costly only on the client.
- State-changing auth endpoints are POST-only and check that the request comes from the site itself (`Origin` / `Sec-Fetch-Site`).
- Once private endpoints cost real money, add a periodic role re-check (a bot token, at most hourly, at the session endpoint) and refresh `checkedAt`.
- Keep `/login` unlinked and out of the sitemap and robots.txt; the page itself sets `noindex`.

## Related

- [docs/src-api.md](../src-api.md): endpoints, env vars, Discord app setup, local dev.
- Privacy page: the "Invite-only sign-in" section.
