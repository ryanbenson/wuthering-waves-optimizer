import { shownDamage } from "../utils/attackUtils";
import { configOptimizer, optimizerResults } from "../data/Augusta/data";

// A run copies the build's stats when it starts, so starting before the
// weapon had loaded gave wrong results that never corrected themselves.
describe("Optimizer: waits for the build to load", () => {
  it("can't start before the weapon has loaded, then gives the right total", () => {
    cy.visit("/");
    let release = () => {};
    const released = new Promise<void>((resolve) => { release = resolve; });
    cy.intercept("**/*ThunderflareDominion*", async (req) => {
      if (/\.(png|webp)/.test(req.url)) return;
      await released;
      req.continue();
    }).as("weapon");
    cy.importCharacterData(configOptimizer);
    cy.get("[data-test-nav-calculator]").click();
    cy.get(".character__selection.Augusta").should("exist");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get("[data-test-optimizer-optimize-btn]").should("be.disabled");
    cy.wait(500);
    cy.get("[data-test-optimizer-optimize-btn]").should("be.disabled").then(() => release());

    // Two clicks in a row: only the second run may report.
    cy.get("[data-test-optimizer-optimize-btn]").should("be.enabled").dblclick();
    cy.get('[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total]')
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalNormal));
  });
});
