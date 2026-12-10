/**
 * The two agents (ADR 0065): an orchestrator that talks to the user, and a
 * Build Advisor it calls as a tool (`agent.asTool`). With agents as tools the
 * orchestrator stays in charge and can combine several specialists' answers,
 * which is where a Wiki agent will attach later (one more `asTool`).
 */
import { Agent, tool, type FunctionTool, type ModelSettings } from "@openai/agents";
import type { AgentConfig } from "../config.js";
import type { AgentRunContext } from "../context.js";
import { ASK_ADVISOR_TOOL, CONTEXT_TOOLS, DATA_TOOLS, DISPLAY_TOOLS } from "../tools/index.js";
import type { AgentToolDef } from "../tools/shared.js";
import { ADVISOR_INSTRUCTIONS, ADVISOR_TOOL_DESCRIPTION, ORCHESTRATOR_INSTRUCTIONS } from "./prompts.js";

export const ORCHESTRATOR_MAX_TURNS = 8;
export const ADVISOR_MAX_TURNS = 6;

type AdvisorStreamEvent = Parameters<NonNullable<Parameters<Agent<AgentRunContext>["asTool"]>[0]["onStream"]>>[0];

/**
 * Wraps a plain tool definition with the SDK's `tool()`; its result goes to
 * the model as JSON and is kept on the run context for the numbers check
 * (#770). The advisor's own reply isn't a tool result, so a number it makes
 * up and the orchestrator repeats is still flagged.
 */
export function toSdkTool(def: AgentToolDef<any>): FunctionTool<AgentRunContext> {
  return tool({
    name: def.name,
    description: def.description,
    parameters: def.parameters,
    execute: async (input: unknown, runContext) => {
      if (!runContext) return JSON.stringify({ error: "no_context" });
      const output = JSON.stringify(def.execute(input as never, runContext.context));
      runContext.context.toolOutputs.push(output);
      return output;
    },
    errorFunction: () => JSON.stringify({ error: "tool_failed" }),
  }) as FunctionTool<AgentRunContext>;
}

export function modelSettingsFor(config: Pick<AgentConfig, "maxOutputTokens" | "reasoningEffort">): ModelSettings {
  return {
    maxTokens: config.maxOutputTokens,
    // Don't keep responses on OpenAI's side; the conversation lives only in the panel.
    store: false,
    ...(config.reasoningEffort ? { reasoning: { effort: config.reasoningEffort } } : {}),
  };
}

export type AgentModels = { orchestrator: string; advisor: string };

export function createAgents(
  config: Pick<AgentConfig, "maxOutputTokens" | "reasoningEffort">,
  models: AgentModels,
  onAdvisorEvent?: (event: AdvisorStreamEvent) => void | Promise<void>,
) {
  const settings = modelSettingsFor(config);
  const advisor = new Agent<AgentRunContext>({
    name: "Build Advisor",
    instructions: ADVISOR_INSTRUCTIONS,
    model: models.advisor,
    modelSettings: settings,
    // No card tools: the advisor recommends keys and the orchestrator decides what to show (#768).
    tools: DATA_TOOLS.map(toSdkTool),
  });

  const orchestrator = new Agent<AgentRunContext>({
    name: "Build assistant",
    instructions: ORCHESTRATOR_INSTRUCTIONS,
    model: models.orchestrator,
    modelSettings: settings,
    tools: [
      advisor.asTool({
        toolName: ASK_ADVISOR_TOOL,
        toolDescription: ADVISOR_TOOL_DESCRIPTION,
        runOptions: { maxTurns: ADVISOR_MAX_TURNS },
        ...(onAdvisorEvent ? { onStream: onAdvisorEvent } : {}),
      }),
      ...[...CONTEXT_TOOLS, ...DISPLAY_TOOLS].map(toSdkTool),
    ],
  });

  return { orchestrator, advisor };
}
