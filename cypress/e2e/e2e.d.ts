type AttackTests = {
  selector: string;
  values: string[];
}[];

type StatTests = {
  selector: string;
  value: string;
}[];

declare global {
  namespace Cypress {
    interface Chainable {
      importCharacterData(data: object): Chainable<void>;
      richSelect(
        selector: string,
        value: string,
        options?: { search?: string },
      ): Chainable<void>;
      equipOptimizerLoadout(selector: string): Chainable<void>;
      selectWorkspaceCharacter(key: string): Chainable<void>;
      selectTeamRotationSlotCharacter(
        slot: number,
        key: string,
      ): Chainable<void>;
      selectTeamBuffsSlotCharacter(slot: number, key: string): Chainable<void>;
    }
  }
}

export {};
