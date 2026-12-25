import { config, dataAttacks } from "./data/Augusta/data";
import { shownDamage } from "./utils/attackUtils";

// Until every piece of a build has loaded, its numbers are wrong, so they
// must never show (#836). `watchNumber` records everything a player could
// have seen, including numbers too brief for a normal assertion to catch.

const DASH = "–";
const FINAL_ATK = "2,743";
const V3_ATK = '[data-test-live-result-bar-stat="totalAtk"] .font-mono';

function watchNumber(win: Window, selector: string, seen: Set<string>) {
  const record = () => {
    for (const el of win.document.querySelectorAll(selector)) {
      if (win.getComputedStyle(el).visibility !== "hidden") seen.add(el.textContent!.trim());
    }
    win.requestAnimationFrame(record);
  };
  win.requestAnimationFrame(record);
}

/** Imports Augusta, then reloads with the weapon file held back until `release()`. */
function openWithSlowWeapon(useClassicUi: boolean, selector: string, seen: Set<string>) {
  let release = () => {};
  const released = new Promise<void>((resolve) => { release = resolve; });
  cy.visit("/");
  cy.importCharacterData(config);
  cy.intercept("**/*ThunderflareDominion*", async (req) => {
    if (!/\.(png|webp)/.test(req.url)) await released;
    req.continue();
  });
  cy.visit("/", {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify({ config: { useClassicUi } }));
      watchNumber(win, selector, seen);
    },
  });
  return () => release();
}

describe("Results wait for the build to load", () => {
  it("classic: hides stats and damage until the weapon has loaded", () => {
    const seen = new Set<string>();
    const release = openWithSlowWeapon(true, ".results .stat-atk td:last-child", seen);
    cy.get(".character__selection.Augusta").should("exist");
    cy.get(".results [data-test-results-spinner]").should("be.visible");
    cy.get(".results [data-test-results-content]").should("have.class", "invisible");
    cy.wait(500).then(release);
    cy.get(".results [data-test-results-content]").should("not.have.class", "invisible");
    cy.get(".results [data-test-results-spinner]").should("not.exist");
    cy.get(".results .stat-atk").should("contain.text", FINAL_ATK);
    const { selector, values } = dataAttacks[0];
    cy.get(`.results ${selector}`).should("contain.text", shownDamage(values[1]));
    cy.wait(500).then(() => expect([...seen]).to.deep.equal([FINAL_ATK]));
  });

  it("v3: shows dashes and hides the breakdown until the weapon has loaded", () => {
    cy.viewport(1440, 900);
    const seen = new Set<string>();
    const release = openWithSlowWeapon(false, V3_ATK, seen);
    cy.get('[data-test-workspace-avatar="Augusta"]').should("exist");
    cy.get(V3_ATK).should("have.text", DASH);
    cy.get("[data-test-live-result-bar-toggle]").click();
    cy.get("[data-test-live-result-detail] [data-test-results-content]").should("have.class", "invisible");
    cy.get("[data-test-live-result-detail] [data-test-results-spinner]").should("be.visible");
    cy.screenshot("results-loading-v3", { capture: "viewport" });
    cy.wait(500).then(release);
    cy.get(V3_ATK).should("have.text", FINAL_ATK);
    cy.get("[data-test-live-result-detail] [data-test-results-content]").should("not.have.class", "invisible");
    cy.get("[data-test-live-result-bar-hero]").should("not.contain.text", DASH);
    cy.wait(500).then(() => expect([...seen]).to.deep.equal([DASH, FINAL_ATK]));
  });

  it("ends on the last character after quick switches, with no weapon or echoes", () => {
    cy.viewport(1440, 900);
    const seen = new Set<string>();
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: {} }));
      },
    });
    const finalAtk: Record<string, string> = {};
    const readAtk = (key: string) => {
      cy.selectWorkspaceCharacter(key);
      cy.get(`[data-test-workspace-avatar="${key}"]`).should("exist");
      cy.get("[data-test-live-result-bar-name]").should("contain.text", key);
      cy.get(V3_ATK).should("not.have.text", DASH).invoke("text").then((text) => { finalAtk[key] = text.trim(); });
    };
    readAtk("Lupa");
    readAtk("Carlotta");
    readAtk("Augusta");
    // Three in one go, faster than any of them can settle.
    cy.window().then((win) => watchNumber(win, V3_ATK, seen));
    cy.get("[data-test-workspace-avatar]").first().click();
    cy.get('[data-test-character-browse-select="Lupa"]').then(($lupa) => {
      const pick = (key: string) =>
        ($lupa[0].ownerDocument.querySelector(`[data-test-character-browse-select="${key}"]`) as HTMLElement)?.click();
      pick("Lupa");
      pick("Augusta");
      pick("Carlotta");
    });
    cy.get("[data-test-live-result-bar-name]").should("contain.text", "Carlotta");
    cy.get(V3_ATK).should(($atk) => expect($atk.text().trim()).to.equal(finalAtk.Carlotta));
    cy.wait(500).then(() => {
      const allowed = [DASH, finalAtk.Augusta, finalAtk.Carlotta];
      expect([...seen].filter((text) => !allowed.includes(text))).to.deep.equal([]);
    });
  });
});
