# Build assistant (`src/agent/`, `api/_lib/agent/`)

A private chat panel that answers three kinds of question about the open character: how they work, what to upgrade next, and who to team them with. Only accounts with the `private` grant (ADR 0064) see it, and the server checks the grant on every message. Decision record: [ADR 0065](./adr/0065-private-build-assistant.md). Issue: #766.

- **v3 UI only.** The Ask item on the rail, a sparkle button on the phone header, and Build assistant in the "…" menu's Account group. `AppLayout.vue` lazy-loads `AgentPanel.vue` only for accounts that can use it.
- **Read-only.** No tool changes user data. Answers suggest; the user acts in the calculator.
- **Nothing saved.** The conversation lives in memory (`useAgentChat`), never in Pinia or localStorage. A reload or New chat clears it. OpenAI is called with `store: false`.
- **Numbers come from the calculator.** The browser precomputes everything numeric (`src/agent/snapshot.ts`) with the same helpers the UI uses. The model only quotes them.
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
    P->>F: POST {messages, snapshot} (session cookie)
    F->>F: requireGrant, origin, size and schema checks
    F->>O: run (stream, maxTurns 8)
    O->>A: ask_build_advisor (agent as tool)
    A->>A: data tools (game data + snapshot)
    A-->>O: findings + keys to show
    O-->>F: show_*_card → CARD event
    O-->>F: answer text
    F-->>P: SSE: STEP_*, CARD, TEXT_MESSAGE_CONTENT, RUN_FINISHED
```

## Agents and tools

```mermaid
flowchart LR
    O[Orchestrator<br/>talks to the user] -->|ask_build_advisor| A[Build Advisor<br/>does the analysis]
    O --> C1[get_context<br/>get_current_build<br/>list_my_characters]
    O --> D[show_character_card<br/>show_weapon_card<br/>show_echo_card<br/>show_team_card]
    A --> T[find_game_data<br/>get_character_kit<br/>get_recommended_teams<br/>compare_weapons<br/>rank_echo_upgrades<br/>get_current_build<br/>list_my_characters]
```

Only the orchestrator shows cards. The advisor ends its reply with a "Show:" list (kind, key or echoId, label) and the orchestrator decides what to show, so the same weapon isn't shown by both. `emitCard` sends a card once per kind and key per run; asking again with a new label sends it again, and `useAgentChat` replaces the earlier card (the later label wins).

Built on the OpenAI Agents SDK (`@openai/agents`). `api/_lib/agent/agents/index.ts` makes both agents; the advisor is exposed to the orchestrator with `agent.asTool()`, so it runs inside the same request with the same context.

Each tool is a plain definition in `api/_lib/agent/tools/` (`name`, `description`, zod `parameters`, `step` label, pure `execute(input, context)`), wrapped with the SDK's `tool()` only in `agents/index.ts`. That keeps them testable without a model, and an MCP server could serve the same definitions later. Rules:

- Parameters are all required; optional ones are `.nullable()` (OpenAI strict schemas).
- Tools never throw for bad input. They return `{ error, suggestions }` so the model can recover.
- Outputs are small and rounded. Lists are capped.
- Percent fields are already percents: round them, never multiply or divide.

Tools worth knowing:
- `compare_weapons` leads with `damageChangePct` (the passive fully active, the weapon browser's figure), then `statOnlyPct` (lower bound, passive not counted). Options are at R1 against the current weapon at its current refinement. It also returns `signature` and `bestAlternative` so both gains are given together.
- `rank_echo_upgrades` lists every equipped slot, weakest first: `grade` (the Substat Score grade the echo tiles show; `*` while not fully tuned), `score`, `missingPrioritySubstats`, `replacements` with `deltaPct`, and, when there are none, `whatToFarm` (cost, main stat, set, priority substats). An echo graded C or lower is worth replacing even with nothing better in the inventory.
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
- **Snapshot** (`src/agent/snapshot.ts`): the open character's build with final stats formatted like the Stats panel, the user's roster with sequences, every same-type weapon's `statOnlyPct`/`fullyBuffedPct` (`estimateWeaponSwapImpactBatch`), every equipped slot with its grade and the character's priority substats it's missing, plus swaps (the six best same-cost inventory echoes by Substat Score, measured with `estimateEchoSwapImpactBatch`, keeping the top three gains; none without a rotation), the character's priority substats (weight at least half the top weight), and unfinished echoes worth tuning toward double crit. Rotation and damage type follow the Live Result Bar. The raw inventory never leaves the browser.

## Events (`src/agent/protocol.ts`)

The response is `text/event-stream` with one JSON event per `data:` line. The shapes follow AG-UI's names but are our own small set:

| Event | Meaning |
|-------|---------|
| `RUN_STARTED` | The run began. |
| `STEP_STARTED {id, label, parentId?}` | A tool with a status line started. `parentId` nests advisor steps under the advisor call. |
| `STEP_FINISHED {id}` | That tool returned. |
| `TEXT_MESSAGE_CONTENT {delta}` | Answer text (the orchestrator's only; the advisor's reply goes to the orchestrator). |
| `CARD {card}` | Draw a card: `{kind, key, label?, deltaPct?}` (`deltaPct` in percent). Echo keys are `echoId`s; team keys are `Main+A+B`. A repeat of the same kind and key replaces the earlier card. |
| `RUN_FINISHED {usage}` | Done, with requests, tokens and an estimated cost. |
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
    Z --> RUN[stream the run]
```

Every refusal happens before any model call. The run is capped at 8 orchestrator turns and 6 advisor turns, and output tokens per response (`AGENT_MAX_OUTPUT_TOKENS`). Stopping in the panel aborts the request, which aborts the run. Logs hold counts only (requests, tokens, cost, duration, error code), never message text.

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

Set a hard spending cap on the OpenAI project too: the panel's cost is only an estimate.

## How to

- **Add a tool**: write it in `api/_lib/agent/tools/` with `defineAgentTool`, add it to the right list in `tools/index.ts`, mention it in `agents/prompts.ts` if the agents need to know when to use it, and add a case to `tests/api/agentTools.test.ts`.
- **Add data to the snapshot**: compute it in `snapshot.ts` with existing calculator helpers, add the type in `protocol.ts` and the schema in `api/_lib/agent/schema.ts` (with size limits), and test that it matches the calculator in `tests/agent/snapshot.test.ts`. Bump `AGENT_SNAPSHOT_VERSION` if old clients would send the wrong shape.
- **Add a card kind**: add it to `AgentCard` and the schema, a `show_*_card` tool that validates the key, a resolver in `cards.ts`, and a branch in `AgentCard.vue`.
- **Try it locally**: put `OPENAI_API_KEY` and `AGENT_ENABLED=true` in `.env.local` (or `.env`), sign in at `/login` with an account that has the role, and use the Ask item.

## Tests

- `tests/api/agentHandler.test.ts`: every refusal with no model call, a full scripted run (orchestrator → advisor → tools → card → text → usage) with the SDK's `ScriptedModel`, error mapping and the step cap.
- `tests/api/agentTools.test.ts`: each tool, unknown keys, size caps, strict schemas.
- `tests/agent/snapshot.test.ts`: the snapshot's numbers match the calculator's own functions; no raw inventory.
- `tests/agent/gameData.test.ts`: released roster only, deterministic, plain text.
- `tests/agent/markdown.test.ts`: raw HTML escaped, unsafe links and images dropped.
- `tests/composables/useAgentChat.test.ts`: streaming, history, errors, Retry, Stop.
- `cypress/e2e/auth/agentPanel.cy.ts`: visibility by grant and UI, a stubbed stream, errors, phone and menu entry points.
