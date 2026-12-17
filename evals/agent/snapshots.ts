/**
 * Committed eval snapshots (#770): small, made-up builds with real game keys,
 * shaped like buildAgentSnapshot's output, so the evals run on a fresh clone.
 * Percents go through the snapshot's own toPercent, like the real thing.
 *
 * Snapshots captured from real builds (AGENT_EVAL_CAPTURE=1 with `npm run
 * dev`) land in ./snapshots/captured/, which is gitignored; a case names one
 * with `captured:<file name without .json>`.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { emptyAgentSnapshot, type AgentEcho, type AgentSnapshot } from "../../src/agent/protocol";
import { toPercent } from "../../src/agent/snapshot";

const pct = (fraction: number) => toPercent(fraction)!;
const CAPTURED_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "snapshots", "captured");

function echo(overrides: Partial<AgentEcho> & Pick<AgentEcho, "echoId">): AgentEcho {
  return {
    key: "GlacioDreadmane",
    name: "Glacio Dreadmane",
    cost: 3,
    rarity: 5,
    mainStat: "Glacio DMG",
    set: "Freezing Frost",
    substats: [
      { stat: "Crit Rate", value: 8.1 },
      { stat: "Crit DMG", value: 16.2 },
      { stat: "ATK%", value: 8.6 },
      { stat: "HP", value: 470 },
      { stat: "DEF", value: 50 },
    ],
    score: 62,
    grade: "A",
    provisional: false,
    inInventory: true,
    ...overrides,
  };
}

const DREADMANE_D = echo({
  echoId: "w1",
  substats: [
    { stat: "HP%", value: 7.9 },
    { stat: "DEF", value: 50 },
    { stat: "Energy Regen", value: 6.8 },
    { stat: "ATK", value: 40 },
    { stat: "HP", value: 390 },
  ],
  score: 18,
  grade: "D",
});
const LAMPYLUMEN = echo({
  echoId: "w0",
  key: "LampylumenMyriad",
  name: "Lampylumen Myriad",
  cost: 4,
  mainStat: "Crit Rate",
  score: 58,
  grade: "A",
});

function carlotta(build: Partial<NonNullable<AgentSnapshot["build"]>> = {}): AgentSnapshot {
  return {
    ...emptyAgentSnapshot("Carlotta"),
    build: {
      characterKey: "Carlotta",
      name: "Carlotta",
      element: "Glacio",
      weaponType: "Pistols",
      level: "90",
      sequence: 0,
      talents: { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 },
      weapon: { key: "StaticMist", name: "Static Mist", refinement: 1, level: "90" },
      echoes: [LAMPYLUMEN, echo({ echoId: "w2" }), echo({ echoId: "w3" }), echo({ echoId: "w4", key: "GlacioPredator", name: "Glacio Predator", cost: 1, mainStat: "ATK%" }), echo({ echoId: "w5", key: "GlacioPrism", name: "Glacio Prism", cost: 1, mainStat: "ATK%" })],
      stats: [
        { key: "totalAtk", label: "ATK", value: "2,104" },
        { key: "critRate", label: "Crit. Rate", value: "68.4%" },
        { key: "critDmg", label: "Crit. DMG", value: "236.8%" },
        { key: "energyRegen", label: "Energy Regen", value: "118.6%" },
      ],
      rotation: {
        damage: 812345.67,
        damageType: "Average",
        label: "Standard rotation",
        // Made-up shares that add up to less than 100 (the rest is smaller attacks).
        topAttacks: [
          { label: "Death Knell DMG", type: "Resonance Liberation", damage: 255888.89, times: 1, sharePct: 31.5 },
          { label: "Fatal Finale DMG", type: "Resonance Liberation", damage: 160032.1, times: 1, sharePct: 19.7 },
          { label: "Art of Violence DMG", type: "Forte Circuit", damage: 121039.5, times: 2, sharePct: 14.9 },
          { label: "Chromatic Splendor DMG", type: "Forte Circuit", damage: 79608.88, times: 1, sharePct: 9.8 },
          { label: "Wintertime Aria DMG", type: "Intro Skill", damage: 46303.7, times: 1, sharePct: 5.7 },
          { label: "Necessary Measures Stage 3 DMG", type: "Basic Attack", damage: 31681.48, times: 1, sharePct: 3.9 },
        ],
      },
      enemy: { level: 90, type: "Calamity", resistancePct: 10 },
      prioritySubstats: ["Crit Rate", "Crit DMG", "ATK%"],
      ...build,
    },
    roster: [
      { key: "Carlotta", name: "Carlotta", level: "90", sequence: 0 },
      { key: "Zhezhi", name: "Zhezhi", level: "90", sequence: 0 },
      { key: "Shorekeeper", name: "Shorekeeper", level: "90", sequence: 0 },
    ],
    // Crit DMG ahead of Crit Rate at 68.4% rate; ATK% last (#781).
    substatRolls: [
      { stat: "Crit DMG", rollValue: 15.12, gainPct: 4.31 },
      { stat: "Crit Rate", rollValue: 7.53, gainPct: 3.87 },
      { stat: "ATK%", rollValue: 8.82, gainPct: 2.46 },
    ],
    nextSequence: { sequence: 1, gainPct: 11.6 },
  };
}

const WEAPONS: AgentSnapshot["weapons"] = [
  { key: "TheLastDance", name: "The Last Dance", rarity: 5, statOnlyPct: pct(0.1912), fullyBuffedPct: pct(0.3423) },
  { key: "WoodlandAria", name: "Woodland Aria", rarity: 5, statOnlyPct: pct(0.0215), fullyBuffedPct: pct(0.0641) },
  { key: "UndyingFlame", name: "Undying Flame", rarity: 4, statOnlyPct: pct(-0.0712), fullyBuffedPct: pct(-0.0388) },
  { key: "Thunderbolt", name: "Thunderbolt", rarity: 4, statOnlyPct: pct(-0.0921), fullyBuffedPct: pct(-0.0655) },
];

/** A good build on a non-signature weapon; the signature is about +34%. */
export function weaponBuild(): AgentSnapshot {
  const snapshot = carlotta();
  snapshot.weapons = WEAPONS;
  snapshot.echoUpgrades = snapshot.build!.echoes.map((current, slot) => ({
    slot,
    current,
    missingPrioritySubstats: [],
    candidates: [],
  }));
  return snapshot;
}

