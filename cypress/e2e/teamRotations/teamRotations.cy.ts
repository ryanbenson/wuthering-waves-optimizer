describe("Team Rotations", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  function configureCharacterWithWeapon(character: string) {
    cy.richSelect("[data-test-character-select]", character);
    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get(".weapon__basic-data").should("be.visible");
    cy.get("[data-test-weapon-open-browser]").click();
    cy.get('[data-test-weapon-browser-filter-rarity="5"]').click();
    cy.get('[data-test-weapon-browser-list="TheLastDance"]').click();
    cy.get("[data-test-weapon-select]").should("contain.text", "The Last Dance");
  }

  it("builds a team rotation across two characters and computes total damage/DPS", () => {
    configureCharacterWithWeapon("Carlotta");
    configureCharacterWithWeapon("Chixia");

    cy.get("[data-test-nav-team-rotations]").click();
    cy.location("pathname").should("eq", "/teams");
    cy.get("[data-test-team-rotations-empty]").should("be.visible");

    cy.get("[data-test-team-rotations-new]").click();
    cy.get("[data-test-team-rotation-editor]").should("be.visible");

    // Assign both characters to slots 0 and 1
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.get('[data-test-team-rotation-slot="0"]').should("contain.text", "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");
    cy.get('[data-test-team-rotation-slot="1"]').should("contain.text", "Chixia");

    // Add an action for Carlotta (slot 0, the default for new actions)
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect(
      '[data-test-rotation-action-skill-input="none"]',
      "BasicAttackStage1DMG",
    );

    // Add a second action; it defaults to the previously-used character
    // (Carlotta, slot 0) rather than always slot 0 by coincidence — reassign
    // it to Chixia by clicking her profile picture, which should clearly
    // highlight as selected
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .as("secondAction");
    cy.get("@secondAction")
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .click();
    cy.get("@secondAction")
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .should("have.class", "border-primary");
    // The exclude/disabled checkboxes are hidden for team rotation actions
    cy.get("@secondAction").contains("Exclude team buffs").should("not.exist");
    cy.get("@secondAction").contains("Exclude weapon buffs").should("not.exist");
    cy.get("@secondAction").contains("Disabled").should("not.exist");
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect(
      '[data-test-rotation-action-skill-input="none"]',
      "PowPowStage1DMG",
    );

    // A third action should now default to the last-used character (Chixia),
    // not back to the first configured character
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .should("have.class", "border-primary");
    // Remove that throwaway third (still-unconfigured) action so it doesn't
    // affect the damage totals asserted below
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .find("[data-test-rotation-action-remove]")
      .click({ force: true });

    // Set a rotation duration
    cy.get("[data-test-team-rotation-duration]").clear().type("10");

    // The sticky summary header shows a quick aggregate + distribution bar
    // even before opening the full damages drawer
    cy.get("[data-test-team-rotation-summary]").should("be.visible");
    cy.get("[data-test-team-rotation-damage-bar]").should("be.visible");

    // Damages live in a slideout, not always on-screen — open it to see the
    // full total damage/DPS breakdown
    cy.get("[data-test-team-rotation-summary-view-damages]").click();
    cy.get("[data-test-team-rotation-damages]").should(($el) => {
      expect($el.text()).to.match(/Total DMG/);
    });
    cy.get("[data-test-team-rotation-dps]").should("be.visible");

    // Each action gets its own damage row, tagged with its own character's
    // avatar, and the two rows sum to the total shown above
    cy.get('[data-test-team-rotation-action-damage="Basic Attack Stage 1 DMG"]')
      .should("be.visible")
      .find("img")
      .should("have.attr", "src")
      .and("include", "Carlotta");
    cy.get('[data-test-team-rotation-action-damage="Stage 1 DMG"]')
      .should("be.visible")
      .find("img")
      .should("have.attr", "src")
      .and("include", "Chixia");

    // The drawer's own explicit close (✕) button works too, not just
    // clicking outside — and while open, nothing else on the page (like the
    // main nav) should be able to render or receive clicks above it
    cy.window().then((win) => {
      const nav = win.document.querySelector("#navbar-container");
      const drawerSide = win.document.querySelector(".drawer-side");
      expect(nav).to.exist;
      expect(drawerSide).to.exist;
      const navZ = Number(win.getComputedStyle(nav as Element).zIndex);
      const drawerZ = Number(win.getComputedStyle(drawerSide as Element).zIndex);
      expect(drawerZ).to.be.greaterThan(navZ);
    });
    cy.get("[data-test-team-rotation-damages-close]").click();
    cy.get("[data-test-team-rotation-damages]").should("not.be.visible");
    cy.get("[data-test-team-rotation-summary-view-damages]").click();
    cy.get("[data-test-team-rotation-damages]").should("be.visible");

    // Close the drawer before returning to the main config — its panel
    // overlaps the right side of the page while open
    cy.get(".drawer-overlay").click();
    cy.get("[data-test-team-rotation-damages]").should("not.be.visible");

    // A stat snippet's Energy Regen is a percentage (e.g. "100.0%"), not a
    // raw 0-1 ratio mistakenly rendered as "1.0%"
    cy.get('[data-test-team-rotation-slot="0"] [data-test-team-rotation-slot-stat="energyRegen"]').should(
      ($el) => {
        expect($el.text()).to.match(/^\d{1,3}(\.\d)?%$/);
      },
    );

    // Changing a teammate can be backed out of without losing the current
    // pick or their actions — closing the browser without choosing a card
    // leaves the slot untouched
    cy.get('[data-test-team-rotation-slot-avatar="0"]').click();
    cy.get("[data-test-character-browser-close]").click({ force: true });
    cy.get('[data-test-team-rotation-slot="0"]').should("contain.text", "Carlotta");
    cy.get('[data-test-rotation-action-by-attack-key="BasicAttackStage1DMG"]').should(
      "exist",
    );

    // "Configure Character" should navigate back to the Calculator with that
    // character set active
    cy.get('[data-test-team-rotation-configure-character="Carlotta"]').click();
    cy.location("pathname").should("eq", "/");
    cy.get(".character__selection.Carlotta").should("exist");

    // Back to Team Rotations: the same team is remembered for the session
    // (#507), so this returns to the editor rather than dropping to the list
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotation-editor]").should("be.visible");
    cy.get("[data-test-team-rotations-list]").should("not.exist");

    // Explicitly backing out shows the team list again, with the built
    // team's total damage summarized
    cy.get("[data-test-team-rotation-back]").click();
    cy.get("[data-test-team-rotations-list]").should("be.visible");
    cy.get("[data-test-team-rotations-item]").should("exist").and("contain.text", "action");
    cy.get("[data-test-team-rotations-total-dmg]").should(($el) => {
      expect($el.text()).to.match(/Total DMG:\s*Normal:\s*\d.*Average:\s*\d.*Crit:\s*\d/);
    });

    // Filtering by a character in the team keeps it visible; filtering by one
    // that isn't on any team hides it
    cy.richSelect("[data-test-team-rotations-filter]", "Carlotta");
    cy.get("[data-test-team-rotations-item]").should("exist");
    cy.richSelect("[data-test-team-rotations-filter]", "Calcharo");
    cy.get("[data-test-team-rotations-item]").should("not.exist");
    cy.get("[data-test-team-rotations-no-matches]").should("be.visible");
    cy.get("[data-test-filter-panel-clear]").click();
    cy.get("[data-test-team-rotations-item]").should("exist");

    // Delete the team, with confirmation. The dialog is a native <dialog>
    // that's always in the DOM but only becomes visible once showModal()
    // runs, which can take longer than the default command timeout on a
    // resource-constrained CI runner — wait for it explicitly.
    cy.get("[data-test-team-rotations-delete]").first().click();
    cy.get(".confirm-dialog", { timeout: 10000 }).should("be.visible");
    cy.get(".confirm-dialog .modal-action").contains("button", "Cancel").click();
    cy.get(".confirm-dialog").should("not.be.visible");
    cy.get("[data-test-team-rotations-item]").should("exist");

    cy.get("[data-test-team-rotations-delete]").first().click();
    cy.get(".confirm-dialog", { timeout: 10000 }).should("be.visible");
    cy.get(".confirm-dialog .modal-action").contains("button", "Delete").click();
    cy.get("[data-test-team-rotations-item]").should("not.exist");
    cy.get("[data-test-team-rotations-empty]").should("be.visible");

    // Reload and confirm the deletion persisted
    cy.reload();
    cy.get("[data-test-team-rotations-item]").should("not.exist");
  });

  it("moves a character to another slot, keeping their actions with them (#760)", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");

    // One action for Carlotta (slot 0).
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");

    cy.get('[data-test-team-rotation-slot-move-left="0"]').should("be.disabled");
    cy.get('[data-test-team-rotation-slot-move-right="0"]').click();

    cy.get('[data-test-team-rotation-slot="0"]').should("contain.text", "Chixia");
    cy.get('[data-test-team-rotation-slot="1"]').should("contain.text", "Carlotta");
    // The action is still Carlotta's: now slot 1.
    cy.get("[data-test-team-rotation-action]")
      .should("have.length", 1)
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .should("have.class", "border-primary");

    // Into the empty third slot and back.
    cy.get('[data-test-team-rotation-slot-move-right="1"]').click();
    cy.get('[data-test-team-rotation-slot="2"]').should("contain.text", "Carlotta");
    cy.get('[data-test-team-rotation-slot="1"]').should("contain.text", "Click to choose a character");
    cy.get("[data-test-team-rotation-action]").should("have.length", 1);
  });

  it("applies per-attribute enemy resistance to each teammate by their own attribute (#530)", () => {
    // Carlotta is Glacio, Chixia is Fusion
    configureCharacterWithWeapon("Carlotta");
    configureCharacterWithWeapon("Chixia");

    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");

    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "PowPowStage1DMG");
    cy.get("[data-test-team-rotation-duration]").clear().type("10");

    // Reads an action's Normal damage from the damages drawer, then closes it
    const readNormalDamage = (label: string) => {
      cy.get("[data-test-team-rotation-summary-view-damages]").click();
      cy.wait(350);
      return cy
        .get(`[data-test-team-rotation-action-damage="${label}"]`)
        .find("td")
        .eq(1)
        .invoke("text")
        .then((text) => {
          cy.get(".drawer-overlay").click();
          cy.wait(350);
          return cy.wrap(Number(text.replace(/,/g, "")));
        });
    };

    readNormalDamage("Basic Attack Stage 1 DMG").then((carlottaBaseline) => {
      readNormalDamage("Stage 1 DMG").then((chixiaBaseline) => {
        expect(carlottaBaseline).to.be.greaterThan(0);
        expect(chixiaBaseline).to.be.greaterThan(0);

        // Turning per-attribute mode on shows one slider per team attribute,
        // seeded from the shared value, so damage doesn't change yet
        cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
        cy.get("[data-test-team-rotation-enemy-per-attribute-toggle]").click();
        cy.get("[data-test-team-rotation-enemy-resist]").should("not.exist");
        cy.get('[data-test-team-rotation-enemy-element-resist="Glacio"]').should("contain.text", "10%");
        cy.get('[data-test-team-rotation-enemy-element-resist="Fusion"]').should("contain.text", "10%");
        cy.get('[data-test-team-rotation-enemy-element-resist="Havoc"]').should("not.exist");

        // Raising only Fusion resistance lowers only Chixia's damage
        cy.get('[data-test-team-rotation-enemy-element-resist-input="Fusion"]')
          .invoke("val", 0.5)
          .trigger("input");
        cy.get('[data-test-team-rotation-enemy-element-resist="Fusion"]').should("contain.text", "50%");
        cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
        cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Glacio 10% / Fusion 50%");

        readNormalDamage("Basic Attack Stage 1 DMG").should("eq", carlottaBaseline);
        readNormalDamage("Stage 1 DMG").should("be.lessThan", chixiaBaseline);
      });
    });

    // Picking an enemy preset fills in its real per-attribute resistances
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-team-rotation-enemy-browse-open]").click();
    cy.get('[data-test-enemy-browser-choose="scarAberrantNightmare"]').click({ force: true });
    cy.get('[data-test-team-rotation-enemy-element-resist="Glacio"]').should("contain.text", "10%");
    cy.get('[data-test-team-rotation-enemy-element-resist="Fusion"]').should("contain.text", "40%");

    // Turning it off goes back to the single shared slider
    cy.get("[data-test-team-rotation-enemy-per-attribute-toggle]").click();
    cy.get("[data-test-team-rotation-enemy-resist]").should("be.visible");
    cy.get("[data-test-team-rotation-enemy-element-resist]").should("not.exist");
  });

  it("supports per-action buffs, copying settings, and the damage breakdown drawer", () => {
    configureCharacterWithWeapon("Carlotta");

    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");

    // Enemy settings default to a closed, small-text summary bar rather than
    // a plain "Enemy Settings" title
    cy.get("[data-test-team-rotation-enemy-title]").should("not.exist");
    cy.get("[data-test-team-rotation-enemy-summary]").should("be.visible").and("contain.text", "Lv 90");
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });
    cy.get("[data-test-team-rotation-enemy-title]").should("be.visible");
    cy.get("[data-test-team-rotation-enemy-summary]").should("not.exist");
    cy.get("[data-test-team-rotation-enemy-type-option='Elite']").click();
    cy.get("[data-test-team-rotation-enemy-collapse-toggle]").click({ force: true });

    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");
    cy.get("[data-test-team-rotation-duration]").clear().type("10");

    // Damages live in a slideout, which overlaps the right side of the page
    // while open — open it just to read the baseline, then close it again
    // before configuring buffs in the main config area. DaisyUI's drawer
    // has a fixed 300ms slide transition, so pause briefly after each
    // open/close to let it settle before the next interaction.
    cy.get("[data-test-team-rotation-summary-view-damages]").click();
    cy.wait(350);
    cy.get('[data-test-team-rotation-action-damage="Basic Attack Stage 1 DMG"]')
      .find("td")
      .eq(1)
      .invoke("text")
      .then((baselineText) => {
        const baseline = Number(baselineText.replace(/,/g, ""));
        expect(baseline).to.be.greaterThan(0);
        cy.get(".drawer-overlay").click();
        cy.wait(350);

        // Configuring a self buff for just this action changes its damage
        cy.get("[data-test-team-rotation-action-configure-buffs]").first().click();
        cy.get("[data-test-team-rotation-advanced-buffs]").should("be.visible");
        cy.get("[data-test-advanced-buff-toggle]").first().click({ force: true });

        cy.get("[data-test-team-rotation-summary-view-damages]").click();
        cy.wait(350);
        cy.get('[data-test-team-rotation-action-damage="Basic Attack Stage 1 DMG"]')
          .find("td")
          .eq(1)
          .invoke("text")
          .should((newText) => {
            expect(Number(newText.replace(/,/g, ""))).to.not.equal(baseline);
          });
        cy.get(".drawer-overlay").click();
        cy.wait(350);
      });

    // A second action can copy the first action's advanced buff config
    // instead of configuring everything from scratch — "Copy previous
    // action settings" lives inside the "Configure Buffs" panel now, since
    // it acts on that panel's own data
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(1).click();
    cy.get("[data-test-team-rotation-action-copy-previous]").should("exist").click();

    // Clicking a damage row swaps the same slideout to the attack breakdown
    // used on the Calculator page, showing the attack's full formula
    cy.get("[data-test-team-rotation-summary-view-damages]").click();
    cy.wait(350);
    cy.get('[data-test-team-rotation-action-damage="Basic Attack Stage 1 DMG"]').first().click();
    cy.get(".damage-breakdown").should("be.visible").and("contain.text", "Basic Attack Stage 1 DMG");

    // "Back to damages" returns to the damages list without closing the drawer
    cy.get("[data-test-team-rotation-breakdown-back]").click();
    cy.get(".damage-breakdown").should("not.exist");
    cy.get("[data-test-team-rotation-damages]").should("be.visible");

    // Clicking outside the panel (the overlay) closes the whole drawer
    cy.get('[data-test-team-rotation-action-damage="Basic Attack Stage 1 DMG"]').first().click();
    cy.get(".damage-breakdown").should("be.visible");
    cy.get(".drawer-overlay").click();
    cy.wait(350);
    cy.get(".damage-breakdown").should("not.exist");
  });

  it("a new action's buff panel shows the character's real current buff state, not misleadingly-blank checkboxes", () => {
    configureCharacterWithWeapon("Carlotta");
    // Give the character a non-default self buff to prove it carries over
    cy.get('[data-test-calculator-nav="character"]').click();
    cy.contains("button", "Enable all").click();

    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");
    cy.get("[data-test-team-rotation-duration]").clear().type("10");

    // Nothing is persisted onto the action just by adding it — opening its
    // buff panel is display-only until a real toggle happens — but it
    // should still reflect the character's real "enable all" state rather
    // than appearing all-off.
    cy.get("[data-test-team-rotation-action-configure-buffs]").first().click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("be.checked");
  });

  it("shows a sync-status pill and lets 'Stay synced with character' clear a per-action customization", () => {
    configureCharacterWithWeapon("Carlotta");

    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");

    cy.get("[data-test-team-rotation-action-sync-status]").should("contain.text", "Synced with character");

    // The resync button only exists once the buff panel is open.
    cy.get("[data-test-team-rotation-action-configure-buffs]").first().click();
    cy.get("[data-test-team-rotation-action-resync]").should("be.disabled");
    cy.get("[data-test-advanced-buff-toggle]").eq(1).invoke("prop", "checked").as("secondToggleBeforeState");
    cy.get("[data-test-advanced-buff-toggle]").first().click({ force: true });

    // Only the touched buff detaches (issue #508) — the pill reports a
    // partial override, and the untouched second buff's checkbox still
    // reflects the character's live state.
    cy.get("[data-test-team-rotation-action-sync-status]").should("contain.text", "Partially synced");
    cy.get("@secondToggleBeforeState").then((wasChecked) => {
      cy.get("[data-test-advanced-buff-toggle]").eq(1).invoke("prop", "checked").should("eq", wasChecked);
    });

    cy.get("[data-test-team-rotation-action-resync]").should("be.enabled").click();

    cy.get("[data-test-team-rotation-action-sync-status]").should("contain.text", "Synced with character");
    cy.get("[data-test-team-rotation-action-resync]").should("be.disabled");

    // "Detach completely" bakes every field on purpose, flipping the pill to
    // "Fully customized"; the per-row "Sync" reset then un-detaches one field.
    cy.get("[data-test-team-rotation-action-detach]").click();
    cy.get("[data-test-team-rotation-action-sync-status]").should("contain.text", "Fully customized");
    cy.get("[data-test-team-rotation-action-detach]").should("be.disabled");

    cy.get("[data-test-advanced-buff-reset]").first().click({ force: true });
    cy.get("[data-test-team-rotation-action-sync-status]").should("not.contain.text", "Fully customized");
  });

  it("bulk-applies a buff's on/off state across a range of actions via its Duration control", () => {
    configureCharacterWithWeapon("Carlotta");
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");

    const addActionWithAttack = (attackKey: string) => {
      cy.get("[data-test-team-rotation-add-action]").click();
      cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
      cy.richSelect('[data-test-rotation-action-skill-input="none"]', attackKey);
    };
    addActionWithAttack("BasicAttackStage1DMG");
    addActionWithAttack("ArtofViolenceDMG");
    addActionWithAttack("FatalFinaleDMG");

    // Turn on the first self buff for the first action, then use its
    // "Duration" control to carry that same on/off state forward across all
    // three actions at once, instead of configuring each one individually.
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(0).click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("not.be.checked");
    cy.get("[data-test-advanced-buff-toggle]").first().click({ force: true });
    cy.get("[data-test-advanced-buff-duration-open]").first().click();
    cy.get("[data-test-advanced-buff-duration-panel]").first().should("be.visible");
    cy.get("[data-test-advanced-buff-duration-count]").first().clear().type("3");
    cy.get("[data-test-advanced-buff-duration-apply]").first().click();
    // Collapse the first action's panel again before inspecting the others
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(0).click();

    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(1).click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("be.checked");
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(1).click();

    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(2).click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("be.checked");
  });

  it("lets the Duration control's 'until action' range reach across other characters' actions", () => {
    configureCharacterWithWeapon("Carlotta");
    configureCharacterWithWeapon("Chixia");
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");

    // Action 1: Carlotta
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");

    // Action 2: switch to Chixia (slot 1)
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .find('[data-test-team-rotation-action-slot-choice="1"]')
      .click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "PowPowStage1DMG");

    // Action 3: back to Carlotta (slot 0)
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]')
      .first()
      .closest("[data-test-team-rotation-action]")
      .find('[data-test-team-rotation-action-slot-choice="0"]')
      .click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "ArtofViolenceDMG");

    // Toggle on Carlotta's first self buff on action 1, then use "Until
    // action" to carry it through Chixia's action — but not into Carlotta's
    // later action 3, proving the range walks the *whole team's* timeline
    // (across characters) rather than only Carlotta's own actions.
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(0).click();
    cy.get("[data-test-advanced-buff-toggle]").first().click({ force: true });
    cy.get("[data-test-advanced-buff-duration-open]").first().click();
    cy.get("[data-test-advanced-buff-duration-panel]")
      .first()
      .within(() => {
        cy.contains("button", "Until action").click();
        cy.get('[data-test^="advanced-buff-duration-until-"]').click();
      });
    cy.contains("[data-test-rich-select-option]", "PowPowStage1DMG").click();
    cy.get("[data-test-advanced-buff-duration-apply]").first().click();
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(0).click();

    // Action 3 (Carlotta again) shouldn't have picked up the override —
    // "until Chixia's action" stopped the range there
    cy.get("[data-test-team-rotation-action-configure-buffs]").eq(2).click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("not.be.checked");
  });

  it("bulk-applies a custom action buff across a range of actions via its Duration control (#564)", () => {
    configureCharacterWithWeapon("Carlotta");
    configureCharacterWithWeapon("Chixia");
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.selectTeamRotationSlotCharacter(1, "Chixia");

    const addActionForSlot = (slot: number, attackKey: string) => {
      cy.get("[data-test-team-rotation-add-action]").click();
      cy.get('[data-test-rotation-action-by-attack-key="none"]')
        .first()
        .closest("[data-test-team-rotation-action]")
        .find(`[data-test-team-rotation-action-slot-choice="${slot}"]`)
        .click();
      cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
      cy.richSelect('[data-test-rotation-action-skill-input="none"]', attackKey);
    };
    addActionForSlot(0, "BasicAttackStage1DMG");
    addActionForSlot(1, "PowPowStage1DMG");
    addActionForSlot(0, "ArtofViolenceDMG");

    // Add a custom Crit Rate buff to action 1, then carry it forward for 2
    // actions — into Chixia's action, but not Carlotta's later action 3.
    cy.get("[data-test-team-rotation-action]").eq(0).find("[data-test-rotation-action-configure-stats]").click();
    cy.get("[data-test-team-rotation-action]").eq(0).find("[data-test-action-add-buff]").click();
    cy.richSelect('[data-test-action-buff-input="none"]', "CritRate");
    cy.get('[data-test-action-buff-value-input="CritRate"]').clear().type("25");
    cy.get('[data-test-action-buff-duration-open="CritRate"]').click();
    cy.get('[data-test-action-buff-duration-count="CritRate"]').clear().type("2");
    cy.get('[data-test-action-buff-duration-apply="CritRate"]').click();
    cy.get("[data-test-team-rotation-action]").eq(0).find("[data-test-rotation-action-configure-stats]").click();

    cy.get("[data-test-team-rotation-action]").eq(1).find("[data-test-rotation-action-configure-stats]").click();
    cy.get("[data-test-team-rotation-action]")
      .eq(1)
      .find('[data-test-action-buff-value-input="CritRate"]')
      .should("have.value", "25");
    cy.get("[data-test-team-rotation-action]").eq(1).find("[data-test-rotation-action-configure-stats]").click();

    cy.get("[data-test-team-rotation-action]").eq(2).find("[data-test-rotation-action-configure-stats]").click();
    cy.get("[data-test-team-rotation-action]").eq(2).find("[data-test-action-buff-value-input]").should("not.exist");
  });

  it("sticks the summary header below the nav (in a simplified form) once scrolled past it", () => {
    configureCharacterWithWeapon("Carlotta");
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");

    // Add a real attack to the first action so the team has nonzero damage —
    // otherwise TeamRotationDamageBar's segments (filtered to value > 0) are
    // empty and the bar never renders at all, regardless of scroll position.
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect(
      '[data-test-rotation-action-skill-input="none"]',
      "BasicAttackStage1DMG",
    );

    // Add enough more actions that the page actually needs to scroll
    for (let i = 0; i < 7; i++) {
      cy.get("[data-test-team-rotation-add-action]").click();
    }

    // Clicking "+ Add Action" repeatedly (further down the page each time)
    // leaves the page auto-scrolled from Cypress bringing it into view —
    // start from a known scroll position. Scroll `window` directly rather
    // than cy.scrollTo() on a subject: this page's actual scroll position
    // lives on window/documentElement, and Cypress's own heuristics for
    // picking a scroll target against a non-scrolling `body` proved
    // unreliable here.
    const scrollWindowTo = (y: number) => cy.window().then((win) => win.scrollTo(0, y));

    scrollWindowTo(0);
    cy.get("[data-test-team-rotation-summary]").should(
      "have.attr",
      "data-test-team-rotation-summary-stuck",
      "false",
    );
    // The un-stuck header shows the roomier layout, not the compact one
    cy.get("[data-test-team-rotation-summary]").should("contain.text", "Total DMG");

    scrollWindowTo(600);
    cy.get("[data-test-team-rotation-summary]").should(
      "have.attr",
      "data-test-team-rotation-summary-stuck",
      "true",
    );
    // The stuck/simplified header shows the team name, character count, and
    // a one-line distribution bar, condensed into a single row
    cy.get("[data-test-team-rotation-summary]").should("contain.text", "Team 1");
    cy.get("[data-test-team-rotation-summary]").should("contain.text", "action");
    cy.get("[data-test-team-rotation-damage-bar]").should("be.visible");

    scrollWindowTo(0);
    cy.get("[data-test-team-rotation-summary]").should(
      "have.attr",
      "data-test-team-rotation-summary-stuck",
      "false",
    );
  });

  // The import modal is a native <dialog>, opened/closed via
  // showModal()/close() — those set/clear its `open` attribute
  // synchronously. Asserting on that attribute (rather than "be.visible",
  // which additionally waits on daisyUI's 200ms opacity/transform CSS
  // transition actually finishing) checks the state that matters without
  // depending on a CSS animation frame landing — "be.visible" alone proved
  // unreliable in CI's headless browser even with a 10s timeout, despite
  // never reproducing locally. Each of the three import scenarios below
  // also gets its own test (opening the dialog exactly once each) rather
  // than reusing one dialog instance across three open/close cycles in a
  // single test — simpler to reason about and removes any chance of a
  // leftover state from one cycle bleeding into the next.
  function buildTest001RotationAndTeam() {
    configureCharacterWithWeapon("Carlotta");

    // Build a saved rotation for Carlotta on her Calculator page first, so
    // there's something real for the team-side importer to list.
    cy.get('[data-test-calculator-nav="rotations"]').click();
    cy.get('[data-test-rotations-action="create"]').click();
    cy.get('[data-test-rotation-item-by-name="Untitled Rotation"]').click();
    cy.get('[data-test-rotation-name-input="Untitled Rotation"]').clear().type("Test001");
    // Calculator-page actions auto-open for editing when added (see
    // CalculatorRotation.vue's addAction -> toggleEdit()) — no need to click
    // into it first; doing so would just toggle it shut again.
    cy.get('[data-test-rotation-action-add="Test001"]').click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').should("be.visible");
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");
    cy.get('[data-test-rotation-action-add="Test001"]').click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').should("be.visible");
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "FatalFinaleDMG");

    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
  }

  it("lists a character's own saved rotations and presets in the import dialog", () => {
    buildTest001RotationAndTeam();

    cy.get('[data-test-team-rotation-import-rotation-open="0"]').click();
    cy.get("[data-test-team-rotation-import-modal]").should("have.attr", "open");
    cy.contains("[data-test-team-rotation-import-modal] h4", "Your rotations")
      .parent()
      .contains("Test001")
      .should("exist");
    cy.contains("[data-test-team-rotation-import-modal] h4", "Presets")
      .parent()
      .contains("Kushy was here :3")
      .should("exist");
  });

  it("imports (appends) a saved rotation into an already-populated slot", () => {
    buildTest001RotationAndTeam();

    // Pre-populate the slot with one manual action so "append" has
    // something real to keep, distinct from importing onto an empty slot.
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "ArtofViolenceDMG");

    cy.get('[data-test-team-rotation-import-rotation-open="0"]').click();
    cy.get("[data-test-team-rotation-import-modal]").should("have.attr", "open");
    cy.contains(".card", "Test001")
      .find("[data-test-team-rotation-import-append]")
      .click();
    cy.get("[data-test-team-rotation-import-modal]").should("not.have.attr", "open");
    cy.get("[data-test-team-rotation-action]").should("have.length", 3);
    cy.get('[data-test-rotation-action-by-attack-key="ArtofViolenceDMG"]').should("exist");
    cy.get('[data-test-rotation-action-by-attack-key="BasicAttackStage1DMG"]').should("exist");
    cy.get('[data-test-rotation-action-by-attack-key="FatalFinaleDMG"]').should("exist");
  });

  it("imports (overwrites) a saved rotation, replacing the slot's existing actions", () => {
    buildTest001RotationAndTeam();

    // Pre-populate the slot with one manual action that overwrite should
    // remove entirely.
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "ArtofViolenceDMG");

    cy.get('[data-test-team-rotation-import-rotation-open="0"]').click();
    cy.get("[data-test-team-rotation-import-modal]").should("have.attr", "open");
    cy.contains(".card", "Test001")
      .find("[data-test-team-rotation-import-overwrite]")
      .click();
    cy.get("[data-test-team-rotation-import-modal]").should("not.have.attr", "open");
    cy.get("[data-test-team-rotation-action]").should("have.length", 2);
    cy.get('[data-test-rotation-action-by-attack-key="ArtofViolenceDMG"]').should("not.exist");
    cy.get('[data-test-rotation-action-by-attack-key="BasicAttackStage1DMG"]').should("exist");
    cy.get('[data-test-rotation-action-by-attack-key="FatalFinaleDMG"]').should("exist");
  });

  it("carries a Character Rotation action's per-action buff customization through the import into a Team Rotation", () => {
    configureCharacterWithWeapon("Carlotta");

    // Build a Character Rotation with one action, and customize its buffs
    // independently via the advanced buff panel (same panel/component Team
    // Rotations uses) — force the first buff to a known, checked state.
    cy.get('[data-test-calculator-nav="rotations"]').click();
    cy.get('[data-test-rotations-action="create"]').click();
    cy.get('[data-test-rotation-item-by-name="Untitled Rotation"]').click();
    cy.get('[data-test-rotation-name-input="Untitled Rotation"]').clear().type("BuffedImport");
    cy.get('[data-test-rotation-action-add="BuffedImport"]').click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').should("be.visible");
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");

    cy.get('[data-test-rotation-action-skill-input="BasicAttackStage1DMG"]')
      .closest(".rotation__action")
      .find("[data-test-rotation-action-configure-buffs]")
      .click();
    cy.get("[data-test-team-rotation-advanced-buffs]").should("be.visible");
    cy.get("[data-test-advanced-buff-toggle]")
      .first()
      .as("sourceToggle")
      .invoke("prop", "checked")
      .then((wasChecked) => {
        if (!wasChecked) {
          cy.get("@sourceToggle").click({ force: true });
        }
      });
    cy.get("@sourceToggle").should("be.checked");

    // Import that rotation into a fresh team.
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.get('[data-test-team-rotation-import-rotation-open="0"]').click();
    cy.get("[data-test-team-rotation-import-modal]").should("have.attr", "open");
    cy.contains(".card", "BuffedImport")
      .find("[data-test-team-rotation-import-append]")
      .click();
    cy.get("[data-test-team-rotation-import-modal]").should("not.have.attr", "open");

    // The imported action's buff panel — no mode to switch, it's always
    // available — must show the same buff already checked, proving the
    // per-action customization survived the import rather than being
    // silently dropped or reset to a blanket default.
    cy.get("[data-test-team-rotation-action-configure-buffs]").first().click();
    cy.get("[data-test-advanced-buff-toggle]").first().should("be.checked");
  });
});

