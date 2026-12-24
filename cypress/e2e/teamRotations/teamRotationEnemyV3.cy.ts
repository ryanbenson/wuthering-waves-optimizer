// The Teams tab's enemy settings in the v3 UI: the same panel as the
// calculator's Enemy tab, plus per-attribute resistance on the element
// chips (#529, #530). teamRotations.cy.ts covers the classic panel.
function visitTeamsV3() {
  cy.visit("/teams", {
    onBeforeLoad(win) {
      win.localStorage.setItem(
        "settings",
        JSON.stringify({ config: { useClassicUi: false }, labs: {} }),
      );
    },
  });
}

describe("Team Rotations enemy settings (v3)", () => {
  beforeEach(() => {
    visitTeamsV3();
    cy.get("[data-test-team-rotations-new]").click();
    // Carlotta is Glacio, Chixia is Fusion
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");
  });

  it("sets level and type from the shared panel, shown in the collapsed summary", () => {
    cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Lv 90");
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get('[data-test-enemy-workspace-level-quickset="110"]').click();
    cy.get("[data-test-enemy-workspace-level-value]").should("contain.text", "110");
    cy.get("[data-test-enemy-workspace-type-option='Elite']").click();
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Lv 110").and("contain.text", "Elite");
  });

  it("gives each teammate's attribute its own resistance slider", () => {
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-enemy-workspace-per-attribute-toggle]").click();
    cy.get("[data-test-enemy-workspace-resist-fallback-input]").should("not.exist");
    cy.get('[data-test-enemy-workspace-resist-element="Glacio"]').should("contain.text", "10%");
    cy.get('[data-test-enemy-workspace-resist-element="Fusion"]').should("contain.text", "10%");
    cy.get('[data-test-enemy-workspace-resist-element="Havoc"]').should("not.exist");

    cy.get('[data-test-enemy-workspace-resist-element-input="Fusion"]').invoke("val", 50).trigger("input");
    cy.get('[data-test-enemy-workspace-resist-element="Fusion"]').should("contain.text", "50%");
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Glacio 10% / Fusion 50%");

    // Picking an enemy fills in its real per-attribute resistances, editable on both teammates' chips
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-enemy-workspace-browse-open]").click();
    cy.get('[data-test-enemy-browser-choose="scarAberrantNightmare"]').click({ force: true });
    cy.get('[data-test-enemy-workspace-resist-chip="Glacio"]').should("contain.text", "10%");
    cy.get('[data-test-enemy-workspace-resist-chip="Fusion"]').should("contain.text", "40%");
    cy.get('[data-test-enemy-workspace-resist-active-input="Fusion"]').should("exist");

    // Turning it off goes back to one shared slider, on the first teammate's attribute
    cy.get("[data-test-enemy-workspace-per-attribute-toggle]").click();
    cy.get('[data-test-enemy-workspace-resist-active-input="Glacio"]').should("exist");
    cy.get('[data-test-enemy-workspace-resist-active-input="Fusion"]').should("not.exist");
  });

  it("shows status effects any teammate's kit uses", () => {
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get('[data-test-enemy-workspace-status-row="strainStacks"]').should("be.visible");
    cy.get('[data-test-enemy-workspace-status-row="electroFlareStacks"]').should("not.exist");
    cy.get("[data-test-enemy-workspace-status-showmore]").click();
    cy.get('[data-test-enemy-workspace-status-input="electroFlareStacks"]').should("have.attr", "max", "16");
  });

  it("saves the Defense Level on the team and shows it in the summary (#791)", () => {
    cy.get("[data-test-team-rotation-enemy-summary]").should("not.contain.text", "Defense Level");
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get('[data-test-enemy-defense-level-option="3"]').click();
    cy.get("[data-test-enemy-defense-value]").should("have.text", "3,024");
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Defense Level 3");
  });
});