/** Two D-grade echoes with nothing better in the inventory, and one small +2.1% swap that Zhezhi is wearing. */
export function weakEchoes(): AgentSnapshot {
  const weak2 = { ...DREADMANE_D, echoId: "w3", score: 22 };
  const cRank = echo({ echoId: "w2", score: 38, grade: "C", substats: [{ stat: "ATK%", value: 7.1 }, { stat: "HP", value: 470 }, { stat: "DEF", value: 40 }, { stat: "Crit DMG", value: 12.6 }, { stat: "ATK", value: 30 }] });
  const snapshot = carlotta({
    echoes: [LAMPYLUMEN, cRank, weak2, DREADMANE_D, echo({ echoId: "w5", key: "GlacioPrism", name: "Glacio Prism", cost: 1, mainStat: "ATK%" })],
  });
  snapshot.weapons = WEAPONS;
  snapshot.echoUpgrades = [
    { slot: 0, current: LAMPYLUMEN, missingPrioritySubstats: [], candidates: [] },
    {
      slot: 1,
      current: cRank,
      missingPrioritySubstats: ["Crit Rate"],
      // Worn by Zhezhi right now (#773): the answer should say so.
      candidates: [{ ...echo({ echoId: "i7", score: 47, grade: "B" }), deltaPct: pct(0.0213), equippedBy: ["Zhezhi"] }],
    },
    { slot: 2, current: weak2, missingPrioritySubstats: ["Crit Rate", "Crit DMG", "ATK%"], candidates: [] },
    { slot: 3, current: DREADMANE_D, missingPrioritySubstats: ["Crit Rate", "Crit DMG", "ATK%"], candidates: [] },
    { slot: 4, current: snapshot.build!.echoes[4], missingPrioritySubstats: [], candidates: [] },
  ];
  return snapshot;
}

