// Private Discord sign-in (issue #763, ADR 0064). The server side is unit-tested
// in tests/api; here /api/auth/session is stubbed to drive the UI.

const SIGNED_IN = {
  configured: true,
  loggedIn: true,
  user: { id: "42", name: "Rover" },
  grants: ["private"],
};

function stubSession(body: object) {
  cy.intercept("GET", "/api/auth/session", { statusCode: 200, body }).as("session");
}

function visit(path: string, ui: "v3" | "classic" = "v3") {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "settings",
        JSON.stringify(
          ui === "v3"
            ? { config: {}, labs: { liveResultBar: { isEnabled: true } } }
            : { config: { useClassicUi: true }, labs: {} },
        ),
      );
    },
  });
}

describe("Private Discord sign-in", () => {
  it("shows the Discord button on /login when sign-in is set up", () => {
    stubSession({ configured: true, loggedIn: false });
    visit("/login");
    cy.get("[data-test-login-discord]")
      .should("contain.text", "Log in with Discord")
      .and("have.attr", "href", "/api/auth/discord/start");
    cy.get('meta[name="robots"]').should("have.attr", "content", "noindex, nofollow");
  });

  it("explains a rejected sign-in", () => {
    stubSession({ configured: true, loggedIn: false });
    visit("/login?error=not-authorized");
    cy.get("[data-test-login-error]").should("contain.text", "doesn't have access");
    cy.get("[data-test-login-discord]").should("exist");
  });

  it("says when sign-in isn't set up", () => {
    stubSession({ configured: false, loggedIn: false });
    visit("/login");
    cy.get("[data-test-login-not-configured]").should("exist");
    cy.get("[data-test-login-discord]").should("not.exist");
  });

  it("has no Log out in the menu while logged out", () => {
    stubSession({ configured: true, loggedIn: false });
    visit("/");
    cy.wait("@session");
    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-menu-v3]").should("be.visible");
    cy.get("[data-test-options-logout]").should("not.exist");
  });

  it("logs out from the v3 menu", () => {
    stubSession(SIGNED_IN);
    cy.intercept("POST", "/api/auth/logout", { statusCode: 204 }).as("logout");
    visit("/login");
    cy.get("[data-test-login-signed-in]").should("contain.text", "Rover");

    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-menu-v3] [data-test-options-logout]").should("be.visible").click();
    cy.wait("@logout");
    cy.contains("You're logged out.").should("exist");
    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-logout]").should("not.exist");
  });

  it("shows Log out in the classic menu when logged in", () => {
    stubSession(SIGNED_IN);
    visit("/", "classic");
    cy.wait("@session");
    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-logout]").should("be.visible");
  });
});
