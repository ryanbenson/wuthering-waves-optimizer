import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";
import { effectScope, reactive } from "vue";
import { useTransducer } from "../../src/composables/useTransducer";
import type { EchoEditTarget } from "../../src/composables/useEchoEditFields";
import { getEchoSubStatEntries } from "../../src/echoes/stats";
import { substatFields, type EchoSubstat } from "../../src/echoes/transducer";
import { useCharacterStore } from "../../src/stores/character";
import { useInventoryStore } from "../../src/stores/inventory";

const SUBSTATS: EchoSubstat[] = [
  ["CritRate", 9.3],
  ["CritDMG", 17.4],
  ["ATK_FLAT", 40],
  ["DEF", 10],
  ["HP_FLAT", 430],
];
const ECHO = {
  echo: "InfernoRider",
  echoSet: "MoltenRift",
  rank: 5,
  stat: "CritRate",
  type: 4,
  ...substatFields(SUBSTATS),
};

const session = (target: EchoEditTarget) => {
  const transducer = effectScope().run(() => useTransducer(() => target))!;
  transducer.start();
  return transducer;
};
const inventory = () => useInventoryStore() as any;
const INVENTORY_TARGET: EchoEditTarget = { context: "inventory", echoId: "one" };

/** Rerolls until the result differs, since a reroll may give the same thing back. */
function rerollToChange(transducer: ReturnType<typeof session>) {
  do transducer.reroll();
  while (!transducer.hasChanges.value);
}

describe("useTransducer", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    inventory().saveEcho({ ...ECHO, echoId: "one", favorite: true });
    inventory().setEquippedData("one", { Changli: 0, Encore: 2 });
  });

  it("counts what each reroll costs and saves nothing by itself", () => {
    const transducer = session(INVENTORY_TARGET);
    const before = JSON.stringify(inventory().$state);
    transducer.reroll();
    [0, 1, 2].forEach(transducer.toggleLock);
    transducer.reroll();
    transducer.keepRoll();
    expect(transducer.spent.value).toBe(3);
    expect(JSON.stringify(inventory().$state)).toBe(before);
  });

  it("rerolls the kept substats, so a roll that wasn't kept is dropped", () => {
    const transducer = session(INVENTORY_TARGET);
    [0, 1, 2, 3].forEach(transducer.toggleLock);
    rerollToChange(transducer);
    expect(transducer.current.value).toEqual(SUBSTATS);
    transducer.keepRoll();
    const kept = transducer.current.value;
    transducer.toggleLock(4);
    transducer.toggleLock(0);
    transducer.reroll();
    expect(transducer.rolled.value![4]).toEqual(kept[4]);
  });

  it("can't reroll with everything locked, and doesn't charge for it", () => {
    const transducer = session(INVENTORY_TARGET);
    [0, 1, 2, 3, 4].forEach(transducer.toggleLock);
    transducer.reroll();
    expect(transducer.rolled.value).toBeNull();
    expect(transducer.spent.value).toBe(0);
  });

  it("starts over from the original echo", () => {
    const transducer = session(INVENTORY_TARGET);
    rerollToChange(transducer);
    transducer.keepRoll();
    transducer.startOver();
    expect(transducer.current.value).toEqual(SUBSTATS);
    expect(transducer.spent.value).toBe(0);
    expect(transducer.hasChanges.value).toBe(false);
  });

  it("saves a copy with its own id and no flags, leaving the original alone", () => {
    const transducer = session(INVENTORY_TARGET);
    const original = structuredClone(JSON.parse(JSON.stringify(inventory().getEchoById("one"))));
    rerollToChange(transducer);
    const result = transducer.result.value;
    transducer.saveCopy();

    const [first, copy] = inventory().echoes;
    expect(inventory().echoes).toHaveLength(2);
    expect(first).toEqual(original);
    expect(copy.echoId).not.toBe("one");
    expect(copy).toMatchObject({ echo: "InfernoRider", echoSet: "MoltenRift", stat: "CritRate", rank: 5, type: 4, favorite: false });
    expect(getEchoSubStatEntries(copy)).toEqual(result);
    expect(inventory().getEchoEquippedChars(copy.echoId)).toEqual([]);
  });

  it("replaces only the original's substats, and names who wears it", () => {
    const transducer = session(INVENTORY_TARGET);
    expect(transducer.equippedOn.value).toEqual(["Changli", "Encore"]);
    rerollToChange(transducer);
    const result = transducer.result.value;
    expect(transducer.replaceOriginal()).toBe(true);
    expect(inventory().echoes).toHaveLength(1);
    expect(inventory().getEchoById("one")).toEqual({ ...ECHO, ...substatFields(result), echoId: "one", favorite: true });
  });

  it("never replaces an echo locked in the inventory, but can copy it", () => {
    inventory().patchEcho("one", { locked: true });
    const transducer = session(INVENTORY_TARGET);
    rerollToChange(transducer);
    expect(transducer.replaceOriginal()).toBe(false);
    expect(getEchoSubStatEntries(inventory().getEchoById("one"))).toEqual(SUBSTATS);
    transducer.saveCopy();
    expect(inventory().echoes[1].locked).toBe(false);
  });

  it("works on a build's echo that was never saved to the inventory", () => {
    const characters = useCharacterStore() as any;
    characters.setCharacterData("Changli", { echoes: { 1: { ...ECHO } } });
    const transducer = session({ context: "build", character: "Changli", index: 1 });
    expect(transducer.equippedOn.value).toEqual(["Changli"]);
    rerollToChange(transducer);
    const result = transducer.result.value;
    transducer.saveCopy();
    expect(getEchoSubStatEntries(characters.characters.Changli.echoes[1])).toEqual(SUBSTATS);
    expect(inventory().echoes[1]).toMatchObject({ echo: "InfernoRider", ...substatFields(result) });
    transducer.replaceOriginal();
    expect(getEchoSubStatEntries(characters.characters.Changli.echoes[1])).toEqual(result);
  });

  it("works on a made-up echo, which only saving puts in the inventory", () => {
    const draft = reactive({ ...ECHO });
    const before = JSON.stringify([inventory().$state, useCharacterStore().$state]);
    const transducer = session({ context: "draft", draft });
    expect(transducer.current.value).toEqual(SUBSTATS);
    expect(transducer.equippedOn.value).toEqual([]);
    rerollToChange(transducer);
    expect(transducer.replaceOriginal()).toBe(false);
    expect(JSON.stringify([inventory().$state, useCharacterStore().$state])).toBe(before);
    transducer.saveCopy();
    expect(inventory().echoes).toHaveLength(2);
    expect(inventory().echoes[1]).toMatchObject({ ...ECHO, ...substatFields(transducer.result.value) });
    expect(getEchoSubStatEntries(draft)).toEqual(SUBSTATS);
  });
});
