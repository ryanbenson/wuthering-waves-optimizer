---
status: accepted
date: 2026-12-11
tags: [api, agent, privacy, security]
supersedes: [0065]
superseded_by: [0067]
---

# 66. Per-user and per-message limits for the build assistant

## Context

The build assistant (ADR 0065) refuses bad input before any model call, but once a message is accepted little bounds its cost. One message can make several dozen model calls (the orchestrator can call the advisor more than once, each up to 6 turns). Nothing limits how often one person sends messages, so one account, or a stolen session cookie, could spend the OpenAI project's budget and switch the assistant off for everyone until it resets. Issue #776 also found that a reply cut off at the output token cap ended in a generic error after the text had streamed, inviting a retry that costs the same.

ADR 0065 kept no server-side state at all. A per-user limit needs a count that every Vercel function instance shares.

## Decision

1. **A budget per message**, in `runAgentTurn`: every finished model response (`response_done`) is counted, orchestrator and advisor, against `AGENT_MAX_REQUESTS_PER_MESSAGE` (12) and `AGENT_MAX_TOKENS_PER_MESSAGE` (60,000). Once a cap is reached, a response that asks for more work stops the run (`budget_exceeded`); a final reply already written is let through, so the cap never throws away a finished answer.
2. **A cut-off reply finishes as truncated**, not as an error: the text already streamed stays, `RUN_FINISHED` carries `truncated: true`, and the panel says the answer hit the length limit. The prompts ask for the short answer when a very long one is requested.
3. **A limit per user**, checked in the handler after the schema check and before any model call: fixed hour and day windows (UTC), 30 and 150 messages by default, refused with 429 `user_rate_limited` and `Retry-After`.
4. **The counts live in Upstash Redis**, through the Vercel Marketplace, over its REST API with plain `fetch` (one pipeline of `INCR` + `EXPIRE … NX` per message): no client library and no connections held by short-lived functions. Without its env vars each instance counts in memory, which is fine for local dev but only limits each instance.
5. **Keys hold no identity**: an HMAC of the Discord id with the session secret, and they expire with their window (a day at most). Nothing else is stored.

   **Superseded 2026-12-13:** the store now also holds shared kit summaries, text written from game data only, with no user data (ADR [0067](./0067-shared-kit-summary-cache.md)). A cached summary doesn't count against the limits.
6. **If the store fails, the message is allowed** and the failure is logged. The per-message budget and the OpenAI spending cap still bound the cost, and a store outage shouldn't switch the assistant off.

**Extended 2026-12-12 (#778):** an allowed message now reports the messages left (`RUN_STARTED.remaining`), and the panel warns once a window has 5 or fewer. Still counters only: nothing new is stored.

## Consequences

- Pros: one message has a hard ceiling; one person can't exhaust the budget for everyone; the store is free at this size (about 4 commands per message against a 500K a month free tier) and needs no package; a cut-off answer keeps its text.
- Cons: the server now keeps state, if only a hashed counter for up to a day, so the privacy page says so. Fixed windows allow a burst across a window edge (up to twice the hourly limit within a few minutes). A refused message still counts. Without the store the limit is per instance. A store outage lifts the per-user limit until it recovers.

## Guidance

- Keep the limits in env vars so they can change without a deploy; tune the per-message token cap from the eval runs' heaviest case (about 17K tokens at the time of writing).
- Never store message text, build data or the raw user id in the limit store. Anything more than a counter needs a new decision and a privacy page update.
- A new kind of model call (another agent, a tool that calls a model) must stream through `runAgentTurn` so the budget sees it.

## Related

- ADR [0065](./0065-private-build-assistant.md): the assistant; its "nothing is persisted" point is narrowed here.
- [docs/src-agent.md](../src-agent.md): Limits section, env vars.
- `api/_lib/agent/budget.ts`, `api/_lib/agent/userLimit.ts`, `api/_lib/agent/run.ts`, `api/_lib/agent/handler.ts`, `api/agent/chat.ts`.
- `tests/api/agentGuardrails.test.ts`, `tests/api/agentHandler.test.ts` ("guardrails (#776)"), `evals/agent/cases.ts` (the two long-answer cases).
