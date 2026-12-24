/** A recorded damage value as the app shows it in English: "1423677" reads "1,423,677". Other text is unchanged. */
export const shownDamage = (text: string) => (/^\d+$/.test(text) ? Number(text).toLocaleString("en-US") : text);

export const testAttacks = (attackTests: AttackTests, cy: any) => {
  attackTests.forEach(({ selector, values }) => {
    cy.get(`.results ${selector}`).should(($el) => {
      values.forEach((text) => {
        expect($el).to.contain.text(shownDamage(text));
      });
    });
  });
};
