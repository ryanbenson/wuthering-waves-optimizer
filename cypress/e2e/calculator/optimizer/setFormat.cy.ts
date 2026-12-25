import { configOptimizer } from "../data/Augusta/data";

function buildConfigWithMoltenRiftPair() {
  const character = JSON.parse(configOptimizer.data.character);
  character.characters.Augusta.optimizer.echoSets.push("MoltenRift");
  const inventory = JSON.parse(configOptimizer.data.inventory);
  inventory.echoes.push(
    {
      echoId: "mrtest0001",
      echo: "ElectroPredator",
      echoSet: "MoltenRift",
      type: 1,
      rank: 5,
      stat: "ATK",
      echoSubStatsType1: "CritRate",
      echoSubStatsValue1: 6.3,
      echoSubStatsType2: "CritDMG",
      echoSubStatsValue2: 12.6,
      echoSubStatsType3: "ATK",
      echoSubStatsValue3: 6.4,
      echoSubStatsType4: "ATK_FLAT",
      echoSubStatsValue4: 30,
      echoSubStatsType5: "HP",
      echoSubStatsValue5: 6.4,
    },
    {
      echoId: "mrtest0002",
      echo: "FusionDreadmane",
      echoSet: "MoltenRift",
      type: 1,
      rank: 5,
      stat: "ATK",
      echoSubStatsType1: "CritRate",
      echoSubStatsValue1: 6.3,
      echoSubStatsType2: "CritDMG",
      echoSubStatsValue2: 12.6,
      echoSubStatsType3: "ATK",
      echoSubStatsValue3: 6.4,
      echoSubStatsType4: "ATK_FLAT",
      echoSubStatsValue4: 30,
      echoSubStatsType5: "HP",
      echoSubStatsValue5: 6.4,
    },
  );
  return {
    ...configOptimizer,
    data: {
      ...configOptimizer.data,
      character: JSON.stringify(character),
      inventory: JSON.stringify(inventory),
    },
  };
}

describe("Optimizer set requirement setting", () => {
  beforeEach(() => {
    cy.visit("/");
  });

  it("filters optimizer results to the chosen set requirement and persists across reloads", () => {
    // Under Any, Augusta's top loadout is 3 CrownofValor + 2 VoidThunder.
    // Requiring 2/2/1 forces 2 VoidThunder + 2 MoltenRift + 1 CrownofValor,
    // proving the setting reaches the worker rather than falling back to Any.
    cy.importCharacterData(buildConfigWithMoltenRiftPair());
    cy.get("[data-test-nav-calculator]").click();
    cy.get(".character__selection.Augusta").should("exist");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get(".screen--optimizer").should("be.visible");

    cy.get("[data-test-optimizer-set-format-2-2-1]").check();
    cy.get("[data-test-optimizer-set-format-2-2-1]").should("be.checked");
    cy.contains("5: one full 5-piece set.").should("be.visible");

    cy.get("[data-test-optimizer-optimize-btn]").should("be.enabled").click();
    cy.wait(100);
    cy.get("[data-test-optimizer-optimize-btn]").click();

    cy.get(
      '[data-test-optimizer-results-index="0"] [data-test-optimizer-result-loadout]',
    )
      .scrollIntoView()
      .should("be.visible")
      .within(() => {
        cy.get("[data-test-optimizer-result-echo-id]").should("have.length", 5);
        cy.get("img.VoidThunder").should("have.length", 2);
        cy.get("img.MoltenRift").should("have.length", 2);
        cy.get("img.CrownofValor").should("have.length", 1);
      });

    cy.reload();
    cy.get(".character__selection.Augusta").should("exist");
    cy.get('[data-test-calculator-nav="optimizer"]').click();
    cy.get(".screen--optimizer").should("be.visible");
    cy.get("[data-test-optimizer-set-format-2-2-1]").should("be.checked");
  });
});
