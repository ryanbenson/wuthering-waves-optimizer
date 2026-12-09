// The private build assistant (issue #766, ADR 0065). The server and the agents are
// unit-tested in tests/api with a scripted model; here /api/auth/session and
// /api/agent/chat are stubbed to drive the panel.

const SIGNED_IN = {
  configured: true,
  loggedIn: true,
  user: { id: "42", name: "Rover" },
  grants: ["private"],
};

function sse(events: object[]): string {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
}

function stubSession(body: object) {
  cy.intercept("GET", "/api/auth/session", { statusCode: 200, body }).as("session");
}

function visit(path: string, ui: "v3" | "classic" = "v3", viewport: "desktop" | "phone" = "desktop") {
  if (viewport === "phone") cy.viewport(390, 844);
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "settings",
        JSON.stringify(ui === "v3" ? { config: {}, labs: {} } : { config: { useClassicUi: true }, labs: {} }),
      );
    },
  });
}

describe("Private build assistant", () => {
  it("is hidden without the private grant", () => {
    stubSession({ ...SIGNED_IN, grants: [] });
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-logo]").should("exist");
    cy.get("[data-test-nav-agent]").should("not.exist");
    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-agent]").should("not.exist");
  });

  it("is hidden when logged out and in the classic UI", () => {
    stubSession({ configured: true, loggedIn: false });
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").should("not.exist");

    stubSession(SIGNED_IN);
    visit("/", "classic");
    cy.wait("@session");
    cy.get("[data-test-agent-panel]").should("not.exist");
    cy.get("[data-test-nav-agent]").should("not.exist");
  });

  it("opens from the rail, streams an answer with steps and a card, and starts over", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED" },
        { type: "STEP_STARTED", id: "c1", label: "Asking the build advisor" },
        { type: "STEP_STARTED", id: "a1", label: "Checking recommended teams", parentId: "c1" },
        { type: "STEP_FINISHED", id: "a1" },
        { type: "CARD", card: { kind: "team", key: "Carlotta+Zhezhi+Shorekeeper", label: "Hypercarry" } },
        { type: "CARD", card: { kind: "weapon", key: "NotAWeapon" } },
        { type: "STEP_FINISHED", id: "c1" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Pair her with **Zhezhi** <script>alert(1)</script>" },
        { type: "RUN_FINISHED", usage: { requests: 3, inputTokens: 4000, outputTokens: 500, costUsd: 0.00065 } },
      ]),
    }).as("chat");
    visit("/");
    cy.wait("@session");

    cy.get("[data-test-nav-agent]").should("contain.text", "Ask").click();
    cy.get("[data-test-agent-panel]").should("be.visible");
    cy.get("[data-test-agent-empty]").should("be.visible");
    cy.get("[data-test-agent-starter]").first().click();

    cy.wait("@chat").its("request.body").should((body) => {
      expect(body.messages).to.have.length(1);
      expect(body.snapshot).to.have.property("version", 1);
      expect(body.snapshot).to.have.property("roster");
    });
    cy.get("[data-test-agent-message=user]").should("have.length", 1);
    cy.get("[data-test-agent-text]").should("contain.text", "Pair her with").find("strong").should("contain.text", "Zhezhi");
    cy.get("[data-test-agent-text] script").should("not.exist");
    cy.get("[data-test-agent-text]").should("contain.text", "<script>");
    // The team card is drawn from app data; the unknown weapon key is dropped.
    cy.get("[data-test-agent-card=team]").should("contain.text", "Carlotta").and("contain.text", "Hypercarry");
    cy.get("[data-test-agent-card=weapon]").should("not.exist");
    cy.get("[data-test-agent-steps-toggle]").should("contain.text", "3 steps").click();
    cy.get("[data-test-agent-step]").should("have.length", 3);
    cy.get("[data-test-agent-usage]").should("contain.text", "4.5k tokens");

    cy.get("[data-test-agent-new-chat]").click();
    cy.get("[data-test-agent-empty]").should("be.visible");
    cy.get("[data-test-agent-close]").click();
    cy.get("[data-test-agent-panel]").should("not.exist");
  });

  it("shows an error with Retry, and sign in again on 401", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([{ type: "RUN_STARTED" }, { type: "RUN_ERROR", code: "too_many_steps", message: "That question needed too many steps." }]),
    }).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-input]").type("Tell me everything{enter}");
    cy.wait("@chat");
    cy.get("[data-test-agent-error]").should("contain.text", "too many steps");

    cy.intercept("POST", "/api/agent/chat", { statusCode: 401, body: { error: "unauthorized" } }).as("expired");
    cy.get("[data-test-agent-retry]").click();
    cy.wait("@expired");
    cy.get("[data-test-agent-error]").should("contain.text", "sign-in has expired").find("a").should("have.attr", "href", "/login");
  });

  it("opens from the phone header and the menu", () => {
    stubSession(SIGNED_IN);
    visit("/", "v3", "phone");
    cy.wait("@session");
    cy.get("[data-test-nav-agent-phone]").click();
    cy.get("[data-test-agent-panel]").should("be.visible");
    cy.get("[data-test-agent-close]").click();

    cy.viewport(1280, 800);
    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-agent]").click();
    cy.get("[data-test-agent-panel]").should("be.visible");
  });
});
