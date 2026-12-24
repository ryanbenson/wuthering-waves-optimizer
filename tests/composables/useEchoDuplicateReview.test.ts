import { describe, it, expect, beforeEach } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useEchoDuplicateReview } from "../../src/composables/useEchoDuplicateReview";
import { useEchoSlotAssignment } from "../../src/composables/useEchoSlotAssignment";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

const parsedSlot = (echo: string, subStat: string) => ({
  echo,
  set: "HeartofSwornVigil",
  cost: 3,
  mainStatLabel: "ATK",
  substats: [{ subStat, subStatValue: "7.9%" }],
});

describe("useEchoDuplicateReview", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  // Regression for a reported bug: after an image import saved to the
  // inventory, the character slot and the inventory echo were one shared
  // object. Equipping another echo into that slot merges a blank pointer
  // into the slot in place, which overwrote the imported inventory echo —
  // it vanished, and the equipped echo's id existed twice (the blank copy
  // first, so the slot rendered empty).
  it("keeps imported inventory echoes intact when another echo is equipped into their slot", async () => {
    const characterStore = useCharacterStore();
    const inventoryStore = useInventoryStore();
    characterStore.characters = { Suoming: { echoes: {} } } as never;
    inventoryStore.saveEcho({
      echoId: "formrender",
      echo: "Formrender",
      echoSet: "HeartofSwornVigil",
      rank: 5,
      type: 3,
      stat: "Electro",
    });

    const { handleEchoesParsed } = useEchoDuplicateReview({
      inventoryOnly: () => false,
      character: () => "Suoming",
      onFinalized: () => {},
    });
    await handleEchoesParsed(
      [
        parsedSlot("A", "ATK"),
        parsedSlot("B", "HP"),
        parsedSlot("Soulfrayer", "DEF"),
        parsedSlot("D", "ATK"),
        parsedSlot("E", "HP"),
      ],
      true,
    );
    const importedId = characterStore.characters.Suoming.echoes[2].echoId;

    await useEchoSlotAssignment().assignEchoToCharacterSlot("Suoming", 2, "formrender");

    expect(inventoryStore.getEchoById(importedId)).toMatchObject({ echo: "Soulfrayer" });
    const ids = inventoryStore.echoes.map((echo: { echoId: string }) => echo.echoId);
    expect(ids.filter((id: string) => id === "formrender")).toHaveLength(1);
    expect(inventoryStore.getEchoById("formrender")).toMatchObject({ echo: "Formrender" });
  });

  describe("importing an owned echo with a different Phantom skin (#837)", () => {
    const owned = {
      echoId: "own", echo: "Crownless", echoSet: "HeartofSwornVigil", type: 3, rank: 5, stat: "ATK", locked: true,
      echoSubStatsType1: "ATK", echoSubStatsValue1: 7.9,
    };
    async function importPhantom(updatesSkins: boolean) {
      const inventoryStore = useInventoryStore();
      inventoryStore.saveEcho(owned);
      let finished: number[] | null = null;
      const review = useEchoDuplicateReview({
        inventoryOnly: () => true,
        character: () => "",
        onFinalized: (...counts) => { finished = counts; },
        updatesSkins,
      });
      await review.handleEchoesParsed([parsedSlot("PhantomCrownless", "ATK")], true);
      return { inventoryStore, review, finished: () => finished };
    }

    it("switches the owned echo's skin, even when it's locked, and adds no copy", async () => {
      const { inventoryStore, review, finished } = await importPhantom(true);
      expect(review.duplicateReviewItems.value[0]).toMatchObject({ isDuplicate: true, selected: false });
      expect(inventoryStore.getEchoById("own").echo).toBe("Crownless");
      await review.handleConfirmDuplicateReview();
      expect(inventoryStore.echoes).toHaveLength(1);
      expect(inventoryStore.getEchoById("own")).toMatchObject({ echo: "PhantomCrownless", locked: true });
      expect(finished()).toEqual([0, 1]);
    });

    it("leaves the skin alone for build cards", async () => {
      const { inventoryStore, review } = await importPhantom(false);
      expect(review.duplicateReviewItems.value[0]).toMatchObject({ isDuplicate: true, skinUpdate: null });
      expect(review.canConfirmReview.value).toBe(false);
      await review.handleConfirmDuplicateReview();
      expect(inventoryStore.getEchoById("own").echo).toBe("Crownless");
    });

    it("adds a copy instead when the duplicate is ticked", async () => {
      const { inventoryStore, review } = await importPhantom(true);
      review.duplicateReviewItems.value[0].selected = true;
      await review.handleConfirmDuplicateReview();
      expect(inventoryStore.echoes.map((e: { echo: string }) => e.echo)).toEqual(["Crownless", "PhantomCrownless"]);
    });
  });
});
