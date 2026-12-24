import { describe, expect, it } from "vitest";
import { getOptimizerBuffSyncUpdates } from "../../src/calculator/syncOptimizerBuffs";
import { getCalculatorMainEchoBuffEntry } from "../../src/calculator/optimizerBuffStatus";
import { generateLoadouts, normalizeOptimizerLoadout, optimize } from "../../src/calculator/optimizer";
import { buildTimingActions } from "../../src/calculator/rotationTiming";
import { mainEchoesData } from "../../src/echoes/index";
import { getMainEchoBuffs } from "../../src/echoes/mainEchoBuffs";
import { baseEchoKey, isPhantomSkin } from "../../src/echoes/phantomSkins";
import { echoFrames } from "../../src/echoes/frames";
import { getCostByClass } from "../../src/echoes/index";
import {
  buildOptimizerContextForCharacter,
  resolveOptimizerEchoBuffs,
  teamPageDamage,
} from "./support/optimizerFromStoredData";

// A Phantom is the same echo with a skin (ADR 0071): swapping one for its
// regular version must never change a number.

const enemyConfig = { enemyLevel: 90, enemyResist: 0.1, enemyType: "Calamity" };
const phantomsWithBuffs = Object.keys(mainEchoesData).filter(
  (key) => isPhantomSkin(key) && getMainEchoBuffs(mainEchoesData[key]).length > 0,
);

function echo(key: string, echoId: string) {
  return {
    echoId,
    echo: key,
    type: getCostByClass(mainEchoesData[key].class),
    rank: 5,
    stat: "ATK",
    echoSet: mainEchoesData[key].sets[0],
  };
}

const settings = (key: string) => ({
  buffs: Object.fromEntries(getMainEchoBuffs(mainEchoesData[key]).map((b) => [b.key, { isEnabled: true, stacks: b.maxStacks }])),
});

/** Runs the optimizer with `chosen` as the main echo and `owned` in the inventory. */
async function run(chosen: string, owned: string, isBuffOn = true) {
  const inventory = [echo(owned, "main")];
  const data = {
    optimizer: { echoSetPassives: {}, mainEchoBuffs: isBuffOn ? { [chosen]: settings(chosen) } : {} },
  };
  const context = await buildOptimizerContextForCharacter("Anna", data, enemyConfig as any, inventory);
  const echoBuffs = resolveOptimizerEchoBuffs("Anna", data, [chosen], context.talentData);
  const results = optimize(
    inventory as any[], context, [], 1, [chosen], [],
    echoBuffs.echoSetPassiveBuffs, echoBuffs.mainEchoStats,
    "Attack:forteCircuitAttacks|ResonanceSkillVoracityEclipseDMG", "Average",
  ) as any[];
  return results[0]?.targetValue ?? null;
}

describe("Phantom echoes in the optimizer", () => {
  it.each(phantomsWithBuffs)("%s scores the same as its regular version, whichever is chosen or owned", async (phantom) => {
    const base = baseEchoKey(phantom);
    const expected = await run(base, base);
    expect(expected).toBeGreaterThan(0);
    expect(await run(base, phantom)).toBeCloseTo(expected, 8);
    expect(await run(phantom, base)).toBeCloseTo(expected, 8);
    expect(await run(phantom, phantom)).toBeCloseTo(expected, 8);
  });

  it("includes the main echo's buff when the other version is owned", async () => {
    const changed = await Promise.all(
      phantomsWithBuffs.map(async (phantom) => {
        const base = baseEchoKey(phantom);
        return (await run(base, phantom)) > (await run(base, phantom, false));
      }),
    );
    // Not every buff helps this attack, but some must.
    expect(changed.filter(Boolean).length).toBeGreaterThan(0);
  });

  it("never puts both versions in one loadout", () => {
    const inventory = [echo("Crownless", "a"), echo("PhantomCrownless", "b"), echo("Hoochief", "c")];
    for (const mainKeys of [[], ["Crownless"]]) {
      const loadouts = [...generateLoadouts(inventory, mainKeys)].length;
      expect(loadouts).toBeGreaterThan(0);
      for (const loadout of generateLoadouts(inventory, mainKeys)) {
        const keys = loadout.map((e: { echo: string }) => baseEchoKey(e.echo));
        expect(new Set(keys).size).toBe(keys.length);
      }
    }
  });
});

describe("Phantom echoes in the calculator", () => {
  it.each(phantomsWithBuffs)("%s gives the same team rotation damage as its regular version", async (phantom) => {
    const damage = (key: string) => {
      const loadout = normalizeOptimizerLoadout([echo(key, "main")]);
      return teamPageDamage({
        team: {
          name: "Test",
          characterIds: ["Anna", null, null],
          buildIds: [null, null, null],
          duration: null,
          actions: [{ id: "1", slot: 0, order: 1, key: "ResonanceSkillVoracityEclipseDMG", type: "forteCircuit", count: 1, buffs: [] }],
        } as any,
        characterId: "Anna",
        characterData: {},
        loadout,
        echoBuffs: { echoSetPassives: {}, mainEchoBuffConfigs: { [key]: settings(key).buffs as any } },
        enemyConfig: enemyConfig as any,
        inventoryEchoes: loadout,
      });
    };
    const base = await damage(baseEchoKey(phantom));
    expect(base).toBeGreaterThan(0);
    expect(await damage(phantom)).toBeCloseTo(base, 8);
  });

  it("times a Phantom's echo attacks with the regular version's frames", () => {
    const phantom = Object.keys(mainEchoesData).find((key) => isPhantomSkin(key) && echoFrames[baseEchoKey(key)])!;
    const [attack] = Object.keys(echoFrames[baseEchoKey(phantom)]);
    const actions = [{ id: "1", type: "echoAttacks", key: attack, count: 1, mainEcho: phantom }];
    expect(buildTimingActions(actions, () => null, echoFrames)[0].frames).toBe(echoFrames[baseEchoKey(phantom)][attack]);
  });
});

describe("Phantom echoes in optimizer buff settings", () => {
  const on = { isEnabled: true, stacks: 0 };

  it("follows the calculator's setting across versions", () => {
    const mainEcho = { echo: "PhantomCrownless", buffs: { PhantomCrownless: on } };
    expect(getCalculatorMainEchoBuffEntry(mainEcho, "Crownless", "Crownless")).toEqual(on);
    expect(getCalculatorMainEchoBuffEntry(mainEcho, "Dreamless", "Dreamless")).toBeUndefined();
  });

  it("equips the setting under the version the loadout wears", () => {
    const updates = getOptimizerBuffSyncUpdates(
      { optimizer: { mainEchoes: ["Crownless"], mainEchoBuffs: { Crownless: { buffs: { Crownless: on } } } } },
      [{ echoId: "a", echo: "PhantomCrownless" }],
    );
    expect(Object.keys(updates.mainEcho?.buffs ?? {})).toEqual(["PhantomCrownless"]);
  });
});
