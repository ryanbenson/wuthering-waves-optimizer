// Game text in other languages (#783, ADR 0068), behind the Languages lab.
// Character names first; the language's names file loads only when chosen.

function visit(path: string, settings: object) {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify(settings));
      win.localStorage.setItem("character", JSON.stringify({ characters: { Carlotta: { level: "90" } } }));
    },
  });
}

function openPicker() {
  cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
  cy.get("[data-test-workspace-avatar]").first().click();
  cy.get("[data-test-character-browser-view='list']").click();
}

describe("Game text language (Labs)", () => {
  beforeEach(() => cy.viewport(1280, 800));

  it("only offers a language once the lab is on, and the choice survives a reload", () => {
    visit("/settings", { config: {}, labs: {} });
    cy.get("[data-test-content-language-pref]").should("not.exist");

    cy.get('[data-test-settings-nav="labs"]').click();
    cy.get('[data-test-lab-toggle="contentLanguage"]').check({ force: true });
    cy.get('[data-test-settings-nav="preferences"]').click();
    // The browser asks for English here, so that's the first guess.
    cy.get("[data-test-content-language]").should("have.value", "en").select("ja");

    cy.reload();
    cy.get("[data-test-content-language]").should("have.value", "ja");
    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem("settings") ?? "{}").config.language).to.equal("ja");
    });
  });

  it("shows character names in the chosen language, and search finds either name", () => {
    visit("/", { config: { language: "ja" }, labs: { contentLanguage: { isEnabled: true } } });
    openPicker();
    cy.get("[data-test-character-browser-search]").type("カルロ", { force: true });
    cy.get("[data-test-character-browse-select]").should("have.length", 1).and("have.attr", "data-test-character-browse-select", "Carlotta");
    cy.contains("カルロッタ").should("exist");

    cy.get("[data-test-character-browser-search]").clear({ force: true }).type("carlo", { force: true });
    cy.get('[data-test-character-browse-select="Carlotta"]').should("exist");
    cy.get("[data-test-character-browser-close]").click({ force: true });
  });

  it("stays English with the lab off, whatever language is saved", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    openPicker();
    cy.get("[data-test-character-browser-search]").type("Carlotta", { force: true });
    cy.get('[data-test-character-browse-select="Carlotta"]').should("exist");
    cy.contains("カルロッタ").should("not.exist");
    cy.get("[data-test-character-browser-close]").click({ force: true });
  });
});
