import { shownDamage } from "../utils/attackUtils";
// Covers the redesigned Optimizer workspace (src/components/optimizerWorkspace/)
// behind the "UI Overhaul 3.0" liveResultBar labs flag. Reuses the same Augusta
// fixture/expected numbers as the legacy-path spec (../optimizer/augusta.cy.ts)
// so this proves parity, not just "renders something" — the flag-off path is
// left untouched and covered separately.
import { configOptimizer, optimizerResults } from "../data/Augusta/data";

describe("Optimizer Workspace (liveResultBar flag): Augusta golden path", () => {
  it("runs to completion, shows a leaderboard + spotlight, and equips a loadout", () => {
    // Import in the classic UI (cypress/support/e2e.ts seeds it) — the v3
    // SettingsWorkspace sidebar shell doesn't have the legacy tab strip
    // cy.importCharacterData drives (see liveResultDetailTabs.cy.ts) —
    // then switch to v3 via the real Preferences toggle (a raw localStorage
    // write + reload races the app's own persistedstate autosave and
    // doesn't reliably stick).
    cy.visit("/");
    cy.importCharacterData(configOptimizer);
    cy.get("[data-test-nav-calculator]").click();
    cy.get(".character__selection.Augusta").should("be.visible");

    cy.get("[data-test-options-menu]").click();
    cy.get("[data-test-options-settings]").click();
    cy.get("[data-test-use-classic-ui]").uncheck();

    cy.get("[data-test-nav-calculator]").click();
    // With the flag on, character selection renders via the Command Bar
    // (CalculatorCommandBar.vue), not the legacy .character__selection
    // grid asserted on above.
    cy.get('[data-test-workspace-avatar="Augusta"]').should("exist");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get(".screen--optimizer").should("be.visible");
    cy.get("[data-test-optimizer-workspace]").should("be.visible");
    cy.get("[data-test-optimizer-workspace-guide-btn]").should("be.visible");

    // The legacy spec clicks Run twice with a wait in between — that isn't
    // a quirk, it's giving the echo-set/main-echo buff child components
    // time to mount and emit their initial (persisted) buff state into the
    // Setup panel before the click reads it. Here the Setup panel unmounts
    // once results land, so a second click isn't possible; wait for that
    // same settling instead.
    cy.wait(300);
    cy.get("[data-test-optimizer-workspace-optimize-btn]").click();

    cy.get('[data-test-optimizer-workspace-leaderboard-row="0"]').should("exist");
    cy.get("[data-test-optimizer-workspace-spotlight]").should("be.visible");

    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalNormal));
    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total-avg]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalAverage));
    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total-crit]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalCrit));

    // Issue #744: Equip counts down with a Cancel button; cancelling leaves the build alone.
    cy.get("[data-test-optimizer-workspace-equip-btn]").click();
    cy.get("[data-test-loadout-equip-pending]").should("contain.text", "Equipping");
    cy.get("[data-test-loadout-equip-cancel]").click();
    cy.get("[data-test-loadout-equip-pending]").should("not.exist");
    cy.wait(3500);
    cy.get("[data-test-optimizer-workspace-equip-btn]")
      .should("not.be.disabled")
      .and("contain.text", "Equip loadout");

    cy.equipOptimizerLoadout("[data-test-optimizer-workspace-equip-btn]");

    // Issue #705: once equipped, the same loadout can't be re-equipped (it would only shuffle slots).
    cy.get("[data-test-optimizer-workspace-equip-btn]")
      .should("be.disabled")
      .and("have.attr", "data-test-loadout-equipped")
      .then(() => cy.get("[data-test-optimizer-workspace-equip-btn]").should("contain.text", "Already equipped"));
    // Equipping synced the optimizer's buffs too, so there's nothing left to sync.
    cy.get("[data-test-loadout-sync-buffs]").should("not.exist");

    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalNormalAfterEquip));
    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total-avg]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalAverageAfterEquip));
    cy.get(
      "[data-test-optimizer-workspace-spotlight] [data-test-optimizer-rotation-damage-total-crit]",
    )
      .invoke("text")
      .should("contain", shownDamage(optimizerResults.totalCritAfterEquip));
  });
});
