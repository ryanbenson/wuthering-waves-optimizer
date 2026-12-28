// The Transducer simulator from an inventory echo: reroll, then save as a copy
// or over the original. The maths is pinned in tests/echoes/transducer.test.ts.
// See docs/adr/0072-transducer-simulator.md.

const SUBS: Array<[string, number]> = [
  ["CritRate", 9.3], ["CritDMG", 17.4], ["ATK_FLAT", 40], ["DEF", 10], ["HP_FLAT", 430],
];

function seedEcho(echoId: string, subs: Array<[string, number]>, extra = {}) {
  const echo: Record<string, unknown> = {
    echoId, echo: "InfernoRider", echoSet: "MoltenRift", rank: 5, stat: "CritRate", type: 4, ...extra,
  };
  for (let i = 0; i < 5; i++) {
    echo[`echoSubStatsType${i + 1}`] = subs[i]?.[0] ?? "none";
    echo[`echoSubStatsValue${i + 1}`] = subs[i]?.[1] ?? 0;
  }
  return echo;
}

function visitInventory() {
  cy.visit("/inventory", {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify({ config: { density: "comfy" }, labs: {} }));
      win.localStorage.setItem(
        "inventory",
        JSON.stringify({
          echoes: [
            seedEcho("done", SUBS),
            seedEcho("locked", SUBS, { locked: true }),
            seedEcho("unfinished", SUBS.slice(0, 2)),
          ],
          equipped: { done: { Changli: 0 } },
          echoPresets: [],
          equippedPresets: {},
        }),
      );
    },
  });
}

const savedEchoes = () =>
  cy.window().then((win) => JSON.parse(win.localStorage.getItem("inventory")!).echoes as Array<Record<string, unknown>>);

/** Locks the first four, then rerolls until the last substat really changes. */
function rerollLastSubstat(tries = 0) {
  cy.get("[data-test-transducer-reroll]").click();
  cy.get("[data-test-transducer-save]").then(($save) => {
    if ($save.is(":disabled") && tries < 10) rerollLastSubstat(tries + 1);
  });
}

describe("Transducer simulator", () => {
  beforeEach(() => {
    visitInventory();
    cy.get('[data-test-echo-action-transducer="done"]', { timeout: 20000 }).should("be.visible");
  });

  it("is only offered on finished echoes, and shows what a reroll costs", () => {
    cy.get('[data-test-echo-action-transducer="unfinished"]').should("not.exist");
    cy.get('[data-test-echo-action-transducer="done"]').click();
    cy.get("[data-test-transducer-save]").should("be.disabled");
    for (const [i, cost] of [[0, "1"], [1, "1"], [2, "2"], [3, "3"]] as const) {
      cy.get(`[data-test-transducer-lock="${i}"]`).click();
      cy.get("[data-test-transducer-cost]").should("contain.text", cost);
    }
    cy.get("[data-test-transducer-reroll]").click();
    cy.get("[data-test-transducer-spent]").should("have.text", "3");
    cy.get('[data-test-transducer-row="0"] [data-test-transducer-new]').should("contain.text", "9.3%");
    cy.get('[data-test-transducer-lock="4"]').click();
    cy.get("[data-test-transducer-reroll]").should("be.disabled");
  });

  it("shows what a goal takes from the echo's own substats", () => {
    cy.get('[data-test-echo-action-transducer="done"]').click();
    cy.get('[data-test-transducer-tab="goal"]').click();
    // The starting goal is double crit, which this echo has.
    cy.get("[data-test-transducer-goal-met]").should("be.visible");
    cy.get("[data-test-tuning-goal-met]").should("have.length", 2);
    cy.get("[data-test-tuning-goal-add]").select("ATK");
    cy.get('[data-test-tuning-goal-line="ATK"] select').select("8.6");
    cy.get("[data-test-transducer-goal-average]").should("contain.text", "5.6");
    cy.get('[data-test-transducer-goal-mark="50"]').should("contain.text", "4");
    cy.get('[data-test-transducer-goal-mark="90"]').should("contain.text", "12");
    cy.get("[data-test-transducer-goal-next]").should("contain.text", "Crit Rate").and("contain.text", "Crit DMG");
    cy.get("[data-test-tuning-goal-clear]").click();
    cy.get("[data-test-transducer-goal-empty]").should("be.visible");
  });

  it("saves a copy by default and leaves the original as it was", () => {
    cy.get('[data-test-echo-action-transducer="done"]').click();
    [0, 1, 2, 3].forEach((i) => cy.get(`[data-test-transducer-lock="${i}"]`).click());
    rerollLastSubstat();
    cy.get("[data-test-transducer-save]").click();
    cy.get("[data-test-transducer-equipped-on]").should("contain.text", "Changli");
    cy.get("[data-test-transducer-save-confirm]").click();
    cy.get("[data-test-transducer-dialog]").should("not.exist");
    savedEchoes().then((echoes) => {
      expect(echoes).to.have.length(4);
      expect(echoes.find((e) => e.echoId === "done")).to.deep.equal(seedEcho("done", SUBS));
    });
  });

  it("can replace the original, but not one locked in the inventory", () => {
    cy.get('[data-test-echo-action-transducer="locked"]').click();
    rerollLastSubstat();
    cy.get("[data-test-transducer-save]").click();
    cy.get("[data-test-transducer-mode-replace]").should("be.disabled");
    cy.get("[data-test-transducer-close]").click();

    cy.get('[data-test-echo-action-transducer="done"]').click();
    rerollLastSubstat();
    cy.get("[data-test-transducer-save]").click();
    cy.get("[data-test-transducer-mode-replace]").check();
    cy.get("[data-test-transducer-save-confirm]").click();
    cy.get("[data-test-transducer-dialog]").should("not.exist");
    savedEchoes().then((echoes) => {
      expect(echoes).to.have.length(3);
      expect(echoes.find((e) => e.echoId === "done")).to.not.deep.equal(seedEcho("done", SUBS));
      expect(echoes.find((e) => e.echoId === "locked")).to.deep.equal(seedEcho("locked", SUBS, { locked: true }));
    });
  });
});
