// Hovering over a damage number shows how it adds up (src/utils/damageFormula.ts).
const character = JSON.stringify({
  activeCharacter: "Aemeath",
  characters: {
    Aemeath: {
      activeStance: "Fusion Burst",
      resonanceChains: { SequenceNode6AZephyrKissedJourneytoYouFusionBurst: { isEnabled: true } },
    },
  },
});

describe("Damage hover", () => {
  it("shows the average and crit of a negative status, not its normal damage (#846)", () => {
    cy.visit("/");
    cy.importCharacterData({ meta: { version: "3", source: "WutheringTools" }, data: { character, inventory: null } });
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: { useClassicUi: true }, labs: {} }));
      },
    });
    cy.get(".character__selection.Aemeath").should("be.visible");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-fusion-burst-input]").invoke("val", 5).trigger("input").trigger("change");
    const row = ".results .fusion-burst";
    const toNumber = (text: string) => Number(text.replace(/,/g, ""));
    cy.get(`${row} td`).eq(1).invoke("text").then((normal) => {
      cy.get(`${row} td`).eq(3).invoke("text").should((crit) => expect(toNumber(crit)).to.be.greaterThan(toNumber(normal)));
    });
    [1, 2, 3].forEach((column) => {
      cy.get(`${row} td`).eq(column).scrollIntoView().trigger("mouseenter");
      cy.get(`${row} td`).eq(column).invoke("text").then((shown) => {
        cy.get(".v-popper__popper--shown .v-popper__inner").should("have.text", shown.trim());
      });
      cy.get(`${row} td`).eq(column).trigger("mouseleave");
      cy.get(".v-popper__popper--shown").should("not.exist");
    });
  });

  it("follows the damage and the language after the first hover (#846)", () => {
    cy.visit("/");
    cy.importCharacterData({ meta: { version: "3", source: "WutheringTools" }, data: { character, inventory: null } });
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: { useClassicUi: true }, labs: {} }));
      },
    });
    cy.get(".character__selection.Aemeath").should("be.visible");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    const row = ".results .fusion-burst";
    const setStacks = (stacks: number) =>
      cy.get("[data-test-enemy-fusion-burst-input]").invoke("val", stacks).trigger("input").trigger("change");
    const hoversMatch = () =>
      [1, 2, 3].forEach((column) => {
        cy.get(`${row} td`).eq(column).scrollIntoView().trigger("mouseenter");
        cy.get(`${row} td`).eq(column).invoke("text").then((shown) => {
          cy.get(".v-popper__popper--shown .v-popper__inner").should("have.text", shown.trim());
        });
        cy.get(`${row} td`).eq(column).trigger("mouseleave");
        cy.get(".v-popper__popper--shown").should("not.exist");
      });
    const critText = () => cy.get(`${row} td`).eq(3).invoke("text");

    setStacks(5);
    critText().should("match", /\d,\d{3}/);
    hoversMatch();
    critText().then((before) => {
      setStacks(8);
      critText().should("not.eq", before);
    });
    hoversMatch();
    cy.get("[data-test-language-chooser] [role=button]").first().click();
    cy.get('[data-test-language-chooser] [data-set-language="de"]').click();
    critText().should("match", /\d\.\d{3}/);
    hoversMatch();
  });
});
