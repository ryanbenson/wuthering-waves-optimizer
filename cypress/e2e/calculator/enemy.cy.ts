import { carlottaEnemyFifty } from "./data/Carlotta/index";
import { testAttacks } from "./utils/attackUtils";

describe("Calculator Enemy", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("should verify that enemy level and info are available, and not elemental effects and can change basic enemy data", () => {
    cy.richSelect("[data-test-character-select]", "Carlotta");
    cy.get(".character__self-buffs").should("be.visible"); // wait for things to load
    cy.get(".character__selection.Carlotta").should("be.visible");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-info]").scrollIntoView().should("be.visible");
    cy.get("[data-test-enemy-level]").should("be.visible");
    cy.get("[data-test-enemy-resist]").should("be.visible");
    cy.get("[data-test-enemy-resist]").should("be.visible");
    cy.get("[data-test-enemy-elemental-effects-title]").should("exist");
    cy.get("[data-test-enemy-spectro-frazzle]").should("not.exist");
    cy.get("[data-test-enemy-havoc-bane]").should("exist");

    // alter the enemy level and resist
    cy.get("[data-test-enemy-level-input]")
      .invoke("val", 50)
      .trigger("input")
      .trigger("change");
    cy.get("[data-test-enemy-resist-input]")
      .invoke("val", 0.5)
      .trigger("input")
      .trigger("change");
    // ensure the labels are updated
    cy.get("[data-test-enemy-level-label]").should("contain.text", "50");
    cy.get("[data-test-enemy-resist-label]").should("contain.text", "50%");
    // validate the stats and damages after
    testAttacks(carlottaEnemyFifty, cy);
  });

  it("should verify that spectro frazzle appears on relevant characters", () => {
    cy.richSelect("[data-test-character-select]", "Phoebe");
    cy.get(".character__self-buffs").should("be.visible"); // wait for things to load
    cy.get(".character__selection.Phoebe").should("be.visible");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-info]").scrollIntoView().should("be.visible");
    cy.get("[data-test-enemy-level]").should("be.visible");
    cy.get("[data-test-enemy-resist]").should("be.visible");
    cy.get("[data-test-enemy-resist]").should("be.visible");
    cy.get("[data-test-enemy-elemental-effects-title]").should("exist");
    cy.get("[data-test-enemy-spectro-frazzle]").should("exist");

    // alter the stacks
    cy.get("[data-test-enemy-spectro-frazzle-input]")
      .invoke("val", 10)
      .trigger("input")
      .trigger("change");
    // ensure the labels are updated
    cy.get("[data-test-enemy-spectro-frazzle-label]").should(
      "contain.text",
      "10",
    );
    // ensure spectro frazzle damage appears on Phoebe
    cy.get(".calculator__damages .spectro-frazzle").should(
      "contain.text",
      "Spectro Frazzle",
    );
    cy.get(".calculator__damages .spectro-frazzle").should(
      "contain.text",
      "4,137",
    );
  });

  it("lowers damage when the Defense Level is raised, and takes a custom base DEF (#791)", () => {
    cy.richSelect("[data-test-character-select]", "Carlotta");
    cy.get(".character__self-buffs").should("be.visible");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-defense-level-select]").scrollIntoView().should("have.value", "2");
    cy.get("[data-test-enemy-defense-value]").should("have.text", "1,512");
    cy.get("[data-test-enemy-defense-level-select]").select("3");
    cy.get("[data-test-enemy-defense-value]").should("have.text", "3,024");
    cy.get("[data-test-enemy-defense-level-select]").select("custom");
    cy.get("[data-test-enemy-defense-level-custom-input]").should("have.value", "1600").clear().type("200{enter}").blur();
    cy.get("[data-test-enemy-defense-value]").should("have.text", "378");
  });
});
