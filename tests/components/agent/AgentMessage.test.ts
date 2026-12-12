import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import AgentMessage from "../../../src/components/agent/AgentMessage.vue";
import type { ChatTurn } from "../../../src/composables/useAgentChat";

const baseTurn: ChatTurn = { id: 2, role: "assistant", text: "Her kit has three parts.", cards: [], steps: [], status: "done" };

function renderTurn(turn: Partial<ChatTurn>) {
  return render(AgentMessage, {
    props: { turn: { ...baseTurn, ...turn }, canRetry: true, characters: {}, inventoryEchoes: [], characterKey: null },
    global: { stubs: { RouterLink: true } },
  });
}

describe("AgentMessage guardrails (#776)", () => {
  it("notes a reply that hit the length limit", () => {
    const { container } = renderTurn({ truncated: true });
    expect(container.querySelector("[data-test-agent-truncated]")?.textContent).toContain("hit the length limit");
    expect(renderTurn({}).container.querySelector("[data-test-agent-truncated]")).toBeNull();
  });

  it("offers no Retry for the per-user limit or the message budget, but does for other errors", () => {
    const error = (code: "user_rate_limited" | "budget_exceeded" | "upstream_error") =>
      renderTurn({ status: "error", error: { code, message: "x" } }).container.querySelector("[data-test-agent-retry]");
    expect(error("user_rate_limited")).toBeNull();
    expect(error("budget_exceeded")).toBeNull();
    expect(error("upstream_error")).not.toBeNull();
  });
});