/** A build with no rotation chosen: nothing can be measured. */
export function noRotation(): AgentSnapshot {
  const snapshot = carlotta({ rotation: null });
  snapshot.substatRolls = [];
  snapshot.nextSequence = null;
  snapshot.echoUpgrades = snapshot.build!.echoes.map((current, slot) => ({ slot, current, missingPrioritySubstats: [], candidates: [] }));
  return snapshot;
}

/**
 * Cartethyia on Blazing Brilliance, numbers from a real build (#770). Glint of
 * Clouds looks best with its passive fully on (+39.4%), but its Aero DMG needs
 * Tune Strain - Shifting, which her kit can't apply; with the passive off it's
 * +2.3%, against +13.8% for her signature, Defier's Thorn.
 */
export function cartethyia(): AgentSnapshot {
  const fleur = echo({ echoId: "c1", key: "ReminiscenceFleurdelys", name: "Reminiscence: Fleurdelys", cost: 4, mainStat: "Crit Rate", set: "Windward Pilgrimage", grade: "B", score: 49 });
  const snapshot: AgentSnapshot = {
    ...emptyAgentSnapshot("Cartethyia"),
    build: {
      characterKey: "Cartethyia",
      name: "Cartethyia",
      element: "Aero",
      weaponType: "Swords",
      level: "90",
      sequence: 0,
      talents: { basic: 10, skill: 10, forte: 10, liberation: 10, intro: 10 },
      weapon: { key: "BlazingBrilliance", name: "Blazing Brilliance", refinement: 1, level: "90" },
      echoes: [fleur],
      stats: [
        { key: "totalHp", label: "HP", value: "33,570" },
        { key: "totalCritRate", label: "Crit Rate", value: "75.5%" },
      ],
      rotation: { damage: 142097.76, damageType: "Average" },
      enemy: { level: 90, type: "Calamity", resistancePct: 10 },
      prioritySubstats: ["Crit Rate", "HP%"],
    },
    roster: [{ key: "Cartethyia", name: "Cartethyia", level: "90", sequence: 0 }],
  };
  const weapon = (key: string, name: string, rarity: number, statOnly: number, full: number) => ({
    key,
    name,
    rarity,
    statOnlyPct: pct(statOnly / 100),
    fullyBuffedPct: pct(full / 100),
  });
  snapshot.weapons = [
    weapon("AzureOath", "Azure Oath", 5, 2.17, 8.62),
    weapon("GlintOfClouds", "Glint of Clouds", 5, 2.3, 39.4),
    weapon("DefiersThorn", "Defier's Thorn", 5, 13.84, 35.66),
    weapon("EverbrightPolestar", "Everbright Polestar", 5, 2.17, 29.25),
    weapon("RedSpring", "Red Spring", 5, 2.17, 2.17),
    weapon("EmeraldOfGenesis", "Emerald Of Genesis", 5, 2.17, 2.17),
    weapon("FeatherEdge", "Feather Edge", 4, -0.5, 5.16),
    weapon("GuardianSword", "Guardian Sword", 3, -2.11, -2.11),
  ];
  snapshot.echoUpgrades = [{ slot: 0, current: fleur, missingPrioritySubstats: [], candidates: [] }];
  return snapshot;
}

export const SNAPSHOTS = { weaponBuild, weakEchoes, noRotation, cartethyia } as const;
export type SnapshotName = keyof typeof SNAPSHOTS | `captured:${string}`;

export function loadSnapshot(name: SnapshotName): AgentSnapshot {
  if (name.startsWith("captured:")) {
    const file = path.join(CAPTURED_DIR, `${path.basename(name.slice("captured:".length))}.json`);
    return JSON.parse(readFileSync(file, "utf8")) as AgentSnapshot;
  }
  return SNAPSHOTS[name as keyof typeof SNAPSHOTS]();
}

/** Every echoId in a snapshot, for the "no internal ids in the answer" check. */
export function echoIdsIn(snapshot: AgentSnapshot): string[] {
  const echoes = [
    ...(snapshot.build?.echoes ?? []),
    ...snapshot.echoUpgrades.flatMap((u) => [u.current, ...u.candidates]),
    ...snapshot.tuning.map((t) => t.echo),
  ];
  return [...new Set(echoes.map((e) => e.echoId).filter((id): id is string => Boolean(id)))];
}
