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
      expect(body.snapshot).to.have.property("version", 4);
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
    cy.get("[data-test-agent-unverified]").should("not.exist");

    cy.get("[data-test-agent-new-chat]").click();
    cy.get("[data-test-agent-empty]").should("be.visible");
    cy.get("[data-test-agent-close]").click();
    cy.get("[data-test-agent-panel]").should("not.exist");
  });

  it("draws an echo card from the inventory with the echo tiles' grade badge", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "CARD", card: { kind: "echo", key: "weak-echo", label: "Replace first" } },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Your weakest echo is graded low." },
        { type: "RUN_FINISHED", usage: { requests: 1, inputTokens: 10, outputTokens: 5, costUsd: 0 } },
      ]),
    }).as("chat");
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: {}, labs: {} }));
        win.localStorage.setItem(
          "inventory",
          JSON.stringify({
            echoes: [
              {
                echoId: "weak-echo",
                echo: "GlacioDreadmane",
                type: 3,
                rank: 5,
                stat: "Glacio",
                echoSet: "FrostyResolve",
                echoSubStatsType1: "HP_FLAT",
                echoSubStatsValue1: "320",
                echoSubStatsType2: "DEF",
                echoSubStatsValue2: "8.1",
                echoSubStatsType3: "DEF_FLAT",
                echoSubStatsValue3: "40",
                echoSubStatsType4: "HP",
                echoSubStatsValue4: "6.4",
                echoSubStatsType5: "EnergyRegen",
                echoSubStatsValue5: "6.8",
              },
            ],
          }),
        );
      },
    });
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-input]").type("Which echo should I replace?{enter}");
    cy.wait("@chat");
    cy.get("[data-test-agent-card=echo]").should("contain.text", "Glacio Dreadmane").and("contain.text", "Replace first");
    cy.get("[data-test-agent-echo-grade]").invoke("text").should("match", /^\s*(E|D|C|B|A|S|SS|SSS) \d+%\s*$/);
  });

  it("warns under the answer about numbers the server couldn't verify (#770)", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "The Last Dance is about 35% better." },
        { type: "RUN_FINISHED", usage: { requests: 1, inputTokens: 10, outputTokens: 5, costUsd: 0 }, unverified: ["35%"] },
      ]),
    }).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-starter]").first().click();
    cy.wait("@chat");
    cy.get("[data-test-agent-unverified]").should("contain.text", "Couldn't verify: 35%");
  });

  it("notes a reply cut off at the length limit, and shows the per-user limit without Retry (#776)", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Her kit has three parts. First," },
        { type: "RUN_FINISHED", usage: { requests: 1, inputTokens: 10, outputTokens: 5, costUsd: 0 }, truncated: true },
      ]),
    }).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-starter]").first().click();
    cy.wait("@chat");
    cy.get("[data-test-agent-truncated]").should("contain.text", "hit the length limit");

    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 429,
      headers: { "retry-after": "720" },
      body: { error: "user_rate_limited", message: "You've hit the assistant's limit for now. Try again in 12 minutes." },
    }).as("limited");
    cy.get("[data-test-agent-input]").type("And her Forte Circuit?{enter}");
    cy.wait("@limited");
    cy.get("[data-test-agent-error]").should("contain.text", "Try again in 12 minutes");
    cy.get("[data-test-agent-retry]").should("not.exist");
  });

  it("warns when only a few messages are left, in place of the keyboard hint (#778)", () => {
    stubSession(SIGNED_IN);
    const reply = (remaining: { hour: number; day: number }) => ({
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED", remaining },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Sure." },
        { type: "RUN_FINISHED", usage: { requests: 1, inputTokens: 10, outputTokens: 5, costUsd: 0 } },
      ]),
    });
    cy.intercept("POST", "/api/agent/chat", reply({ hour: 20, day: 100 })).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-starter]").first().click();
    cy.wait("@chat");
    cy.get("[data-test-agent-composer]").should("contain.text", "Enter to send");
    cy.get("[data-test-agent-remaining]").should("not.exist");

    cy.intercept("POST", "/api/agent/chat", reply({ hour: 2, day: 90 })).as("low");
    cy.get("[data-test-agent-input]").type("And her Forte Circuit?{enter}");
    cy.wait("@low");
    cy.get("[data-test-agent-remaining]").should("have.text", "2 messages left this hour");
    cy.get("[data-test-agent-composer]").should("not.contain.text", "Enter to send");
  });

  it("suggests follow-up questions under a finished answer, and hides them on an error (#781)", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Start with your main damage dealer." },
        { type: "RUN_FINISHED", usage: { requests: 1, inputTokens: 10, outputTokens: 5, costUsd: 0 } },
      ]),
    }).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-starter]").first().invoke("text").then((raw) => {
      const asked = raw.trim();
      cy.get("[data-test-agent-starter]").first().click();
      cy.wait("@chat");
      // Up to three, and never the question just asked.
      cy.get("[data-test-agent-followup]")
        .should("have.length.within", 1, 3)
        .each(($chip) => expect($chip.text().trim()).not.to.equal(asked));
    });

    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([{ type: "RUN_STARTED" }, { type: "RUN_ERROR", code: "too_many_steps", message: "That question needed too many steps." }]),
    }).as("failed");
    cy.get("[data-test-agent-followup]").first().invoke("text").then((raw) => {
      const followUp = raw.trim();
      cy.get("[data-test-agent-followup]").first().click();
      cy.wait("@failed").its("request.body.messages").should((messages) => {
        expect(messages[messages.length - 1]).to.deep.equal({ role: "user", content: followUp });
      });
    });
    cy.get("[data-test-agent-error]").should("exist");
    cy.get("[data-test-agent-followups]").should("not.exist");
  });

  it("marks the 'How does … work?' starter for the shared cache, and not a typed question (#782)", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/agent/chat", {
      statusCode: 200,
      headers: { "content-type": "text/event-stream" },
      body: sse([
        { type: "RUN_STARTED" },
        { type: "TEXT_MESSAGE_CONTENT", delta: "Here's how they play." },
        { type: "RUN_FINISHED", usage: { requests: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 } },
      ]),
    }).as("chat");
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-nav-agent]").click();
    cy.get("[data-test-agent-starter]").first().should("contain.text", "How does").click();
    cy.wait("@chat").its("request.body").should((body) => {
      expect(body.intent).to.have.property("kind", "kitSummary");
      // The open character's key, whatever the shown name is.
      expect(body.intent.characterKey).to.equal(body.snapshot.characterKey);
    });

    cy.get("[data-test-agent-input]").type("How does their Forte work?{enter}");
    cy.wait("@chat").its("request.body").should((body) => {
      expect(body).not.to.have.property("intent");
      expect(body.messages).to.have.length(3);
    });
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
