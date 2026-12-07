// Issue #756 (ADR 0063): saved teams on the v3 Team Buffs tab. Not behind a
// Lab; the v3 UI is the default. Settings are seeded like the other
// calculator specs so the page opens straight on the calculator.
function visit() {
  cy.visit("/", {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify({ config: {}, labs: {} }));
    },
  });
}

function confirmDialog(button: string) {
  cy.get(".confirm-dialog", { timeout: 10000 }).should("be.visible");
  cy.get(".confirm-dialog .modal-action").contains("button", button).click();
  cy.get(".confirm-dialog").should("not.be.visible");
}

describe("Saved teams", () => {
  it("saves, renames, syncs, switches and deletes teams", () => {
    visit();
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="team"]').click();

    cy.get("[data-test-my-teams-empty]").should("be.visible");
    cy.get("[data-test-current-team-label]").should("not.exist");

    // First team: name it on save.
    cy.selectTeamBuffsSlotCharacter(1, "Shorekeeper");
    cy.get("[data-test-current-team-unsaved]").should("be.visible");
    cy.get("[data-test-current-team-save]").click();
    cy.get("[data-test-current-team-name-input]").should("have.value", "Shorekeeper").clear().type("Healer");
    cy.get("[data-test-current-team-name-confirm]").click();
    cy.get("[data-test-current-team-label]").should("have.text", "Healer");
    cy.get("[data-test-current-team-saved]").should("be.visible");

    // Rename it.
    cy.get("[data-test-current-team-rename]").click();
    cy.get("[data-test-current-team-name-input]").clear().type("Main healer{enter}");
    cy.get("[data-test-current-team-label]").should("have.text", "Main healer");

    // Changes sync into the current team.
    cy.get('[data-test-team-buffs-buff-enabled="RejuvenatingGlow"]').check();

    // Swapping teammates (#760) moves Shorekeeper to slot 2 and back.
    cy.get("[data-test-team-buffs-swap-teammates]").click();
    cy.get('[data-test-team-buffs-slot-name="2"]').should("contain.text", "Shorekeeper");
    cy.get('[data-test-team-buffs-slot-name="1"]').should("contain.text", "None");
    cy.get("[data-test-team-buffs-swap-teammates]").click();
    cy.get('[data-test-team-buffs-slot-name="1"]').should("contain.text", "Shorekeeper");
    cy.get('[data-test-team-buffs-buff-enabled="RejuvenatingGlow"]').should("be.checked");

    // Second team, branched off with Save as new, then changed.
    cy.get("[data-test-current-team-save-as-new]").click();
    cy.get("[data-test-current-team-name-input]").clear().type("Second{enter}");
    cy.get('[data-test-team-buffs-buff-enabled="RejuvenatingGlow"]').uncheck();
    cy.get('[data-test-team-buffs-buff-enabled="MoonlitClouds"]').check();
    cy.get("[data-test-my-teams-row]").should("have.length", 2);

    // Switching back brings the first team's buffs back, with no question.
    cy.contains("[data-test-my-teams-row]", "Main healer").find("[data-test-my-teams-apply]").click();
    cy.get(".confirm-dialog").should("not.be.visible");
    cy.get("[data-test-current-team-label]").should("have.text", "Main healer");
    cy.get('[data-test-team-buffs-buff-enabled="RejuvenatingGlow"]').should("be.checked");
    cy.get('[data-test-team-buffs-buff-enabled="MoonlitClouds"]').should("not.be.checked");

    // The preview lists the team's buffs.
    cy.contains("[data-test-my-teams-row]", "Second").find("[data-test-my-teams-toggle]").click();
    cy.contains("[data-test-my-teams-row]", "Second").find("[data-test-my-teams-preview]").should("contain.text", "Moonlit Clouds");

    // Reset all starts an unsaved team; applying from it asks first.
    cy.get("[data-test-team-buffs-workspace-reset]").click();
    confirmDialog("Reset all");
    cy.get("[data-test-current-team-label]").should("not.exist");
    cy.selectTeamBuffsSlotCharacter(1, "Verina");
    cy.contains("[data-test-my-teams-row]", "Second").find("[data-test-my-teams-apply]").click();
    confirmDialog("Discard");
    cy.get("[data-test-current-team-label]").should("have.text", "Second");
    cy.get('[data-test-team-buffs-buff-enabled="MoonlitClouds"]').should("be.checked");

    // Everything survives a reload.
    cy.reload();
    cy.get('[data-test-calculator-nav="team"]').click();
    cy.get("[data-test-current-team-label]").should("have.text", "Second");
    cy.get("[data-test-my-teams-row]").should("have.length", 2);

    // Deleting the current team keeps its buffs on, unsaved.
    cy.contains("[data-test-my-teams-row]", "Second").find("[data-test-my-teams-delete]").click();
    confirmDialog("Delete team");
    cy.get("[data-test-my-teams-row]").should("have.length", 1);
    cy.get("[data-test-current-team-label]").should("have.text", "Unsaved team");
    cy.get('[data-test-team-buffs-buff-enabled="MoonlitClouds"]').should("be.checked");

    // New team (#758): asks to save the unsaved team first, then starts empty.
    cy.get("[data-test-current-team-new]").click();
    confirmDialog("Discard");
    cy.get("[data-test-current-team-label]").should("not.exist");
    cy.get("[data-test-current-team-unsaved]").should("not.exist");
    cy.get("[data-test-current-team-new]").should("be.disabled");
    cy.get("[data-test-my-teams-row]").should("have.length", 1);
  });
});
