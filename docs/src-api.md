# API (`api/`)

Vercel functions for the invite-only Discord sign-in (issue #763, ADR [0064](./adr/0064-private-discord-login.md)). It's the only server code; the calculator never depends on it.

## Endpoints

| Path | Method | What it does |
|------|--------|--------------|
| `/api/auth/discord/start` | GET | Sets a 10-minute `wwo_oauth_state` cookie (path `/api/auth`) and redirects to Discord's authorize page (`identify guilds.members.read`). |
| `/api/auth/discord/callback` | GET | Checks `state`, exchanges the code, fetches the member record in `DISCORD_GUILD_ID`, revokes the Discord token. With `DISCORD_ROLE_ID`: sets `wwo_session` and redirects to `/`. Otherwise redirects to `/login?error=not-authorized` (no role / not in the server), `cancelled` (declined on Discord), `failed` (bad state, Discord error) or `not-configured`. |
| `/api/auth/session` | GET | `{ configured, loggedIn, user?: { id, name }, grants? }`, `Cache-Control: no-store`. Clears an invalid cookie. For the UI only. |
| `/api/auth/logout` | POST | Clears `wwo_session` (204). Refuses other methods (405) and requests from other sites (403, `Origin` / `Sec-Fetch-Site` check). |
| `/api/agent/chat` | POST | The private build assistant (ADR 0065): needs the `private` grant, streams server-sent events. See [src-agent.md](./src-agent.md). |

The logic is in `api/_lib/`:
- `handlers.ts`: the endpoints, with config and `fetch` passed in. Also `requireGrant`, for future private endpoints.
- `session.ts`: signing and verifying sessions (HMAC-SHA256 with Web Crypto), plus the cookie.
- `discord.ts`: the OAuth and member calls, and the role check.
- `config.ts`: env vars.
- `cookies.ts`: cookie parsing and building.

`agent/` holds the build assistant's handler, agents and tools ([src-agent.md](./src-agent.md)).

Each `api/auth/**` file only wires a handler to `readAuthConfig()`. Vercel doesn't serve `_`-prefixed folders as endpoints.

## Sessions

`wwo_session` = `base64url(JSON payload).base64url(signature)`. The payload is `{ v, sub, name, grants, checkedAt, exp }`. The cookie is HttpOnly, SameSite=Lax, `Path=/`, lasts 30 days, and is Secure on https. A session is rejected when its signature, expiry or `v` (`AUTH_SESSION_VERSION`) is wrong. The role is checked only at sign-in.

**Protection is server-side only.** `src/composables/useAuth.ts` loads `/api/auth/session` once at startup (`src/main.ts`) and keeps the result in memory. It drives `/login` (`src/pages/LoginView.vue`) and the Log out item in `NavUtilityMenu.vue` (both UIs, only while logged in). A private feature must call `requireGrant` in its own endpoint; hiding UI is not access control.

## Environment variables

Server-only, so no `VITE_` prefix. See `.env.example`.

| Name | Required | Notes |
|------|----------|-------|
| `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` | yes | Discord app, OAuth2 page. |
| `DISCORD_GUILD_ID` | yes | The Wuthering Tools server. |
| `DISCORD_ROLE_ID` | yes | The role that grants access. |
| `AUTH_SESSION_SECRET` | yes | Long random string. Rotating it logs everyone out. |
| `AUTH_SESSION_VERSION` | no (1) | Bump to log everyone out. |
| `AUTH_ORIGIN` | recommended in production | Fixed public origin (`https://www.wutheringtools.com`) for redirects and `redirect_uri`, so they never come from the request's Host header. |

If any required variable is missing, the endpoints answer "not configured" and `/login` says sign-in isn't set up.

## Discord app setup

1. In the Discord developer portal, create an application. Copy its client ID and secret.
2. Under OAuth2 → Redirects, add `http://localhost:5173/api/auth/discord/callback` and `https://www.wutheringtools.com/api/auth/discord/callback`. Discord rejects any other redirect, so preview deploys can't sign in.
3. With Developer Mode on in Discord, copy the server ID and the role ID.
4. Set the variables in Vercel (Production, including `AUTH_ORIGIN`), and locally in `.env.local`.

## Local dev

`npm run dev` serves `api/**` through `scripts/devApiPlugin.ts`, a Vite plugin that only runs under `serve`. Responses are passed on chunk by chunk, so streamed ones arrive live, and closing the tab aborts the request. It loads `.env.local` into `process.env`, maps `/api/a/b` to the `GET`/`POST` export of `api/a/b.ts` through Vite's SSR loader, and skips `_`-prefixed paths. `vercel dev` works too.

## Tests

- `tests/api/session.test.ts`: signing, tampering, expiry, versions, cookie flags, config.
- `tests/api/handlers.test.ts`: every endpoint against a fake Discord.
- `tests/composables/useAuth.test.ts`: the client state.
- `cypress/e2e/auth/login.cy.ts`: `/login` states and Log out, with the session stubbed.
