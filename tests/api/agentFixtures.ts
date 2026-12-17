import type { AgentGameData } from "../../src/agent/gameData";
import { emptyAgentSnapshot, type AgentEcho, type AgentSnapshot } from "../../src/agent/protocol";
import { toPercent } from "../../src/agent/snapshot";

// Percents go through the snapshot's own conversion from the calculator's
// fractions (+34.23% is 0.3423 from estimateWeaponSwapImpactBatch), so a
// units mistake there shows up here too (#768).
const pct = (fraction: number) => toPercent(fraction)!;

export function echo(overrides: Partial<AgentEcho> = {}): AgentEcho {
  return {
    echoId: "e1",
    key: "GlacioDreadmane",
    name: "Glacio Dreadmane",
    cost: 3,
    rarity: 5,
    mainStat: "Glacio DMG",
    set: "Frosty Resolve",
    substats: [
      { stat: "ATK%", value: 7.9 },
      { stat: "HP", value: 470 },
    ],
    score: 21,
    grade: "D",
    provisional: false,
    inInventory: true,
    ...overrides,
  };
}

export function snapshot(overrides: Partial<AgentSnapshot> = {}): AgentSnapshot {
  return {
    ...emptyAgentSnapshot("Carlotta"),
    build: {
      characterKey: "Carlotta",
      name: "Carlotta",
      element: "Glacio",
      weaponType: "Pistols",
      level: "90",
      sequence: 1,
      talents: { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 },
      weapon: { key: "StaticMist", name: "Static Mist", refinement: 1, level: "90" },
      echoes: [echo(), echo({ echoId: "e9", name: "Sentry Construct", key: "SentryConstruct", cost: 4, score: 55, grade: "A" })],
      stats: [{ key: "totalAtk", label: "ATK", value: "2,104" }],
      rotation: {
        damage: 812345.67,
        damageType: "Average",
        label: "Standard rotation",
        topAttacks: [
          { label: "Death Knell DMG", type: "Resonance Liberation", damage: 255888.89, times: 1, sharePct: 31.5 },
          { label: "Art of Violence DMG", type: "Forte Circuit", damage: 121039.5, times: 2, sharePct: 14.9 },
        ],
      },
      enemy: { level: 90, baseDef: 800, type: "Calamity", resistancePct: 10 },
      prioritySubstats: ["Crit Rate", "Crit DMG", "ATK%"],
    },
    roster: [
      { key: "Carlotta", name: "Carlotta", level: "90", sequence: 1 },
      { key: "Zhezhi", name: "Zhezhi", level: "80", sequence: 0 },
    ],
    weapons: [
      { key: "TheLastDance", name: "The Last Dance", rarity: 5, statOnlyPct: pct(0.1912), fullyBuffedPct: pct(0.3423) },
      { key: "UndyingFlame", name: "Undying Flame", rarity: 4, statOnlyPct: pct(-0.021), fullyBuffedPct: pct(0.012) },
    ],
    echoUpgrades: [
      {
        slot: 1,
        current: echo({ echoId: "e9", name: "Sentry Construct", key: "SentryConstruct", cost: 4, score: 55, grade: "A" }),
        missingPrioritySubstats: ["ATK%"],
        candidates: [],
      },
      {
        slot: 0,
        current: echo(),
        missingPrioritySubstats: ["Crit Rate", "Crit DMG"],
        candidates: [
          { ...echo({ echoId: "e2", score: 64, grade: "A", substats: [{ stat: "Crit Rate", value: 8.1 }] }), deltaPct: pct(0.0624), equippedBy: [] },
          { ...echo({ echoId: "e3", score: 30, grade: "D", substats: [{ stat: "ATK%", value: 6.4 }] }), deltaPct: pct(0.021), equippedBy: [] },
        ],
      },
    ],
    tuning: [{ echo: echo({ echoId: "e5", substats: [] }), tunedCount: 2, chancePct: 12.5, tag: "keep" }],
    substatRolls: [
      { stat: "Crit DMG", rollValue: 15.12, gainPct: 4.314 },
      { stat: "Crit Rate", rollValue: 7.53, gainPct: 3.871 },
    ],
    nextSequence: { sequence: 2, gainPct: 8.44 },
    ...overrides,
  };
}

const kit = { groups: [], effects: [], statBonuses: [], chains: [], rotations: [] };

export function gameData(): AgentGameData {
  return {
    version: 1,
    characters: {
      Carlotta: {
        key: "Carlotta",
        name: "Carlotta",
        rarity: 5,
        element: "Glacio",
        weaponType: "Pistols",
        signatureWeapon: "TheLastDance",
        suggestedWeapons: [{ key: "UndyingFlame", label: "4*" }],
        kit: {
          ...kit,
          groups: [{ type: "Resonance Skill", name: "Art of Violence", description: "Deal Glacio DMG.", attacks: ["Art of Violence DMG"] }],
          chains: [
            { node: 1, name: "Beauty Blazes", text: "Crit Rate +12.5%." },
            { node: 2, name: "Fallen Petals", text: "Fatal Finale +126%." },
          ],
        },
        teams: [{ members: ["Zhezhi", "Shorekeeper"], tags: ["Hypercarry"] }],
        substatPriorities: [{ stat: "CritRate", label: "Crit. Rate", weight: 4 }],
      },
      Zhezhi: {
        key: "Zhezhi",
        name: "Zhezhi",
        rarity: 5,
        element: "Glacio",
        weaponType: "Rectifiers",
        signatureWeapon: null,
        suggestedWeapons: [],
        kit,
        teams: [],
        substatPriorities: [],
      },
      Shorekeeper: {
        key: "Shorekeeper",
        name: "Shorekeeper",
        rarity: 5,
        element: "Spectro",
        weaponType: "Rectifiers",
        signatureWeapon: null,
        suggestedWeapons: [],
        kit,
        teams: [],
        substatPriorities: [],
      },
    },
    weapons: {
      TheLastDance: { key: "TheLastDance", name: "The Last Dance", type: "Pistols", rarity: 5, mainStat: "Crit DMG", passiveName: "Silent Eulogy", passive: "ATK +12%." },
      StaticMist: { key: "StaticMist", name: "Static Mist", type: "Pistols", rarity: 5, mainStat: "Crit Rate", passiveName: null, passive: "" },
      UndyingFlame: { key: "UndyingFlame", name: "Undying Flame", type: "Pistols", rarity: 4, mainStat: "ATK", passiveName: null, passive: "" },
    },
    echoSets: { FrostyResolve: { key: "FrostyResolve", name: "Frosty Resolve", bonuses: [{ pieces: 2, text: "Skill DMG +12%." }] } },
    echoes: { GlacioDreadmane: { key: "GlacioDreadmane", name: "Glacio Dreadmane", cost: 3, sets: ["FrostyResolve"] } },
  };
}
