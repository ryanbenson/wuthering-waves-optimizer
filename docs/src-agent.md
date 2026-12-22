# Build assistant (`src/agent/`, `api/_lib/agent/`)

A private chat panel that answers questions about the open character: how they work, what to upgrade next (echoes, weapons, which substat to roll for, the next sequence), what does most of their damage, and who to team them with (asked in their own words: no suggested question offers teams until there's a team data source, #768). Only accounts with the `private` grant (ADR 0064) see it, and the server checks the grant on every message. Decision record: [ADR 0065](./adr/0065-private-build-assistant.md). Issue: #766.

- **v3 UI only.** The Ask item on the rail, a sparkle button on the phone header, and Build assistant in the "…" menu's Account group. `AppLayout.vue` lazy-loads `AgentPanel.vue` only for accounts that can use it.
- **Follow-up questions (#781).** Under the latest finished answer, the panel shows up to three questions in the starter style (`data-test-agent-followup`), picked in the browser by `pickFollowUps` (`src/agent/followUps.ts`) from a fixed list about the open character. The rotation, substat and sequence questions come first, and each is only offered when the snapshot can answer it. Questions already asked in the chat are left out. They're hidden while a reply runs and after an error (limits included) or a stop. No model call.
- **Kit summaries are shared (#782).** The suggested "How does {name} work?" is answered once per character and stored for everyone; see [Kit summaries](#kit-summaries-782-adr-0067).
- **Read-only.** No tool changes user data. Answers suggest; the user acts in the calculator.
- **Nothing saved.** The conversation lives in memory (`useAgentChat`), never in Pinia or localStorage. A reload or New chat clears it. OpenAI is called with `store: false`.
- **Numbers come from the calculator.** The browser precomputes everything numeric (`src/agent/snapshot.ts`) with the same helpers the UI uses. The model only quotes them, and the server checks that it did (see [Grounding](#grounding-the-numbers-check)).
- **Cards come from app data.** The model can only ask for a card by kind and key. Names, pictures and stats are drawn by `src/agent/cards.ts` from the app's own data, and unknown keys are dropped. Only the orchestrator has the card tools, and a turn shows each kind and key once.
- **Every `*Pct` is a percent.** The calculator's impact helpers return fractions (`delta / baseline`, so +34% is `0.34`). `snapshot.ts` converts them once with `toPercent`, so the snapshot, the tools and the cards all carry `34.2` for +34.2%, the same number the weapon and echo browsers show (#768).

## How a message flows

```mermaid
sequenceDiagram
    participant U as User
    participant P as AgentPanel (browser)
    participant S as snapshot.ts
    participant F as /api/agent/chat
    participant O as Orchestrator
    participant A as Build Advisor
    U->>P: question
    P->>S: buildAgentSnapshot (cached by fingerprint)
    S-->>P: build, roster, weapon/echo deltas, tuning picks
    P->>F: POST {messages, snapshot, intent?} (session cookie)
    F->>F: requireGrant, origin, size and schema checks
    F->>O: runAgentTurn (run.ts: stream, maxTurns 8)
    O->>A: ask_build_advisor (agent as tool)
    A->>A: data tools (game data + snapshot)
    A-->>O: findings + keys to show
    O-->>F: show_*_card → CARD event
    O-->>F: answer text
    F->>F: check the answer's numbers against tool outputs and the chat
    F-->>P: SSE: STEP_*, CARD, TEXT_MESSAGE_CONTENT, RUN_FINISHED (+ unverified)
```

## Agents and tools

```mermaid
flowchart LR
    O[Orchestrator<br/>talks to the user] -->|ask_build_advisor| A[Build Advisor<br/>does the analysis]
    O --> C1[get_context<br/>get_current_build<br/>list_my_characters]
    O --> D[show_character_card<br/>show_weapon_card<br/>show_echo_card<br/>show_team_card]
    A --> T[find_game_data<br/>get_character_kit<br/>get_recommended_teams<br/>compare_weapons<br/>rank_echo_upgrades<br/>rank_substat_rolls<br/>get_next_sequence_value<br/>get_current_build<br/>list_my_characters]
```

Only the orchestrator shows cards. The advisor ends its reply with a "Show:" list (kind, key or echoId, label) and the orchestrator decides what to show, so the same weapon isn't shown by both. `emitCard` sends a card once per kind and key per run; asking again with a new label sends it again, and `useAgentChat` replaces the earlier card (the later label wins).

Built on the OpenAI Agents SDK (`@openai/agents`). `api/_lib/agent/agents/index.ts` makes both agents; the advisor is exposed to the orchestrator with `agent.asTool()`, so it runs inside the same request with the same context.

Each tool is a plain definition in `api/_lib/agent/tools/` (`name`, `description`, zod `parameters`, `step` label, pure `execute(input, context)`), wrapped with the SDK's `tool()` only in `agents/index.ts`. That keeps them testable without a model, and an MCP server could serve the same definitions later. Rules:

- Parameters are all required; optional ones are `.nullable()` (OpenAI strict schemas).
- Tools never throw for bad input. They return `{ error, suggestions }` so the model can recover.
- Outputs are small and rounded. Lists are capped.
- Percent fields are already percents: round them, never multiply or divide.

Tools worth knowing:
- `compare_weapons` splits weapons in two (#770):
  - **`recommended`**: the signature and the character's suggested weapons, ranked by `damageChangePct` (passive fully active, the weapon browser's figure), with `statOnlyPct` (passive off) as the lower bound. `signature` and `bestAlternative` come from this list, so both gains are given together.
  - **`others`**: everything else, ranked by `statOnlyPct`, with `ifPassiveTriggersPct` as an upper bound. The calculator can't tell whether a kit can trigger a passive: Glint of Clouds shows +39% on Cartethyia only because its Aero DMG (which needs Tune Strain - Shifting, which she can't apply) is counted. The advisor never recommends one of these over a recommended weapon. Each also carries `passiveNeeds` (#773): the mechanics its passive text depends on that only some kits have (Tune Strain / Rupture by type, the six negative statuses or any of them, healing, shields), each with `kitMentions`, whether the character's own kit text mentions it. It's text matching on game data, not hand-kept tags, so it's a hint: the assistant says "its bonus needs Tune Strain - Shifting, which Cartethyia's kit doesn't apply". The weapon browser's figures are unchanged on purpose; the calculator doesn't model which kit can trigger what.
  - Options are at R1 against the current weapon at its current refinement. `show_weapon_card` uses the same figure: passive on for recommended weapons, off for others.
- `rank_echo_upgrades` lists every equipped slot, weakest first: `grade` (the Substat Score grade the echo tiles show; `*` while not fully tuned), `score`, `missingPrioritySubstats`, `replacements` with `deltaPct`, `equippedBy` on a replacement another resonator wears now (the assistant names them), `inInventory: false` on an equipped echo saved only on the character, and, when there are none, `whatToFarm` (cost, main stat, set, priority substats). An echo graded C or lower is worth replacing even with nothing better in the inventory.
- `get_current_build` also gives the rotation's `topAttacks` (up to 6, repeats merged, each with `timesUsed` so the answer can say a total covers several uses, and `sharePct` of the rotation's damage; absent when the Live Result Bar targets one attack) and the `enemy` the numbers assume (level, type, the resistance for this character's element). The orchestrator names the enemy in one short clause when it quotes damage (#781).
- `rank_substat_rolls` (#781): what one average roll of each priority substat adds to rotation damage now (`gainPct`), biggest first, with the roll's size (`rollValue`). It's the Echoes panel's roll-value method (ADR 0057) for the priority substats only.
- `get_next_sequence_value` (#781): the current sequence and what the next node adds (`gainPct`). It counts damage from the node's buffs to the rotation as written only; attacks the node unlocks, utility and survival aren't counted, and the assistant says so. Nothing at max sequence.
- `get_recommended_teams` reads the hand-written `suggestedTeams` only. A better team data source is pending (#768): the guide sites checked so far (Slyraf, Prydwen, Game8) don't allow reuse without permission.
- `step` is the status line the panel shows while the tool runs; `null` hides it (context and card tools).

## Where the data comes from

```mermaid
flowchart TB
    subgraph Build time
      G[scripts/agentGameData.ts] -->|buildAgentGameData| J[(api/_lib/agent/generated/<br/>agent-game-data.json)]
    end
    subgraph Browser, per message
      ST[(Pinia: characters,<br/>inventory, settings)] --> SN[snapshot.ts<br/>calculator helpers]
    end
    J -->|fs, cached| TL[Tools]
    SN -->|request body| TL
```

- **Game data** (`src/agent/gameData.ts`): the released roster only (`characterPickerRoster`), each character's kit as plain text, signature and suggested weapons, recommended teams, substat priorities, every weapon's passive, echo sets and echoes. Generated by a Vite plugin at build and dev start (gitignored, about 0.6 MB), read by the function with `fs`, and shipped with `vercel.json`'s `includeFiles`. Regenerate by hand with `npm run agent:data`.
- **Snapshot** (`src/agent/snapshot.ts`): the open character's build with final stats formatted like the Stats panel, the user's roster with sequences, every same-type weapon's `statOnlyPct`/`fullyBuffedPct` (`estimateWeaponSwapImpactBatch`), every equipped slot with its grade and the character's priority substats it's missing, plus swaps. An equipped slot saved on the character without an `echoId` is matched to the inventory echo with the same content (`getEchoIdentityKey`, the import duplicate check), so it gets an id and a card; one with no match is still graded but has `inInventory: false` and no card. Equipped echoes are left out of the swaps by id and by content, and each swap lists who else wears it (`equippedBy`, from `getEchoEquippedBy` and the inventory store's `equipped` map, which is also part of the snapshot fingerprint). The swaps are the six best same-cost inventory echoes by Substat Score, measured with `estimateEchoSwapImpactBatch`, keeping the top three gains (none without a rotation). The snapshot also carries the character's priority substats (weight at least half the top weight) and unfinished echoes worth tuning toward double crit, limited to ones that fit an equipped slot (same cost, main stat and set), so an echo from a set the character doesn't wear is never suggested. Rotation and damage type follow the Live Result Bar. The raw inventory never leaves the browser.

  Snapshot version 4 (#781) adds:
  - `build.enemy`: from `resolveTeamEnemyConfig`, with the resistance for the character's element (`resolveEnemyResistForElement`), in percent, and the enemy's base DEF (`baseDef`, 800 for most enemies; the server defaults it for tabs opened before it existed).
  - `build.rotation.label` and `topAttacks`: from the baseline run of `createSubstatMeasurer` (the same target and damage type as the Live Result Bar), merged by attack key and label (`topRotationAttacks`).
  - `substatRolls`: one `typicalSubstatRoll` of each priority substat through the same measurer, so about one run per priority substat.
  - `nextSequence`: the next node switched on with `nextChainLevelUpdates` (`src/calculator/resonanceChainLevels.ts`, the same rules as the workspace's chain track: grouped by "Sequence Node N", the active stance's entries only, stacks at their realistic max like Max all, mutual exclusions applied), merged into a copy of the character with `applyToggleUpdates`, and measured again. The user's data is never changed.

  All of it is cached with the rest of the snapshot by `snapshotFingerprint`.

## Events (`src/agent/protocol.ts`)

The response is `text/event-stream` with one JSON event per `data:` line. The shapes follow AG-UI's names but are our own small set:

| Event | Meaning |
|-------|---------|
| `RUN_STARTED` | The run began. `remaining: { hour, day }` gives the messages the user has left (#778); absent when the limit store isn't used or failed. |
| `STEP_STARTED {id, label, parentId?}` | A tool with a status line started. `parentId` nests advisor steps under the advisor call. |
| `STEP_FINISHED {id}` | That tool returned. |
| `TEXT_MESSAGE_CONTENT {delta}` | Answer text (the orchestrator's only; the advisor's reply goes to the orchestrator). |
| `CARD {card}` | Draw a card: `{kind, key, label?, deltaPct?}` (`deltaPct` in percent). Echo keys are `echoId`s; team keys are `Main+A+B`. A repeat of the same kind and key replaces the earlier card. |
| `RUN_FINISHED {usage, unverified?, truncated?}` | Done, with requests, tokens and an estimated cost, counted over both agents. `unverified` lists numbers in the answer that no tool or message gave (at most 10); absent when they all check out. `truncated` means the reply hit the output cap and stops early; the panel says so under it. |
| `RUN_ERROR {code, message}` | Stopped with one of the `AgentErrorCode`s. Never OpenAI's own message. |

```mermaid
stateDiagram-v2
    [*] --> pending: send
    pending --> streaming: first text
    pending --> error: RUN_ERROR / HTTP error
    streaming --> done: RUN_FINISHED
    streaming --> stopped: Stop / stream dropped
    pending --> stopped: Stop
    error --> pending: Retry
```

## Grounding: the numbers check

`api/_lib/agent/run.ts` runs one turn for both the handler and the evals. When the answer is complete it calls `checkGrounding` (`api/_lib/agent/grounding.ts`):

- **Checked:** percents (`34%`, `+6.2 %`) and figures of 1,000 or more (`812,345`). Smaller bare numbers are labels or counts (R1, S2, Lv 90, 4-cost, 2-piece, list numbers) and are skipped.
- **Sources:** every tool result in the run (recorded by `toSdkTool` on the run context, advisor tools included) and the conversation's messages. The advisor's reply is not a source, so a number it makes up and the orchestrator repeats is still flagged.
- **Match:** a source number rounded to the quote's precision equals it (`34.23` covers "34%" and "34.2%", not "35%" or "0.3%"). Signs are ignored.
- **Result:** unmatched numbers go out as `RUN_FINISHED.unverified`, and the panel shows "Couldn't verify: … Check these in the calculator." under the answer. The answer itself is never changed or blocked. The log line gets `checked` and `unverifiedCount` only.

The orchestrator is told to put comparisons in words rather than work out new figures, since a computed difference can't be traced.

## Evals (`evals/agent/`)

`npm run agent:eval` asks the real model a fixed set of questions and checks the answers with plain rules: tools called (or not), numbers grounded, cards shown once, words the answer must or mustn't contain, and a request and cost budget. It spends tokens (about a cent for the whole set with the default model), so it's run by hand and never in CI. `npm run test` doesn't pick it up.

- **Run:** `npm run agent:eval`, or `npm run agent:eval -- -t "weapon"` for matching cases. Needs `OPENAI_API_KEY` in `.env` / `.env.local`; `AGENT_MODEL` and friends apply. It writes the game data first if it's missing. It prints a pass/fail table with requests, tokens and cost, and saves full transcripts to `evals/agent/results/` (gitignored).
- **Add a case:** append to `EVAL_CASES` in `evals/agent/cases.ts`: a question (or a conversation ending with the user), a snapshot, and `expect`. Use `custom` for anything the shared checks can't say.
- **Snapshots:** `evals/agent/snapshots.ts` has small committed ones with real game keys. To test against your own builds, start `npm run dev` with `AGENT_EVAL_CAPTURE=1`: each chat request's snapshot is saved to `evals/agent/snapshots/captured/` (gitignored, dev server only), and a case can use it as `captured:<file name>`.
- **Reading failures:** a failure prints the answer. Before changing a check, decide whether the assistant or the check is wrong; the first run found the assistant answering about the open character when asked about one it didn't know.

## Kit summaries (#782, ADR [0067](./adr/0067-shared-kit-summary-cache.md))

"How does {name} work?" only depends on the app's kit data, so it's written once per character and kit version and shared with everyone.

- **Marked, not guessed.** The starter and follow-up chip send `intent: { kind: "kitSummary", characterKey }` with that message (`kitSummaryQuestion` in `src/agent/followUps.ts`; `useAgentChat` keeps it on the user turn, so Retry sends it again). Typed questions never carry one and always reach the live assistant, as do follow-ups in the same chat.
- **Written from kit data alone** (`api/_lib/agent/kitSummary.ts`). One model call with no tools: `KIT_SUMMARY_INSTRUCTIONS` and `kitFacts` (`get_character_kit`'s output without `owned`/`sequence`). The snapshot, roster and conversation are never sent. It streams like a live answer: a "Reading the kit" step, the text, a character card, `RUN_FINISHED`.
- **Key:** `kit-summary:<characterKey>:<hash>`, the hash being SHA-256 of the kit facts, the prompt, the model and `KIT_SUMMARY_FORMAT_VERSION`. A kit data fix, a prompt edit or a model change gives a new key. Entries expire after 30 days.
- **Stored only when trustworthy** (`isCacheable`): finished, not cut off or stopped, and every number found in the kit data. A flagged answer is still shown to the person who asked, and the next request writes a new one.
- **Limits.** A hit replays the stored text and card with zero usage and doesn't count; `peekUserLimit` reads the counts left without using one, so the composer's warning stays right. A hit is served even to a user who is out of messages. A miss counts once.
- **Store** (`api/_lib/agent/summaryCache.ts`): Upstash Redis (`GET`, `SET … EX`) with the limits' env vars, else a per-instance memory map. A cache error is logged (`agent_summary_cache_error`) and treated as a miss.
- **Released only.** An `intent` naming a character the game data doesn't have gets 400 before it counts or calls the model.
- **Logs:** `agent_kit_summary` with `cache: "hit"` or `"miss"`, and for a miss `stored`, usage and timing.

## Server checks (`api/_lib/agent/handler.ts`)

```mermaid
flowchart TD
    R[POST /api/agent/chat] --> M{POST?} -->|no| E405[405]
    M --> G{requireGrant private} -->|no| E401[401 / 403]
    G --> O{same origin?} -->|no| E403[403]
    O --> J{JSON?} -->|no| E415[415]
    J --> C{configured and AGENT_ENABLED?} -->|no| E503[503]
    C --> S{≤ 256 KB?} -->|no| E413[413]
    S --> Z{schema: ≤ 20 messages, last from user, ≤ 1000 chars} -->|no| E400[400]
    Z --> K{intent kitSummary?} -->|yes| KC{released character?} -->|no| E400K[400]
    KC --> KH{in the summary cache?} -->|yes| REPLAY[replay it: no count, no model call]
    KH -->|no| U
    K -->|no| U{under the user's hourly and daily limit?} -->|no| E429[429 user_rate_limited + Retry-After]
    U --> RUN[stream the run, or write the summary]
```

Every refusal happens before any model call. The run is capped at 8 orchestrator turns and 6 advisor turns, and output tokens per response (`AGENT_MAX_OUTPUT_TOKENS`). Stopping in the panel aborts the request, which aborts the run. Logs hold counts only (requests, tokens, cost, duration, error code, `truncated`, `budgetHit`), never message text.

## Limits (#776, ADR [0066](./adr/0066-assistant-per-user-limits.md))

- **Long answers.** Both prompts say to give the short answer to a request for a very long or exhaustive one, say so in a line, and offer to go part by part. If a reply still reaches `AGENT_MAX_OUTPUT_TOKENS`, the SDK throws on OpenAI's `response.incomplete`; `runAgentTurn` keeps the text already streamed and finishes with `RUN_FINISHED { truncated: true }` instead of an error, and the panel adds "This answer hit the length limit. Ask about one part for more." With nothing streamed yet it stays an error.
- **Per message** (`api/_lib/agent/budget.ts`). Every finished model response (`response_done`), from the orchestrator's stream and the advisor's `onStream`, is counted. Once `AGENT_MAX_REQUESTS_PER_MESSAGE` or `AGENT_MAX_TOKENS_PER_MESSAGE` is reached, a response that asks for more work (tool calls) aborts the run and it ends with `RUN_ERROR budget_exceeded`; a final reply already written is let through. The eval set's heaviest message uses about 10 requests and 17K tokens.
- **Per user** (`api/_lib/agent/userLimit.ts`). After the schema check, `checkUserLimit` adds one to the user's hour and day counters (fixed UTC windows) and refuses with 429 `user_rate_limited`, `Retry-After` and "Try again in N minutes" when either is over `AGENT_USER_LIMIT_PER_HOUR` / `_PER_DAY`. Keys are an HMAC of the Discord id with `AUTH_SESSION_SECRET` and expire with their window. The counters live in Upstash Redis (one REST pipeline per message, no client library) when `KV_REST_API_URL`/`KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_*`) are set; otherwise in the instance's memory, which only limits each instance. If the store fails, the message is allowed and `agent_limit_store_error` is logged. A refused message still counts. An allowed message sends the counts left on `RUN_STARTED`; once the hour or day has 5 or fewer, the composer swaps its keyboard hint for "3 messages left this hour" / "4 messages left today" (`remainingNotice` in `useAgentChat.ts`, #778). A 429 clears the counts, since its message says when to try again.
- **In the panel.** `budget_exceeded` and `user_rate_limited` show their message without Retry, since retrying hits the same limit.

## Environment variables

| Name | Default | Notes |
|------|---------|-------|
| `OPENAI_API_KEY` | none | Server-only, never `VITE_`. Without it the endpoint answers 503 `not_configured`. |
| `AGENT_ENABLED` | off | Must be `true` to run. The kill switch. |
| `AGENT_MODEL` | `gpt-6-luna` | The orchestrator's model. |
| `AGENT_ADVISOR_MODEL` | `AGENT_MODEL` | The advisor's model. |
| `AGENT_MAX_OUTPUT_TOKENS` | 1200 | Per model response. |
| `AGENT_REASONING_EFFORT` | `low` | Empty for models without reasoning. |
| `AGENT_PRICE_INPUT_PER_M`, `AGENT_PRICE_OUTPUT_PER_M` | default model's prices | USD per million tokens, for the cost shown in the panel. Without them, other models show tokens only. |
| `OPENAI_AGENTS_DISABLE_TRACING` | on | `true` turns off OpenAI traces. In production traces never include inputs or outputs. |
| `AGENT_MAX_REQUESTS_PER_MESSAGE` | 12 | Model requests per message, both agents together. |
| `AGENT_MAX_TOKENS_PER_MESSAGE` | 60000 | Input plus output tokens per message, both agents together. |
| `AGENT_USER_LIMIT_PER_HOUR`, `AGENT_USER_LIMIT_PER_DAY` | 30, 150 | Messages per user. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | none | Upstash Redis REST endpoint for the per-user counts and the shared kit summaries (`UPSTASH_REDIS_REST_URL`/`_TOKEN` also work). Without them each instance counts in memory. |

Set a hard spending cap on the OpenAI project too: the panel's cost is only an estimate.

## How to

- **Add a tool**: write it in `api/_lib/agent/tools/` with `defineAgentTool`, add it to the right list in `tools/index.ts`, mention it in `agents/prompts.ts` if the agents need to know when to use it, and add a case to `tests/api/agentTools.test.ts`.
- **Add data to the snapshot**: compute it in `snapshot.ts` with existing calculator helpers, add the type in `protocol.ts` and the schema in `api/_lib/agent/schema.ts` (with size limits), and test that it matches the calculator in `tests/agent/snapshot.test.ts`. Bump `AGENT_SNAPSHOT_VERSION` if old clients would send the wrong shape.
- **Add a card kind**: add it to `AgentCard` and the schema, a `show_*_card` tool that validates the key, a resolver in `cards.ts`, and a branch in `AgentCard.vue`.
- **Try it locally**: put `OPENAI_API_KEY` and `AGENT_ENABLED=true` in `.env.local` (or `.env`), sign in at `/login` with an account that has the role, and use the Ask item.

## Tests

- `tests/api/agentHandler.test.ts`: every refusal with no model call, a full scripted run (orchestrator → advisor → tools → card → text → usage) with the SDK's `ScriptedModel`, error mapping, the step cap, and unverified numbers (including one only the advisor wrote).
- `tests/api/agentTools.test.ts`: each tool, unknown keys, size caps, strict schemas.
- `tests/agent/snapshot.test.ts`: the snapshot's numbers match the calculator's own functions (including substat rolls and the next sequence); no raw inventory; the user's data is unchanged.
- `tests/agent/followUps.test.ts`: which follow-up questions are offered, and which carry the kit summary intent.
- `tests/api/agentKitSummary.test.ts`: the summary's input has no user data, the key changes with the kit, prompt or model, what's stored, the replay, the cache stores and `peekUserLimit`.
- `tests/api/agentHandler.test.ts` ("kit summaries from the shared cache (#782)"): a second request makes no model call, hits don't count, unreleased characters are refused, flagged answers aren't stored, a cache failure still answers, and typed questions bypass the cache.
- `tests/calculator/resonanceChainLevels.test.ts`: chain grouping, levels, mutual exclusion and the next-node update.
- `tests/agent/gameData.test.ts`: released roster only, deterministic, plain text.
- `tests/agent/markdown.test.ts`: raw HTML escaped, unsafe links and images dropped.
- `tests/composables/useAgentChat.test.ts`: streaming, history, errors, Retry, Stop, unverified numbers.
- `tests/api/agentGrounding.test.ts`: what's checked, what's skipped, rounding, signs, sources from the chat, the cap.
- `tests/api/agentEvalChecks.test.ts`: each eval check, and that every committed eval snapshot passes the chat schema.
- `cypress/e2e/auth/agentPanel.cy.ts`: visibility by grant and UI, a stubbed stream, errors, follow-up questions, the starter's kit summary intent, phone and menu entry points.
