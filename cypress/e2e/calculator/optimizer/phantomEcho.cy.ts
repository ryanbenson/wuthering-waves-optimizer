// A Phantom echo is its regular version with a skin on (ADR 0071): the
// optimizer finds an owned Phantom from the regular echo, and the editor's
// toggle switches the skin.

const ECHO_ID = "phantom-test-echo";

describe("Phantom echoes", () => {
  it("finds an owned Phantom from the regular echo, then toggles its skin", () => {
    cy.viewport(1440, 900);
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: {} }));
        win.localStorage.setItem(
          "inventory",
          JSON.stringify({
            echoes: [
              { echoId: ECHO_ID, echo: "PhantomCrownless", echoSet: "HavocEclipse", rank: 5, type: 4, stat: "CritRate" },
            ],
            equipped: {},
            echoPresets: [],
            equippedPresets: {},
          }),
        );
      },
    });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get('[data-test-optimizer-workspace-echo-set="HavocEclipse"]').click();
    cy.get("[data-test-optimizer-workspace-add-echo]").click();
    cy.get('[data-test-optimizer-workspace-pick-echo="PhantomCrownless"]').should("not.exist");
    cy.get('[data-test-optimizer-workspace-pick-echo="Crownless"]').click({ force: true });
    cy.get("[data-test-optimizer-workspace-optimize-btn]").click();
    cy.get('[data-test-optimizer-workspace-leaderboard-row="0"]').should("exist");
    cy.equipOptimizerLoadout("[data-test-optimizer-workspace-equip-btn]");

    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get('[data-test-echo-item="0"]').should("contain.text", "Phantom: Crownless").click();
    cy.get('[data-test-echo-item="0"] [data-test-echo-phantom-toggle]').should("be.checked");
    cy.screenshot("phantom-toggle-v3", { capture: "viewport" });
    cy.get('[data-test-echo-item="0"] [data-test-echo-phantom-toggle]').uncheck();
    cy.get('[data-test-echo-item="0"]').should("contain.text", "Crownless").and("not.contain.text", "Phantom: Crownless");
    cy.window().should((win) => {
      const { echoes } = JSON.parse(win.localStorage.getItem("inventory")!);
      expect(echoes).to.have.length(1);
      expect(echoes[0]).to.include({ echoId: ECHO_ID, echo: "Crownless", stat: "CritRate" });
      const { characters } = JSON.parse(win.localStorage.getItem("character")!);
      expect(characters.Carlotta.mainEcho.echo).to.equal("Crownless");
    });
  });

  it("toggles the skin in the classic inventory editor", () => {
    cy.viewport(1440, 900);
    cy.visit("/inventory", {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          "settings",
          JSON.stringify({ config: { useClassicUi: true } }),
        );
        win.localStorage.setItem(
          "inventory",
          JSON.stringify({
            echoes: [
              { echoId: ECHO_ID, echo: "Crownless", echoSet: "HavocEclipse", rank: 5, type: 4, stat: "CritRate" },
            ],
            equipped: {},
            echoPresets: [],
            equippedPresets: {},
          }),
        );
      },
    });
    cy.contains(".echo__item-wrap button", "Edit").click();
    cy.get("#echoModal").should("be.visible");
    cy.get("[data-test-echo-phantom-toggle]:visible").should("not.be.checked").check();
    cy.screenshot("phantom-toggle-classic", { capture: "viewport" });
    cy.window().should((win) => {
      expect(JSON.parse(win.localStorage.getItem("inventory")!).echoes[0].echo).to.equal("PhantomCrownless");
    });
  });
});
