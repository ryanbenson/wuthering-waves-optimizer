import { shownDamage } from "../utils/attackUtils";
import { configOptimizer, optimizerResults } from "../data/Phrolova/data";

describe("Calculator Data Verification: Phrolova", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("should import data then verify stats and damages", () => {
    cy.importCharacterData(configOptimizer);
    cy.get("[data-test-nav-calculator]").click();
    cy.get(".character__selection.Phrolova").should("exist");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get(".screen--optimizer").should("be.visible");
    cy.get("[data-test-optimizer-guide-btn]").should("be.visible");
    cy.get("[data-test-optimizer-optimize-btn]").click();
    cy.wait(100);
    cy.get("[data-test-optimizer-optimize-btn]").click();
    cy.get('[data-test-optimizer-results-index="0"]').should("exist");
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total]`,
    ).contains(shownDamage(optimizerResults.totalNormal));
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total-avg]`,
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalAverage));
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total-crit]`,
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalCrit));
    cy.equipOptimizerLoadout(
      '[data-test-optimizer-results-index="0"] [data-test-optimizer-results-equip-btn]',
    );
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total]`,
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalNormalAfterEquip));
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total-avg]`,
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalAverageAfterEquip));
    cy.get(
      `[data-test-optimizer-results-index="0"] [data-test-optimizer-rotation-damage-total-crit]`,
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalCritAfterEquip));
  });
});
