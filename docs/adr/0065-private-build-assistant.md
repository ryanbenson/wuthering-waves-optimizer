---
status: accepted
date: 2026-12-09
tags: [api, agent, privacy, security, components]
superseded_by: [0066]
---

# 65. Private AI build assistant: an orchestrator over app-computed data

## Context

Issue #766 asks for a chat panel, for invited accounts only (ADR 0064), that can explain how a character works, say what to upgrade next and suggest teams. It must not give wrong numbers (the app's first priority), must not cost money for anyone without access, and must not store or change user data. The user's builds live only in the browser; the game data lives in TypeScript modules that load lazily through Vite.

## Decision

1. **The OpenAI Agents SDK, run in one Vercel function** (`api/agent/chat.ts`). An orchestrator talks to the user and calls a Build Advisor through `agent.asTool()`; both run in the same request. No MCP server: the tools run in-process, and they're plain definitions (`api/_lib/agent/tools/`) so one can be added later without rewriting them.
2. **The browser computes the numbers; the model only quotes them.** Each message carries a snapshot (`src/agent/snapshot.ts`) built with the calculator's own helpers: final stats, weapon swap impacts, echo swap impacts, tuning odds. The raw inventory stays in the browser; only equipped echoes, a few ranked candidates and tuning picks are sent. The prompts forbid inventing numbers.
   **Superseded 2026-12-10 (#770):** the server also checks it. After each answer it traces every percent and large figure to a tool result from that run or to the conversation, and sends the rest as `RUN_FINISHED.unverified`; the panel shows them as a warning. It flags, never blocks. `npm run agent:eval` runs a fixed set of questions against a real model to catch regressions. Weapons outside the character's signature and suggested list are compared with their passive off, since the calculator can't tell whether a kit can trigger their passive.
3. **Game data is generated at build time** into a gitignored JSON (`api/_lib/agent/generated/`) from the same modules the app uses, released roster only, and read with `fs` by the function (`vercel.json` `includeFiles`).
4. **Cards are keys, not content.** The model can show a character, weapon, echo or team only by asking a tool with a key; the tool validates it, and the browser draws the card from its own data. Model text is markdown with raw HTML disabled and only https or same-site links.
   **Superseded 2026-12-09 (#768):** only the orchestrator has the card tools; the Build Advisor returns the keys it recommends and the orchestrator shows them, once per kind and key. Every `*Pct` in the snapshot, tools and cards is a percent (the impact helpers' fractions are converted once in `snapshot.ts`).
5. **Our own small event stream.** Server-sent events with AG-UI-style names (`RUN_STARTED`, `STEP_STARTED/FINISHED`, `TEXT_MESSAGE_CONTENT`, `CARD`, `RUN_FINISHED`, `RUN_ERROR`), defined in `src/agent/protocol.ts`, rather than a dependency on AG-UI or a vendor SDK on the client.
6. **The server gates and caps everything before the model.** `requireGrant("private")`, a same-origin check, JSON only, `AGENT_ENABLED` kill switch, a 256 KB body cap, a zod schema (20 messages, 1000 characters each), then turn caps (8 / 6), an output-token cap, `store: false`, and abort on disconnect. Errors are mapped to our own codes; OpenAI's messages are never forwarded. Logs carry counts, not text.
7. **Nothing is persisted.** The chat is in memory only. The v3 UI only; classic gets no entry point.

   **Superseded 2026-12-11:** the server now keeps one thing: a per-user message count for the per-user limit, under an HMAC of the Discord id, expiring within a day (ADR [0066](./0066-assistant-per-user-limits.md)). The chat itself is still in memory only.

## Consequences

- Pros: answers use the same numbers as the calculator; nobody without the role can spend tokens; no user data is stored anywhere; the panel's code loads only for those who can use it; tools are testable without a model (`ScriptedModel`).
- Cons: each message rebuilds a snapshot in the browser (cached until the build changes) and can take a second or two with a big inventory. The model only knows what the snapshot and game data contain, so questions about other characters' builds or unreleased content get "I don't know". A new runtime dependency (`@openai/agents`, `zod`) lives on the server only, plus `markdown-it` in the lazy chunk. Questions and build summaries go to OpenAI. The privacy page doesn't mention this yet, while the assistant is for the owner only; add it before anyone else gets the grant.

## Guidance

- Never let the model produce numbers the calculator could produce: add them to the snapshot instead, and test they match.
- New tools: plain `defineAgentTool` definitions, nullable rather than optional parameters, `{ error, suggestions }` instead of throwing, small outputs.
- Keep `OPENAI_API_KEY` server-only and keep a hard spending cap on the OpenAI project.
- Don't add memory, saved chats or write tools without a new decision.
- Before giving the grant to anyone else, add the assistant to the privacy page: each question sends the question, the chat so far and a build summary to our server and to OpenAI; chats aren't saved.

## Related

- [docs/src-agent.md](../src-agent.md): flow diagrams, tools, events, env vars, how-tos.
- [ADR 0064](./0064-private-discord-login.md): sessions and grants.
