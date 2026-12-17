---
status: accepted
date: 2026-12-13
tags: [api, agent, privacy, performance]
supersedes: [0066]
---

# 67. A shared cache for the assistant's kit summaries

## Context

The build assistant's first suggested question is "How does {name} work?". Every click ran a full assistant turn: the orchestrator, often the advisor, and `get_character_kit`. The answer only depends on the app's kit data, so every player asking about the same character got an equivalent answer, generated again at full cost. Issue #782.

Until now the server stored nothing but hashed message counters (ADR 0066). Sharing an answer between users means storing model output, and making sure nothing from one user can reach another user's answer.

## Decision

1. **Only a marked question uses the cache.** The suggested question sends `intent: { kind: "kitSummary", characterKey }` with its message (`src/agent/followUps.ts`). Typed questions never carry one, so the server never guesses from wording, and they always go to the live assistant. Follow-ups in the same chat go to the live assistant too.
2. **A summary is written from kit data alone.** One model call, with no tools, from `kitFacts` (what `get_character_kit` returns, minus what the user owns) and a dedicated short prompt (`api/_lib/agent/kitSummary.ts`). It never sees the snapshot, the roster or the conversation, so it can't carry user data.
3. **The key covers everything the answer depends on:** `kit-summary:<characterKey>:<hash>`, where the hash is SHA-256 of the kit facts, the prompt, the model and a format version. Fixing kit data, changing the prompt or switching models gives a new key, so a stale summary is never served. Entries expire after 30 days, which only clears out old versions.
4. **Only a trustworthy answer is shared.** A summary is stored only when it finished, wasn't cut off or stopped, and every number in it is in the kit data (the #770 check). Otherwise the person who asked still sees it, with any numbers flagged, and the next request writes a new one.
5. **A cache hit is free.** It replays the stored text and character card through the normal event stream, with zero usage, and doesn't count against the user's limits. The counts left are read without being used (`peekUserLimit`), so the panel's warning stays right. A miss counts once, as a normal message.
6. **Only released characters.** The kit facts come from the generated game data, which holds the released roster only. A request for any other key is refused with 400 before it counts or calls the model.
7. **Same store as the limits.** Upstash Redis over REST (`GET`, `SET … EX`), with a per-instance memory fallback. A cache error is logged and treated as a miss.
8. **No lock.** Two people asking about the same uncached character at once both generate it, and the last write wins.

## Consequences

- Pros: one model call per character and kit version, instead of one full turn per click; cached answers arrive instantly and cost nothing; a kit data fix takes effect on the next request.
- Cons: the server now stores model output, though only text written from game data. A summary reads in its own voice, which may differ a little from a live answer. Without Upstash each instance keeps its own copy. A wrong statement that the numbers check can't catch (a misread mechanic, no number involved) is shared until the kit, prompt or model changes, or 30 days pass.

## Guidance

- Never pass anything from the request into the summary's input except the character key.
- Changing `KIT_SUMMARY_INSTRUCTIONS`, `kitFacts` or the stored entry's shape needs nothing else: the hash changes by itself. Bump `KIT_SUMMARY_FORMAT_VERSION` only if how an entry is read changes.
- To cache another question, it needs an intent, an input with no user data in its key, and the same storing conditions.

## Related

- ADR [0065](./0065-private-build-assistant.md): the assistant.
- ADR [0066](./0066-assistant-per-user-limits.md): the limits and the store; its "Nothing else is stored" no longer holds.
- [docs/src-agent.md](../src-agent.md): Kit summaries section.
- `api/_lib/agent/kitSummary.ts`, `api/_lib/agent/summaryCache.ts`, `api/_lib/agent/handler.ts`, `src/agent/followUps.ts`.