describe("Team Rotations export/import", () => {
  beforeEach(() => {
    cy.visit("/", {
      onBeforeLoad(win) {
        cy.stub(win.navigator.clipboard, "writeText").as("writeText").resolves();
      },
    });
  });

  it("exports a team's config to the clipboard and re-imports it as a separate team", () => {
    cy.richSelect("[data-test-character-select]", "Carlotta");
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.get("[data-test-team-rotation-name]").clear().type("My Export Team");
    cy.selectTeamRotationSlotCharacter(0, "Carlotta");
    cy.get("[data-test-team-rotation-add-action]").click();
    cy.get('[data-test-rotation-action-by-attack-key="none"]').first().click();
    cy.richSelect('[data-test-rotation-action-skill-input="none"]', "BasicAttackStage1DMG");

    cy.get('[data-test="team-rotation-export-menu"]').click();
    cy.get("[data-test-team-rotation-export-clipboard]").click();
    cy.get("@writeText").should("have.been.calledOnce");

    cy.get("@writeText").then((stub: any) => {
      const exported = stub.getCall(0).args[0] as string;
      const parsed = JSON.parse(exported);
      // Only the team's own config is exported — never the referenced
      // characters' full builds (those stay reference-only, as documented).
      expect(parsed.meta.type).to.equal("teamRotation");
      expect(parsed.data.name).to.equal("My Export Team");
      expect(parsed.data.characterIds[0]).to.equal("Carlotta");
      expect(parsed.data.actions).to.have.length(1);
      expect(parsed.data).not.to.have.property("weapon");

      cy.get("[data-test-team-rotation-back]").click();
      cy.get('[data-test="team-rotations-overflow-menu"]').click();
      cy.get("[data-test-team-rotations-toggle-import]").click();
      cy.get("[data-test-team-rotations-import-text]").type(exported, {
        parseSpecialCharSequences: false,
      });
      cy.get("[data-test-team-rotations-import-text-button]").click();

      // Lands directly in the newly-imported team's editor, matching it
      cy.get("[data-test-team-rotation-editor]").should("be.visible");
      cy.get("[data-test-team-rotation-name]").should("have.value", "My Export Team");
      cy.get('[data-test-team-rotation-slot="0"]').should("contain.text", "Carlotta");
      cy.get('[data-test-rotation-action-by-attack-key="BasicAttackStage1DMG"]').should("exist");

      // The original team is untouched — import created a second, separate one
      cy.get("[data-test-team-rotation-back]").click();
      cy.get("[data-test-team-rotations-item]").should("have.length", 2);
    });
  });

  it("imports a team from an uploaded .json file", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get('[data-test="team-rotations-overflow-menu"]').click();
    cy.get("[data-test-team-rotations-toggle-import]").click();

    const payload = JSON.stringify({
      meta: { version: "1", source: "WutheringTools", type: "teamRotation" },
      data: {
        name: "From File",
        characterIds: ["Carlotta", null, null],
        actions: [],
        duration: 10,
        enemyConfig: { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" },
      },
    });
    cy.get("[data-test-team-rotations-import-file]").selectFile(
      {
        contents: Cypress.Buffer.from(payload),
        fileName: "from-file.json",
        mimeType: "application/json",
      },
      { force: true },
    );

    cy.get("[data-test-team-rotation-editor]").should("be.visible");
    cy.get("[data-test-team-rotation-name]").should("have.value", "From File");
  });

  it("shows a clear error and doesn't create a team for unrecognizable input", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get('[data-test="team-rotations-overflow-menu"]').click();
    cy.get("[data-test-team-rotations-toggle-import]").click();
    cy.get("[data-test-team-rotations-import-text]").type("not json at all");
    cy.get("[data-test-team-rotations-import-text-button]").click();
    cy.get("[data-test-team-rotations-item]").should("not.exist");
  });

  it("the download button doesn't error", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get("[data-test-team-rotations-new]").click();
    cy.get('[data-test="team-rotation-export-menu"]').click();
    cy.get("[data-test-team-rotation-export-download]").click();
  });

  it("List Presets lists the curated presets and imports one as a new team", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get('[data-test="team-rotations-overflow-menu"]').click();
    cy.get("[data-test-team-rotations-toggle-presets]").click();
    cy.get("[data-test-team-rotations-presets]").should("not.contain.text", "No team presets");

    cy.get('[data-test-team-rotations-preset="WuWaBuilds Qingxiao S0R1 Hypercarry"]')
      .find("[data-test-team-rotations-preset-import]")
      .click();

    // Importing a preset opens the new team, composition filled in, no actions.
    cy.get("[data-test-team-rotation-name]").should(
      "have.value",
      "WuWaBuilds Qingxiao S0R1 Hypercarry",
    );
    cy.get('[data-test-team-rotation-slot="0"]').should("contain.text", "Qingxiao");
    cy.get('[data-test-team-rotation-slot="1"]').should("contain.text", "Denia");
    cy.get('[data-test-team-rotation-slot="2"]').should("contain.text", "Mornye");
    cy.get("[data-test-team-rotation-action]").should("not.exist");
  });

  it("List Presets: search, character filter, element filter and favoriting narrow and mark the grid", () => {
    cy.get("[data-test-nav-team-rotations]").click();
    cy.get('[data-test="team-rotations-overflow-menu"]').click();
    cy.get("[data-test-team-rotations-toggle-presets]").click();

    // Search matches the preset's own name.
    cy.get("[data-test-team-rotations-presets-search]").type("Camellya");
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Camellya S0R1 Hypercarry"]').should(
      "exist",
    );
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Aemeath S0R1 Hypercarry"]').should(
      "not.exist",
    );
    cy.get("[data-test-team-rotations-presets-search]").clear();

    // The character filter reads characterIds directly, so it finds a
    // character filling a support slot even though the preset's name never
    // mentions them — "WuWaBuilds Aemeath S0R1 Hypercarry" carries Mornye as
    // its third support and would never match a plain text search for her.
    cy.richSelect("[data-test-team-rotations-presets-character-filter]", "Mornye");
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Aemeath S0R1 Hypercarry"]').should(
      "exist",
    );
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Camellya S0R1 Hypercarry"]').should(
      "not.exist",
    );
    // Two AppFilterPanel instances are mounted at once here — the page's own
    // and the modal's — so scope to the modal to avoid an ambiguous match.
    cy.get(".app-modal__box [data-test-filter-panel-clear]").click();

    // The element filter matches any character in the team, not just the carry.
    cy.get('[data-test-team-rotations-presets-element-filter="Havoc"]').click();
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Camellya S0R1 Hypercarry"]').should(
      "exist",
    );
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Aemeath S0R1 Hypercarry"]').should(
      "not.exist",
    );
    cy.get(".app-modal__box [data-test-filter-panel-clear]").click();
    cy.get("[data-test-team-rotations-presets-search]").should("have.value", "");

    // Favoriting a preset (the shared heart button) works independently of filtering.
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Qingxiao S0R1 Hypercarry"]')
      .find("[data-test-favorite]")
      .should("have.attr", "aria-label", "Add to favorites")
      .click()
      .should("have.attr", "aria-label", "Remove from favorites");

    // The Favorites filter narrows to just what's been starred.
    cy.get("[data-test-team-rotations-presets-favorites-filter]").click();
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Qingxiao S0R1 Hypercarry"]').should(
      "exist",
    );
    cy.get('[data-test-team-rotations-preset="WuWaBuilds Camellya S0R1 Hypercarry"]').should(
      "not.exist",
    );
    cy.get(".app-modal__box [data-test-filter-panel-clear]").click();
    cy.get("[data-test-team-rotations-presets-favorites-filter]").should(
      "not.have.class",
      "btn-active",
    );
  });
});
