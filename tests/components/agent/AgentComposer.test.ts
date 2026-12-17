import { describe, it, expect } from "vitest";
import { render } from "@testing-library/vue";
import AgentComposer from "../../../src/components/agent/AgentComposer.vue";

describe("AgentComposer messages-left notice (#778)", () => {
  it("shows the keyboard hint without a notice", () => {
    const { container, getByText } = render(AgentComposer, { props: { running: false, placeholder: "Ask" } });
    expect(getByText(/Enter to send/)).toBeTruthy();
    expect(container.querySelector("[data-test-agent-remaining]")).toBeNull();
  });

  it("replaces the hint with the notice", () => {
    const { container, queryByText } = render(AgentComposer, {
      props: { running: false, placeholder: "Ask", notice: "3 messages left this hour" },
    });
    const notice = container.querySelector("[data-test-agent-remaining]");
    expect(notice?.textContent).toBe("3 messages left this hour");
    expect(notice?.getAttribute("aria-live")).toBe("polite");
    expect(queryByText(/Enter to send/)).toBeNull();
  });
});
