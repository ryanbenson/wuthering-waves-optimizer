// The Transducer simulator's own page: a made-up echo or one from the
// inventory. The reroll dialog is covered in inventory/transducer.cy.ts.
// See docs/adr/0072-transducer-simulator.md.

const DONE = {
  echoId: "done", echo: "InfernoRider", echoSet: "MoltenRift", rank: 5, stat: "CritRate", type: 4,
  echoSubStatsType1: "CritRate", echoSubStatsValue1: 9.3,
  echoSubStatsType2: "CritDMG", echoSubStatsValue2: 17.4,
  echoSubStatsType3: "ATK_FLAT", echoSubStatsValue3: 40,
  echoSubStatsType4: "DEF", echoSubStatsValue4: 10,
  echoSubStatsType5: "HP_FLAT", echoSubStatsValue5: 430,
};
const UNFINISHED = { ...DONE, echoId: "unfinished", echoSubStatsType5: "none", echoSubStatsValue5: 0 };

function visitPage(echoes: unknown[]) {
  cy.viewport(1280, 900);
  cy.visit("/transducer", {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify({ config: {}, labs: {} }));
      win.localStorage.setItem(
        "inventory",
        JSON.stringify({ echoes, equipped: {}, echoPresets: [], equippedPresets: {} }),
      );
    },
  });
  cy.get("[data-test-transducer-page]", { timeout: 20000 }).should("be.visible");
}

const savedEchoes = () =>
  cy.window().then((win) => JSON.parse(win.localStorage.getItem("inventory")!).echoes as Array<Record<string, unknown>>);

describe("Transducer page", () => {
  it("makes up an echo with the picker, rerolls it and saves it as a new one", () => {
    visitPage([DONE]);
    cy.get("[data-test-transducer-maker-name]").should("have.text", "Jué");

    // Another echo of a different cost, then back to Jué: the main stat stays a valid one.
    cy.get("[data-test-transducer-choose-echo]").click();
    cy.get("[data-test-echo-picker-search]").clear();
    cy.get('[data-test-echo-picker-option="AeroDrake"]').click();
    cy.get("[data-test-transducer-maker-name]").should("not.have.text", "Jué");
    cy.get("[data-test-transducer-main-stat]").invoke("val").should("be.oneOf", ["HP", "ATK", "DEF"]);
    cy.get("[data-test-transducer-choose-echo]").click();
    cy.get("[data-test-echo-picker-search]").type("Jué");
    cy.get('[data-test-echo-picker-option="Jué"]').click();
    cy.get("[data-test-transducer-main-stat]").select("CritDMG");

    cy.get("[data-test-transducer-reroll]").click();
    cy.get("[data-test-transducer-spent]").should("contain.text", "1");
    savedEchoes().then((echoes) => expect(echoes).to.deep.equal([DONE]));

    cy.get("[data-test-transducer-keep]").click();
    cy.get("[data-test-transducer-save-draft]").click();
    savedEchoes().then((echoes) => {
      expect(echoes).to.have.length(2);
      expect(echoes[0]).to.deep.equal(DONE);
      expect(echoes[1]).to.include({ echo: "Jué", echoSet: "CelestialLight", stat: "CritDMG", type: 4, rank: 5 });
      expect(echoes[1].echoId).to.be.a("string").and.not.equal("done");
    });
  });

  it("starts over when a starting substat changes", () => {
    visitPage([]);
    cy.get("[data-test-transducer-reroll]").click();
    cy.get("[data-test-transducer-random]").click();
    cy.get("[data-test-transducer-spent]").should("contain.text", "0");
    cy.get("[data-test-transducer-keep]").should("be.disabled");
  });

  it("rerolls a finished echo from the inventory, and keeps each side's session", () => {
    visitPage([DONE, UNFINISHED]);
    cy.get("[data-test-transducer-reroll]").click();
    cy.get('[data-test-transducer-source="inventory"]').click();
    cy.get("[data-test-transducer-pick-one]").should("be.visible");
    cy.get("[data-test-transducer-browse]").click();
    cy.get('[data-test-workspace-echoes-browser-use="done"]').should("be.visible");
    cy.get('[data-test-workspace-echoes-browser-use="unfinished"]').should("not.exist");
    cy.get('[data-test-workspace-echoes-browser-use="done"]').click();
    cy.get("[data-test-transducer-picked]").should("contain.text", "Inferno Rider");
    cy.get("[data-test-transducer-goal-met]").should("be.visible");
    cy.get("[data-test-transducer-spent]").should("contain.text", "0");
    cy.get("[data-test-transducer-save]").should("be.disabled");
    cy.get('[data-test-transducer-source="draft"]').click();
    cy.get("[data-test-transducer-spent]").should("contain.text", "1");
  });

  it("is in the side rail, and under More on phones", () => {
    visitPage([]);
    cy.get("[data-test-nav-transducer]").should("have.attr", "aria-current", "page");
    cy.viewport(390, 844);
    cy.get("[data-test-nav-transducer]").should("not.exist");
    cy.get("[data-test-nav-bottom-more]").should("contain.text", "Transducer").click();
    cy.get("[data-test-options-transducer]").should("be.visible");
  });

  it("says so when the inventory has no finished echoes", () => {
    visitPage([UNFINISHED]);
    cy.get('[data-test-transducer-source="inventory"]').click();
    cy.get("[data-test-transducer-no-finished]").should("be.visible");
  });
});
