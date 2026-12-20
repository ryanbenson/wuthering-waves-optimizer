import type { EchoModifier } from "./mainEchoBuffs";

export type { EchoModifier, MainEchoBuff, EchoBuffEffect } from "./mainEchoBuffs";
export {
  getMainEchoBuffs,
  getEchoBuffEffects,
  isMainEchoBuffEnabled,
  getMainEchoBuffStacks,
  migrateLegacyMainEchoBuffState,
  mergeMainEchoBuffStats,
} from "./mainEchoBuffs";

export interface Echo {
  key: string;
  name: string;
  class: string;
  image: string;
  details: string;
  modifiers: EchoModifier[];
  hasStacks?: boolean;
  minStacks?: number;
  maxStacks?: number;
  /**
   * True when this echo's main-slot buff (its `modifiers`) is permanently
   * active once the echo is equipped in the main slot — no combat condition
   * required, unlike a self/weapon/echo-set buff that needs a trigger. Set
   * on echoes whose `details` state an unconditional "equipped in main/their
   * main slot" bonus. Mirrors `WeaponPassiveDef`/`EchoSetBonusPassive`'s
   * `alwaysEnabled` convention.
   */
  alwaysEnabled?: boolean;
  actions?: EchoAction[];
  sets: string[];
}

interface EchoAction {
  key: string;
  label: string;
  talents: Record<string, string>;
  description: string;
  element: string;
  type: string;
  attribute?: string;
  subType?: string;
  requiredCharacter?: string;
  excludeCharacters?: string[];
}

export function isAttackAvailableForCharacter(
  attack: {
    requiredCharacter?: string;
    excludeCharacters?: string[];
  },
  characterKey: string,
): boolean {
  if (attack.requiredCharacter && attack.requiredCharacter !== characterKey) {
    return false;
  }
  if (
    attack.excludeCharacters?.length &&
    attack.excludeCharacters.includes(characterKey)
  ) {
    return false;
  }
  return true;
}

type MainEchoes = Record<string, Echo>;

export function getEchoData(echoKey: string): Echo {
  return mainEchoesData[echoKey];
}

export const echoCostClassMap: Record<string, number> = {
  Calamity: 4,
  Overlord: 4,
  Elite: 3,
  Common: 1,
};

export function getCostByClass(echoClass: string): number {
  return echoCostClassMap[echoClass];
}

export const mainEchoesData: MainEchoes = {
  AbyssalGladius: {
    key: "AbyssalGladius",
    name: "Abyssal Gladius",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AbyssalGladius.webp",
    details: `<span class="description">Transform into Abyssal Gladius and attack enemies in front of you with the sword, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Glacio DMG.
    Hold the Echo Skill to maintain the Echo form for a while to slash enemies and cast a ranged attack forward, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> and <span class="param">372.50%/447.00%/521.50%/596.00%/670.50%</span> Glacio DMG respectively.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "MidnightVeil", "ThreadofSeveredFate"],
  },
  AbyssalMercator: {
    key: "AbyssalMercator",
    name: "Abyssal Mercator",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AbyssalMercator.webp",
    details: `<span class="description">Transform into Abyssal Mercator and summon 3 Ice Spikes to attack enemies, each dealing <span class="param">49.66%/59.59%/69.52%/79.46%/89.39%</span> Glacio DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "EternalRadiance"],
  },
  AbyssalPatricius: {
    key: "AbyssalPatricius",
    alwaysEnabled: true,
    name: "Abyssal Patricius",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AbyssalPatricius.webp",
    details: `<span class="description">Transform into Abyssal Patricius and charge forward to attack enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Glacio DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Glacio DMG Bonus.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ChargeDMG",
        label: "Charge DMG",
        description: `Transform into Abyssal Patricius and charge forward to attack enemies, dealing 268.20% Glacio DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["EmpyreanAnthem", "FrostyResolve"],
  },
  AeroDrake: {
    key: "AeroDrake",
    name: "Aero Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AeroDrake.webp",
    details: `<span class="description">Summon an Aero Drake to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Aero DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "TidebreakingCourage", "FlamingClawprint"],
  },
  AeroPredator: {
    key: "AeroPredator",
    name: "Aero Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AeroPredator.webp",
    details: `<span class="description">Summon an Aero Predator that throws a dart forward. The dart will bounce between enemies up to three times, dealing <span class="param">18.00%/20.70%/23.40%/26.10%/28.80%</span> Aero DMG each time it hits.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "AeroPredatorDart",
        label: "Dart DMG",
        description: `Summon an Aero Predator that throws a dart forward. The dart will bounce between enemies up to three times, dealing <span class="param">18.00%/20.70%/23.40%/26.10%/28.80%</span> Aero DMG each time it hits.`,
        talents: {
          "1": "18.00%*3",
          "2": "20.70%*3",
          "3": "23.40%*3",
          "4": "26.10%*3",
          "5": "28.80%*3",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["VoidThunder", "SierraGale"],
  },
  AeroPrism: {
    key: "AeroPrism",
    name: "Aero Prism",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AeroPrism.webp",
    details: `<span class="description">Summon an Aero Prism to attack enemies, dealing <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Aero DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "AeroPrismDMG",
        label: "Aero Prism DMG",
        description: `Summon an Aero Prism to attack enemies, dealing <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Aero DMG.
CD: <span class="param">15</span>s.`,
        talents: {
          "1": "10.70%",
          "2": "12.84%",
          "3": "14.98%",
          "4": "17.12%",
          "5": "19.26%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["EternalRadiance", "TidebreakingCourage"],
  },
  AureatePicket: {
    key: "AureatePicket",
    name: "Aureate Picket",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AureatePicket.webp",
    details: `<span class="description">Use Echo Skill to transform into an Aureate Picket, immediately recover <span class="param">0.31%/0.37%/0.43%/0.49%/0.55%</span> HP times plus an additional instance of <span class="param">24</span> points of HP, then bash into enemies and deal <span class="param">85.50%/102.60%/119.70%/136.80%/153.90%</span> Aero DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofEvilsPurge", "FlashofElectricReflection"],
  },
  AutopuppetScout: {
    key: "AutopuppetScout",
    name: "Autopuppet Scout",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/AutopuppetScout.webp",
    details: `<span class="description">Transform into Autopuppet Scout, dealing <span class="param">170.00%/195.50%/221.00%/246.50%/272.00%</span> Glacio DMG to the surroundings, and generate up to 3 Ice Walls to block off the enemies.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "AutopuppetScoutAttack",
        label: "Attack DMG",
        description: `Transform into Autopuppet Scout, dealing <span class="param">170.00%/195.50%/221.00%/246.50%/272.00%</span> Glacio DMG to the surroundings, and generate up to 3 Ice Walls to block off the enemies.`,
        talents: {
          "1": "170.00%",
          "2": "195.50%",
          "3": "221.00%",
          "4": "246.50%",
          "5": "272.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  BabyViridblazeSaurian: {
    key: "BabyViridblazeSaurian",
    name: "Baby Viridblaze Saurian",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/BabyViridblazeSaurian.webp",
    details: `<span class="description">Transform into Baby Viridblaze Saurian to rest in place, and slowly restore HP.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LingeringTunes", "VoidThunder", "MoltenRift"],
  },
  BellBorneGeochelone: {
    key: "BellBorneGeochelone",
    name: "Bell-Borne Geochelone",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/BellBorneGeochelone.webp",
    details: `<span class="description">Activate the protection of Bell-Borne Geochelone. Deal Glacio DMG based on <span class="param">91.20%/104.88%/118.56%/132.24%/145.92%</span> of the current character's DEF to nearby enemies, and obtain a Bell-Borne Shield that lasts for <span class="param">15</span>s
    The Bell-Borne Shield provides <span class="param">50.00%</span> DMG Reduction and <span class="param">10.00%</span> DMG Boost for the current team members, and disappears after the current character is hit for <span class="param">3</span> times.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "DMGBonus",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "BellBorneGeocheloneActivation",
        label: "Activation DMG",
        description: `<span class="description">Activate the protection of Bell-Borne Geochelone. Deal Glacio DMG based on <span class="param">91.20%/104.88%/118.56%/132.24%/145.92%</span> of the current character's DEF to nearby enemies, and obtain a Bell-Borne Shield that lasts for <span class="param">15</span>s

The Bell-Borne Shield provides <span class="param">50.00%</span> DMG Reduction and <span class="param">10.00%</span> DMG Boost for the current team members, and disappears after the current character is hit for <span class="param">3</span> times.

CD: <span class="param">20</span>s</span>`,
        talents: {
          "1": "91.20%",
          "2": "104.88%",
          "3": "118.56%",
          "4": "132.24%",
          "5": "145.92%",
        },
        type: "Echo",
        element: "Glacio",
        attribute: "defense",
      },
    ],
    sets: ["MoonlitClouds", "RejuvenatingGlow"],
  },
  BloomburstPuppet: {
    key: "BloomburstPuppet",
    name: "Bloomburst Puppet",
    class: "Common",
    image: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31104_UI.webp",
    details: `<span class="description">Summon a Bloomburst Puppet to startle the target, dealing 1 instance of <span class="param">14.40%/17.28%/20.16%/23.04%/25.92%</span> Glacio DMG, followed by 2 instances of <span class="param">7.20%/8.64%/10.08%/11.52%/12.96%</span> Glacio DMG and 1 instance of <span class="param">43.20%/51.84%/60.48%/69.12%/77.76%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofSwornVigil"],
  },
  CalamityEffigy: {
    key: "CalamityEffigy",
    name: "Calamity Effigy",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/CalamityEffigy.webp",
    details: `<span class="description">Transform into Calamity Effigy to deal <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Aero DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">10.00%</span> Aero DMG Bonus, and additionally gains <span class="param">10.00%</span> Aero DMG Bonus for <span class="param">15</span>s when inflicting Tune Strain - Shifting on the target.
    CD: <span class="param">25</span>s</span>`,
    modifiers: [
      {
        key: "CalamityEffigyAero",
        details: `The Resonator with this Echo equipped in the main slot gains 10.00% Aero DMG Bonus`,
        modifier: "Aero",
        modifierValue: 0.1,
        alwaysEnabled: true,
      },
      {
        key: "CalamityEffigyAeroStrain",
        details: `Additionally gains 10.00% Aero DMG Bonus for 15s when inflicting Tune Strain - Shifting on the target.`,
        modifier: "Aero",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "TransformDMG",
        label: "Transform DMG",
        description: `Transform into Calamity Effigy to deal 63.00%/72.00%/81.00% Aero DMG. The Resonator with this Echo equipped in the main slot gains 189.00%/216.00%/243.00% Aero DMG Bonus,`,
        talents: {
          "1": "405.00%",
          "2": "405.00%",
          "3": "405.00%",
          "4": "405.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["HeartofEvilsPurge", "LampofNetherRoad"],
  },
  CalcifiedJunrock: {
    key: "CalcifiedJunrock",
    name: "Calcified Junrock",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/CalcifiedJunrock.webp",
    details: `<span class="description">Summon a Calcified Junrock that restores HP for nearby Resonators in the team by <span class="param">1.40%/1.68%/1.96%/2.24%/2.52%</span> of their Max HP, up to 5 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "EmpyreanAnthem", "CrownofValor"],
  },
  Capitaneus: {
    key: "Capitaneus",
    alwaysEnabled: true,
    name: "Capitaneus",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Capitaneus.webp",
    details: `<span class="description">Summon a Capitaneus to jump up and smash enemies, dealing <span class="param">66.00%/79.20%/92.40%/105.60%/118.80%</span> Spectro DMG. This attack generates 4 extra Merciless Judgements, each dealing <span class="param">33.00%/39.60%/46.20%/52.80%/59.40%</span> Spectro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Spectro DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CapitaneusDMG",
        label: "Capitaneus DMG",
        description: `Summon a Capitaneus to jump up and smash enemies, dealing 79.20%/92.40%/105.60%/118.80% Spectro DMG. This attack generates 4 extra Merciless Judgements, each dealing 39.60%/46.20%/52.80%/59.40% Spectro DMG.`,
        talents: {
          "1": "66.00% + 33.00%*4",
          "2": "79.20% + 39.60%*4",
          "3": "92.40% + 46.20%*4",
          "4": "105.60% + 52.80%*4",
          "5": "118.80% + 59.40%*4",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["GustsofWelkin", "EternalRadiance", "WindwardPilgrimage"],
  },
  Carapace: {
    key: "Carapace",
    name: "Carapace",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Carapace.webp",
    details: `<span class="description">Transform into Carapace to perform a spinning attack that deals <span class="param">70.00%/80.50%/91.00%/101.50%/112.00%</span> Aero DMG, followed by a slash that deals <span class="param">105.00%/120.75%/136.50%/152.25%/168.00%</span> Aero DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "CarapaceSpinningAttack",
        label: "Spinning Attack DMG",
        description: `Transform into Carapace to perform a spinning attack that deals 80.50%/91.00%/101.50%/112.00% Aero DMG, followed by a slash that deals 120.75%/136.50%/152.25%/168.00% Aero DMG.`,
        talents: {
          "1": "70.00% + 105.00%",
          "2": "80.50% + 120.75%",
          "3": "91.00% + 136.50%",
          "4": "101.50% + 152.25%",
          "5": "112.00% + 168.00%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["MoonlitClouds", "SierraGale"],
  },
  ChasmGuardian: {
    key: "ChasmGuardian",
    name: "Chasm Guardian",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChasmGuardian.webp",
    details: `<span class="description">Transform into Chasm Guardian to perform a Leap Strike that deals <span class="param">171.00%/196.65%/222.30%/247.95%/273.60%</span> Havoc DMG on hit. Current character loses <span class="param">10.00%</span> HP after the hit lands. Periodically restore current character's HP after <span class="param">5</span>s for up to <span class="param">10.00%</span> of their Max HP.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ChasmGuardianLeap",
        label: "Leap DMG",
        description: `Transform into Chasm Guardian to perform a Leap Strike that deals <span class="param">171.00%/196.65%/222.30%/247.95%/273.60%</span> Havoc DMG on hit`,
        talents: {
          "1": "171.00%",
          "2": "196.65%",
          "3": "222.30%",
          "4": "247.95%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["LingeringTunes", "RejuvenatingGlow"],
  },
  ChestMimic: {
    key: "ChestMimic",
    name: "Chest Mimic",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChestMimic.webp",
    details: `<span class="description">Summon a Chest Mimic to attack enemies with 3 consecutive strikes, each dealing <span class="param">35.66%/42.79%/49.92%/57.06%/64.19%</span> Spectro DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EmpyreanAnthem", "FrostyResolve"],
  },
  Chirpuff: {
    key: "Chirpuff",
    name: "Chirpuff",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Chirpuff.webp",
    details: `<span class="description">Summon a Chirpuff that self-inflates and blasts a powerful gust of wind forward <span class="param">3</span> times. Each blast inflicts <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Aero DMG and pushes enemies backwards.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ChirpuffGust",
        label: "Gust DMG",
        description: `Summon a Chirpuff that self-inflates and blasts a powerful gust of wind forward <span class="param">3</span> times. Each blast inflicts <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Aero DMG and pushes enemies backwards.`,
        talents: {
          "1": "24.00%*3",
          "2": "27.60%*3",
          "3": "31.20%*3",
          "4": "34.80%*3",
          "5": "38.40%*3",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["HavocEclipse", "SierraGale"],
  },
  ChopChop: {
    key: "ChopChop",
    name: "Chop Chop",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChopChop.webp",
    details: `<span class="description">Summon a Chop Chop to perform a series of consecutive attacks. The first 6 strikes each deal <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Fusion DMG and finishing strike deals <span class="param">42.80%/51.36%/59.92%/68.48%/77.04%</span> Fusion DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "EmpyreanAnthem", "DreamoftheLost"],
  },
  ChopChopHeadless: {
    key: "ChopChopHeadless",
    name: "Chop Chop: Headless",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChopChopHeadless.webp",
    details: `<span class="description">Summon a Chop Chop: Headless to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Fusion DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EternalRadiance", "TidebreakingCourage"],
  },
  ChopChopLeftless: {
    key: "ChopChopLeftless",
    name: "Chop Chop: Leftless",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChopChopLeftless.webp",
    details: `<span class="description">Summon a Chop Chop: Leftless to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Spectro DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "TidebreakingCourage"],
  },
  ChopChopRightless: {
    key: "ChopChopRightless",
    name: "Chop Chop: Rightless",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ChopChopRightless.webp",
    details: `<span class="description">Summon a Chop Chop: Rightless to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Havoc DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "FrostyResolve"],
  },
  ClangBang: {
    key: "ClangBang",
    name: "Clang Bang",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ClangBang.webp",
    details: `<span class="description">Summon a Clang Bang that follows the enemy and eventually self-combusts, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  Corrosaurus: {
    key: "Corrosaurus",
    alwaysEnabled: true,
    name: "Corrosaurus",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Corrosaurus.webp",
    details: `<span class="description">Summon a Corrosaurus to attack enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Fusion DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">20.00%</span> Echo Skill DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "EchoDMGBonus",
        modifierValue: 0.2,
      },
    ],
    actions: [
      {
        key: "CorrosaurusAttack",
        label: "Attacks DMG",
        description: `Summon a Corrosaurus to attack enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Fusion DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["FlamingClawprint", "FlamewingsShadow"],
  },
  Crownless: {
    key: "Crownless",
    name: "Crownless",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Crownless.webp",
    details: `<span class="description">Transform into Crownless and perform up to 4 consecutive attacks. The first 2 attacks deal <span class="param">83.80%/96.37%/108.94%/121.51%/134.08%</span> Havoc DMG each, the 3rd attack deals <span class="param">62.85%/72.28%/81.71%/91.13%/100.56%</span> Havoc DMG 2 times, and the 4th attack deals <span class="param">41.90%/48.19%/54.47%/60.76%/67.04%</span> Havoc DMG 3 times.
    After the transformation, increase current character's Havoc DMG by <span class="param">12.00%</span> and Resonance Skill DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CrownlessAttack",
        label: "Attacks DMG",
        description: `Transform into Crownless and perform up to 4 consecutive attacks. The first 2 attacks deal <span class="param">83.80%/96.37%/108.94%/121.51%/134.08%</span> Havoc DMG each, the 3rd attack deals <span class="param">62.85%/72.28%/81.71%/91.13%/100.56%</span> Havoc DMG 2 times, and the 4th attack deals <span class="param">41.90%/48.19%/54.47%/60.76%/67.04%</span> Havoc DMG 3 times.`,
        talents: {
          "1": "83.80%*2 + 62.85%*2 + 41.90%*3",
          "2": "96.37%*2 + 72.28%*2 + 48.19%*3",
          "3": "108.94%*2 + 81.71%*2 + 54.47%*3",
          "4": "121.51%*2 + 91.13%*2 + 60.76%*3",
          "5": "134.08%*2 + 100.56%*2 + 67.04%*3",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  Cruisewing: {
    key: "Cruisewing",
    name: "Cruisewing",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Cruisewing.webp",
    details: `<span class="description">Summon a Cruisewing that restores HP for all current team characters by <span class="param">1%/1.20%/1.40%/1.60%/1.80%</span> of their Max HPs plus an additional <span class="param">80</span> points of HP, up to 4 times.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "CruisewingHeal",
        label: "Healing",
        description: `Summon a Cruisewing that restores HP for all current team characters by <span class="param">1%/1.20%/1.40%/1.60%/1.80%</span> of their Max HPs plus an additional <span class="param">80</span> points of HP, up to 4 times.`,
        talents: {
          "1": "80 + 1%*4",
          "2": "80 + 1.20%*4",
          "3": "80 + 1.40%*4",
          "4": "80 + 1.60%*4",
          "5": "80 + 1.80%*4",
        },
        type: "Healing",
        element: "Healing",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow", "MoonlitClouds", "CelestialLight"],
  },
  CuddleWuddle: {
    key: "CuddleWuddle",
    name: "Cuddle Wuddle",
    class: "Elite",
    image:
      "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32030_UI.webp",
    details: `<span class="description">Transform into Cuddle Wuddle and attack enemies with 4 strikes dealing <span class="param">26.10%/31.32%/36.54%/41.76%/46.98%</span> Physical DMG and 1 strike dealing <span class="param">69.60%/83.52%/97.44%/111.36%/125.28%</span> Physical DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "MidnightVeil"],
  },
  CyanFeatheredHeron: {
    key: "CyanFeatheredHeron",
    name: "Cyan-Feathered Heron",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/CyanFeatheredHeron.webp",
    details: `<span class="description">Transform into Cyan-Feathered Heron and charge at the enemies, dealing <span class="param">148.00%/170.20%/192.40%/214.60%/236.80%</span> Aero DMG; This Echo Skill interrupts enemy Special Skills upon dealing damage.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "CyanFeatheredHeronCharge",
        label: "Activation DMG",
        description: `Transform into Cyan-Feathered Heron and charge at the enemies, dealing <span class="param">148.00%/170.20%/192.40%/214.60%/236.80%</span> Aero DMG.`,
        talents: {
          "1": "148.00%",
          "2": "170.20%",
          "3": "192.40%",
          "4": "214.60%",
          "5": "236.80%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["SierraGale", "CelestialLight"],
  },
  DevoteesFlesh: {
    key: "DevoteesFlesh",
    name: "Devotee's Flesh",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/DevoteesFlesh.webp",
    details: `<span class="description">Summon a Devotee's Flesh to attack enemies, dealing <span class="param">24.00%/28.80%/33.60%/38.40%/43.20%</span> Aero DMG 3 times.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "WindwardPilgrimage", "FlamingClawprint"],
  },
  Diamondclaw: {
    key: "Diamondclaw",
    name: "Diamondclaw",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Diamondclaw.webp",
    details: `<span class="description">Transform into Crystal Scorpion and enter a Parry State. Counterattack when the Parry State is over, dealing <span class="param">30.00%+60/34.50%+69/39.00%+78/43.50%+87/48.00%+96</span> Physical DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoonlitClouds", "LingeringTunes"],
  },
  DiggyDuggy: {
    key: "DiggyDuggy",
    name: "Diggy Duggy",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/DiggyDuggy.webp",
    details: `<span class="description">Transform into Diggy Duggy and jump up into the air to smash onto enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Physical DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EternalRadiance", "TidebreakingCourage"],
  },
  DiurnusKnight: {
    key: "DiurnusKnight",
    name: "Diurnus Knight",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/DiurnusKnight.webp",
    details: `<span class="description">Transform into Diurnus Knight and charge forward to attack enemies with the sword, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Spectro DMG. DMG dealt to enemies inflicted by Spectro Frazzle is increased by <span class="param">100.00%</span>.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EternalRadiance", "TidebreakingCourage"],
  },
  DragonofDirge: {
    key: "DragonofDirge",
    alwaysEnabled: true,
    name: "Dragon of Dirge",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/DragonofDirge.webp",
    details: `<span class="description">Transform into Dragon of Dirge and summon a Grief Rift lasting for 5s. Periodically deal <span class="param">20.45%/24.54%/28.63%/32.72%/36.81%</span> Fusion DMG to enemies within the area of effect.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "GriefRiftDMG",
        label: "Grief Rift DMG",
        description: `Transform into Dragon of Dirge and summon a Grief Rift lasting for 5s. Periodically deal <span class="param">20.45%/24.54%/28.63%/32.72%/36.81%</span> Fusion DMG to enemies within the area of effect.`,
        talents: {
          "1": "20.45%",
          "2": "24.54%",
          "3": "28.63%",
          "4": "32.72%",
          "5": "36.81%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["TidebreakingCourage"],
  },
  Dreamless: {
    key: "Dreamless",
    name: "Dreamless",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Dreamless.webp",
    details: `<span class="description">Transform into Dreamless and perform 6 consecutive strikes. The first <span class="param">5</span> strikes deal <span class="param">33.80%/38.87%/43.94%/49.01%/54.08%</span> Havoc DMG each, and the last strike deal <span class="param">169.00%/194.35%/219.70%/245.05%/270.40%</span> Havoc DMG.
    The DMG of this Echo Skill is increased by <span class="param">50.00%</span> during the first 5s after Rover: Havoc casts Resonance Liberation: Deadening Abyss.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifySpecificTalents: [
          "DreamlessFirstStrikes",
          "DreamlessFinalStrike",
        ],
        modifierValue: 0.5,
        specificCharacters: ["RoverHavocFemale", "RoverHavocMale"],
      },
    ],
    actions: [
      {
        key: "DreamlessFirstStrikes",
        label: "Strikes DMG",
        description: `Transform into Dreamless and perform 6 consecutive strikes. The first 5 strikes deal <span class="param">33.80%/38.87%/43.94%/49.01%/54.08%</span> Havoc DMG each`,
        talents: {
          "1": "33.80%*5",
          "2": "38.87%*5",
          "3": "43.94%*5",
          "4": "49.01%*5",
          "5": "54.08%*5",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "DreamlessFinalStrike",
        label: "Final Strike DMG",
        description: `The last strike deals <span class="param">169.00%/194.35%/219.70%/245.05%/270.40%</span> Havoc DMG.`,
        talents: {
          "1": "169.00%",
          "2": "194.35%",
          "3": "219.70%",
          "4": "245.05%",
          "5": "270.40%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  DwarfCassowary: {
    key: "DwarfCassowary",
    name: "Dwarf Cassowary",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/DwarfCassowary.webp",
    details: `<span class="description">Summon a Dwarf Cassowary that tracks and attacks the enemy, dealing <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Physical DMG <span class="param">3</span> time(s).
    Cooldown: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SierraGale", "RejuvenatingGlow"],
  },
  ElectroDrake: {
    key: "ElectroDrake",
    name: "Electro Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ElectroDrake.webp",
    details: `<span class="description">Summon an Electro Drake to attack enemies, dealing <span class="param">24.00%/28.80%/33.60%/38.40%/43.20%</span> Electro DMG 3 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "MidnightVeil", "FlamingClawprint"],
  },
  ElectroPredator: {
    key: "ElectroPredator",
    name: "Electro Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ElectroPredator.webp",
    details: `<span class="description">Summon an Electro Predator to shoot the enemy 5 times. The first 4 shots deals <span class="param">10.80%/12.42%/14.04%/15.66%/17.28%</span> Electro DMG, and the last deals <span class="param">28.80%/33.12%/37.44%/41.76%/46.08%</span> Electro DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoltenRift", "VoidThunder"],
  },
  Excarat: {
    key: "Excarat",
    name: "Excarat",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Excarat.webp",
    details: `<span class="description">Transform into an Excarat and tunnel underground to advance. In this state, you have the ability to change your direction and are immune to damage.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FreezingFrost", "HavocEclipse"],
  },
  FaeIgnis: {
    key: "FaeIgnis",
    name: "Fae Ignis",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FaeIgnis.webp",
    details: `<span class="description">Summon a Fae Ignis to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Havoc DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EternalRadiance", "DreamoftheLost"],
  },
  FallacyOfNoReturn: {
    key: "FallacyOfNoReturn",
    name: "Fallacy of No Return",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FallacyOfNoReturn.webp",
    details: `<span class="description">Activate the Echo Skill to summon a fraction of the Fallacy of No Return's power and deal a blast to the surrounding area, inflicting Spectro DMG equal to <span class="param">9.91%/11.40%/12.88%/14.37%/15.86%</span> of max HP, after which the Resonator gains 10% bonus Energy Regen and all team members 10% bonus ATK for <span class="param">20</span>s.
    Hold Echo Skill to unleash a series of flurry assaults at the cost of STA, each dealing Spectro DMG equal to <span class="param">0.99%/1.14%/1.29%/1.44%/1.58%</span> of max HP; Release to end the assail in a powerful blow, dealing Spectro DMG equal to <span class="param">12.39%/14.25%/16.11%/17.97%/19.82%</span> of max HP.
    CD: 20s</span>`,
    modifiers: [
      {
        modifier: "EnergyRegen",
        modifierValue: 0.1,
      },
      {
        modifier: "ATK",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "FallacyOfNoReturnDiffraction",
        label: "Blast DMG",
        description: `Activate the Echo Skill to summon a fraction of the Fallacy of No Return's power and deal a blast to the surrounding area, inflicting Spectro DMG equal to <span class="param">9.91%/11.40%/12.88%/14.37%/15.86%</span> of max HP`,
        talents: {
          "1": "9.91%",
          "2": "11.40%",
          "3": "12.88%",
          "4": "14.37%",
          "5": "15.86%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "FallacyOfNoReturnSoundCorpseDoT",
        label: "Flurry Assault DMG",
        description: `Hold Echo Skill to unleash a series of flurry assaults at the cost of STA, each dealing Spectro DMG equal to <span class="param">0.99%/1.14%/1.29%/1.44%/1.58%</span> of max HP`,
        talents: {
          "1": "0.99%",
          "2": "1.14%",
          "3": "1.29%",
          "4": "1.44%",
          "5": "1.58%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "FallacyOfNoReturnFinalBlow",
        label: "Final Blow DMG",
        description: `Release to end the assail in a powerful blow, dealing Spectro DMG equal to <span class="param">12.39%/14.25%/16.11%/17.97%/19.82%</span> of max HP`,
        talents: {
          "1": "12.39%",
          "2": "14.25%",
          "3": "16.11%",
          "4": "17.97%",
          "5": "19.82%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow"],
  },
  FeilianBeringal: {
    key: "FeilianBeringal",
    name: "Feilian Beringal",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FeilianBeringal.webp",
    details: `<span class="description">Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. The kick deals <span class="param">144.90%/166.64%/188.37%/210.11%/231.84%</span> Aero DMG, and the follow-up strike deals <span class="param">177.10%/203.67%/230.23%/256.80%/283.36%</span> Aero DMG.
    After the follow-up strike hits, the current character's Aero DMG increases by <span class="param">12.00%</span>, and the Heavy Attack DMG increases by <span class="param">12.00%</span> for <span class="param">15</span>s
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "FeilianBeringalKick",
        label: "Kick DMG",
        description: `Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. The kick deals <span class="param">144.90%/166.64%/188.37%/210.11%/231.84%</span> Aero DMG.`,
        talents: {
          "1": "144.90%",
          "2": "166.64%",
          "3": "188.37%",
          "4": "210.11%",
          "5": "231.84%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "FeilianBeringalFollowUp",
        label: "Follow-Up Strike DMG",
        description: `Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. the follow-up strike deals <span class="param">177.10%/203.67%/230.23%/256.80%/283.36%</span> Aero DMG.`,
        talents: {
          "1": "177.10%",
          "2": "203.67%",
          "3": "230.23%",
          "4": "256.80%",
          "5": "283.36%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["SierraGale"],
  },
  FissionJunrock: {
    key: "FissionJunrock",
    name: "Fission Junrock",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FissionJunrock.webp",
    details: `<span class="description">Summon a Fission Junrock. Generate a Resonance Effect that restores <span class="param">2%</span> HP for friendly units each time. If not in combat, you can pick up minerals or plants nearby.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoonlitClouds", "VoidThunder", "RejuvenatingGlow"],
  },
  Flautist: {
    key: "Flautist",
    name: "Flautist",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Flautist.webp",
    details: `<span class="description">Transform into Flautist, continuously emitting Electro lasers, dealing <span class="param">33.30%/38.30%/43.29%/48.29%/53.28%</span> Electro DMG for a total of 10 times. Gain <span class="param">1</span> Concerto Energy every time a hit lands.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "FlautistLasers",
        label: "Lasers DMG",
        description: `Transform into Flautist, continuously emitting Electro lasers, dealing <span class="param">33.30%/38.30%/43.29%/48.29%/53.28%</span> Electro DMG for a total of 10 times`,
        talents: {
          "1": "33.30%*10",
          "2": "38.30%*10",
          "3": "43.29%*10",
          "4": "48.29%*10",
          "5": "53.28%*10",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder", "LingeringTunes"],
  },
  FloraDrone: {
    key: "FloraDrone",
    name: "Flora Drone",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FloraDrone.webp",
    details: `<span class="description">Summon a Flora Drone, dealing <span class="param">36.00%/43.20%/50.40%/57.60%/64.80%</span> Aero DMG to enemies and healing Resonators within range by <span class="param">2.00%/2.40%/2.80%/3.20%/3.60%</span> of their Max HP plus an additional <span class="param">160</span> HP.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["PactofNeonlightLeap", "RiteofGildedRevelation", "SoundofTrueName", "ReelofSplicedMemories"],
  },
  FloraReindeer: {
    key: "FloraReindeer",
    name: "Flora Reindeer",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FloraReindeer.webp",
    details: `<span class="description">Summon a Flora Reindeer to attack enemies within a large range, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Aero DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "FloraReindeerSummonDMG",
        label: "Summon DMG",
        description: `Summon a Flora Reindeer to attack enemies within a large range, dealing <span class="Highlight">128.40%/149.80%/171.20%/192.60%</span> Aero DMG.`,
        talents: {
          "1": "107.00%",
          "2": "128.40%",
          "3": "149.80%",
          "4": "171.20%",
          "5": "192.60%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["RiteofGildedRevelation", "ReelofSplicedMemories"],
  },
  FogLionarch: {
    key: "FogLionarch",
    name: "Fog Lionarch",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FogLionarch.webp",
    details: `<span class="description">Use Echo Skill to summon Fog Lionarch to spit fire toward enemies, dealing 7 stages of <span class="param">18.85%/22.62%/26.39%/30.16%/33.93%</span> Fusion DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace", "HeartofEvilsPurge", "LampofNetherRoad"],
  },
  FogLionarchBody: {
    key: "FogLionarchBody",
    name: "Fog Lionarch: Body",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FogLionarchBody.webp",
    details: `<span class="description">Use Echo Skill to summon Fog Lionarch: Body to ram into enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Fusion DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace", "HeartofSwornVigil"],
  },
  FogLionarchHead: {
    key: "FogLionarchHead",
    name: "Fog Lionarch: Head",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FogLionarchHead.webp",
    details: `<span class="description">Use Echo Skill to summon Fog Lionarch: Head to dart toward enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Fusion DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace", "HeartofSwornVigil"],
  },
  ForbiddenBastion: {
    key: "ForbiddenBastion",
    alwaysEnabled: true,
    name: "Forbidden Bastion",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ForbiddenBastion.webp",
    details: `<span class="description">Use Echo Skill to summon Forbidden Bastion to bash over enemies, dealing <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Glacio DMG.
    Resonators with this Echo equipped in the main slot gain <span class="param">10.00%</span> Healing Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "HealingBonus",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "ForbiddenBastionBashDMG",
        label: "Bash DMG",
        description: `Use Echo Skill to summon Forbidden Bastion to bash over enemies, dealing 158.40%/184.80%/211.20%/237.60% Glacio DMG.`,
        talents: {
          "1": "132.00%",
          "2": "158.40%",
          "3": "184.80%",
          "4": "211.20%",
          "5": "237.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["SongofFeatheredTrace", "HeartofEvilsPurge", "LampofNetherRoad"],
  },
  Formrender: {
    key: "Formrender",
    name: "Formrender",
    class: "Elite",
    image: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32070_UI.webp",
    details: `<span class="description">Use Echo Skill to summon a Formrender, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Fusion DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">10.00%</span> Energy Regen.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        key: "FormrenderER",
        details: `Use Echo Skill to summon a Formrender, dealing 182.40%/212.80%/243.20%/273.60% Fusion DMG.<br>The Resonator with this Echo equipped in the main slot gains 10.00% Energy Regen.`,
        modifier: "EnergyRegen",
        modifierValue: 0.1,
        alwaysEnabled: true,
      },
    ],
    actions: [
      {
        key: "FormrenderDMG",
        label: "Summon DMG",
        description: `Use Echo Skill to summon a Formrender, dealing 182.40%/212.80%/243.20%/273.60% Fusion DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["HeartofSwornVigil", "FlowerofTingedYearning"],
  },
  FractsidusThruster: {
    key: "FractsidusThruster",
    name: "Fractsidus Thruster",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FractsidusThruster.webp",
    details: `<span class="description"></span>`,
    modifiers: [],
    actions: [],
    sets: ["EternalRadiance", "EmpyreanAnthem"],
  },
  FrostbiteColeoid: {
    key: "FrostbiteColeoid",
    name: "Frostbite Coleoid",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FrostbiteColeoid.webp",
    details: `<span class="description">Summon a Frostbite Coleoid to punch enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Glacio DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "FrostbiteColeoidPunchDMG",
        label: "Punch DMG",
        description: `Summon a Frostbite Coleoid to punch enemies, dealing 128.40%/149.80%/171.20%/192.60% Glacio DMG.`,
        talents: {
          "1": "107.00%",
          "2": "128.40%",
          "3": "149.80%",
          "4": "171.20%",
          "5": "192.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["HaloofStarryRadiance", "WishesofQuietSnowfall"],
  },
  FrostscourgeStalker: {
    key: "FrostscourgeStalker",
    name: "Frostscourge Stalker",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FrostscourgeStalker.webp",
    details: `<span class="description">Summon a Frostscourge Stalker to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Glacio DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EternalRadiance"],
  },
  FusionDrake: {
    key: "FusionDrake",
    name: "Fusion Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FusionDrake.webp",
    details: `<span class="description">Summon a Fusion Drake to attack enemies, dealing <span class="param">14.40%/17.28%/20.16%/23.04%/25.92%</span> Fusion DMG 3 times.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamingClawprint", "WindwardPilgrimage"],
  },
  FusionDreadmane: {
    key: "FusionDreadmane",
    name: "Fusion Dreadmane",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FusionDreadmane.webp",
    details: `<span class="description">Summon a Fusion Dreadmane that fiercely strikes the enemy, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Fusion DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["RejuvenatingGlow", "MoltenRift"],
  },
  FusionPrism: {
    key: "FusionPrism",
    name: "Fusion Prism",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FusionPrism.webp",
    details: `<span class="description">Summon a Fusion Prism to fire a crystal shard, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Fusion DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FreezingFrost", "LingeringTunes", "MoltenRift"],
  },
  FusionWarrior: {
    key: "FusionWarrior",
    name: "Fusion Warrior",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FusionWarrior.webp",
    details: `<span class="description">Transform into Fusion Warrior to perform a Counterattack. If the Counterattack is successful, the cooldown time of this skill will be reduced by <span class="param">70.00%</span>, and <span class="param">180.00%/207.00%/234.00%/261.00%/288.00%</span> Fusion DMG will be dealt.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SierraGale", "VoidThunder", "MoltenRift"],
  },
  GalescourgeStalker: {
    key: "GalescourgeStalker",
    name: "Galescourge Stalker",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GalescourgeStalker.webp",
    details: `<span class="description">Summon a Galescourge Stalker that restores nearby party members' HP by <span class="param">1.50%/1.80%/2.10%/2.40%/2.70%</span> of their Max HP, up to 3 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "EmpyreanAnthem"],
  },
  GeospiderS4: {
    key: "GeospiderS4",
    name: "Geospider S4",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GeospiderS4.webp",
    details: `<span class="description">Summon a Geospider S4 to attack enemies, dealing <span class="param">28.80%/34.56%/40.32%/46.08%/51.84%</span> Spectro DMG once and <span class="param">43.20%/51.84%/60.48%/69.12%/77.76%</span> Spectro DMG once.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["PactofNeonlightLeap", "HaloofStarryRadiance", "TrailblazingStar"],
  },
  GlacioDrake: {
    key: "GlacioDrake",
    name: "Glacio Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GlacioDrake.webp",
    details: `<span class="description">Summon a Glacio Drake to attack enemies, dealing <span class="param">14.40%/17.28%/20.16%/23.04%/25.92%</span> Glacio DMG 5 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "WindwardPilgrimage"],
  },
  GlacioDreadmane: {
    key: "GlacioDreadmane",
    name: "Glacio Dreadmane",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GlacioDreadmane.webp",
    details: `<span class="description">Lacerate enemies as a Glacio Dreadmane, dealing <span class="param">134.00%/154.10%/174.20%/194.30%/214.40%</span> Glacio DMG on each hit. Equipped with 2 charges and can be cast mid-air. Glacio Dreadmane deals <span class="param">20.00%</span> more DMG while in mid-air and generates 6 Icicles upon landing, each dealing <span class="param">20.00%/23.00%/26.00%/29.00%/32.00%</span> Glacio DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "GlacioDreadmaneLacerate",
        label: "Lacerate DMG",
        description: `Lacerate enemies as a Glacio Dreadmane, dealing <span class="param">134.00%/154.10%/174.20%/194.30%/214.40%</span> Glacio DMG on each hit.`,
        talents: {
          "1": "134.00%",
          "2": "154.10%",
          "3": "174.20%",
          "4": "194.30%",
          "5": "214.40%",
        },
        type: "Echo",
        element: "Glacio",
      },
      // The game says the mid-air hit "deals 20.00% more DMG"; this adds 20 percentage
      // points to the hit (e.g. 214.40% + 20% = 234.40%). Unconfirmed how the game applies
      // it, and unreported since 2.0, so kept as is (#801). `check echo-values` lists it.
      {
        key: "GlacioDreadmaneMidAirLacerate",
        label: "Mid-Air Lacerate DMG",
        description: `Lacerate enemies as a Glacio Dreadmane, dealing <span class="param">134.00%/154.10%/174.20%/194.30%/214.40%</span> Glacio DMG on each hit. Glacio Dreadmane deals <span class="param">20.00%</span> more DMG while in mid-air.`,
        talents: {
          "1": "154.00%",
          "2": "174.10%",
          "3": "194.20%",
          "4": "214.30%",
          "5": "234.40%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "GlacioDreadmaneIcicle",
        label: "Icicle DMG",
        description: `Glacio Dreadmane deals <span class="param">20.00%</span> more DMG while in mid-air and generates 6 Icicles upon landing, each dealing <span class="param">20.00%/23.00%/26.00%/29.00%/32.00%</span> Glacio DMG.`,
        talents: {
          "1": "20.00%*6",
          "2": "23.00%*6",
          "3": "26.00%*6",
          "4": "29.00%*6",
          "5": "32.00%*6",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["MoonlitClouds", "FreezingFrost"],
  },
  GlacioPredator: {
    key: "GlacioPredator",
    name: "Glacio Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GlacioPredator.webp",
    details: `<span class="description">Summon a Glacio Predator that throws an ice spear, dealing <span class="param">28.80%/33.12%/37.44%/41.76%/46.08%</span> Glacio DMG on hit. Deal <span class="param">2.88%/3.31%/3.74%/4.18%/4.61%</span> Glacio DMG up to 10 times during the charging time, and <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Glacio DMG when the spear explodes.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  GlacioPrism: {
    key: "GlacioPrism",
    name: "Glacio Prism",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GlacioPrism.webp",
    details: `<span class="description">Summon a Glacio Prism that continuously fires three crystal shards, each dealing <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HavocEclipse", "MoonlitClouds", "FreezingFrost"],
  },
  Glommoth: {
    key: "Glommoth",
    name: "Glommoth",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Glommoth.webp",
    details: `<span class="description">Summon a Glommoth to stomp enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Glacio DMG.
    Casting Outro Skill within <span class="param">15</span>s after summoning Glommoth grants <span class="param">12.00%</span> Glacio DMG Bonus to the incoming Resonator for <span class="param">15</span>s.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "GlommothStomp",
        label: "Stomp DMG",
        description: `Summon a Glommoth to stomp enemies, dealing 212.80%/212.80%/243.20%/273.60% Glacio DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["TrailblazingStar", "WishesofQuietSnowfall"],
  },
  GoldenJunrock: {
    key: "GoldenJunrock",
    name: "Golden Junrock",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/GoldenJunrock.webp",
    details: `<span class="description">Summon a Golden Junrock that charges forward, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Spectro DMG to enemies in its path.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "GoldenJunrockLungeDMG",
        label: "Golden Junrock Lunge DMG",
        description: `Summon a Golden Junrock that charges forward, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Spectro DMG to enemies in its path.
CD: <span class="param">8</span>s`,
        talents: {
          "1": "72.00%",
          "2": "86.40%",
          "3": "100.80%",
          "4": "115.20%",
          "5": "129.60%",
        },
        type: "Echo",
        element: "Sepctro",
      },
    ],
    sets: ["EternalRadiance", "FrostyResolve", "LawofHarmony"],
  },
  Gulpuff: {
    key: "Gulpuff",
    name: "Gulpuff",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Gulpuff.webp",
    details: `<span class="description">Summon a Gulpuff that blows bubbles <span class="param">5</span> times, each time dealing <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FreezingFrost", "CelestialLight"],
  },
  HavocDrake: {
    key: "HavocDrake",
    name: "Havoc Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/HavocDrake.webp",
    details: `<span class="description">Summon a Havoc Drake to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Havoc DMG 3 times.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamingClawprint", "WindwardPilgrimage", "ThreadofSeveredFate"],
  },
  HavocDreadmane: {
    key: "HavocDreadmane",
    name: "Havoc Dreadmane",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/HavocDreadmane.webp",
    details: `<span class="description">Transform into a Havoc Dreadmane to perform up to 2 tail strikes. Each strike deals <span class="param">72.90%/83.84%/94.77%/105.71%/116.64%</span> Havoc DMG and inflicts an additional instance of <span class="param">48.60%/55.89%/63.18%/70.47%/77.76%</span> Havoc DMG upon hitting the target.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoltenRift", "HavocEclipse"],
  },
  HavocPrism: {
    key: "HavocPrism",
    name: "Havoc Prism",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/HavocPrism.webp",
    details: `<span class="description">Summon a Havoc Prism to fire five crystal shards, each dealing <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Havoc DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["VoidThunder", "CelestialLight", "HavocEclipse"],
  },
  HavocWarrior: {
    key: "HavocWarrior",
    name: "Havoc Warrior",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/HavocWarrior.webp",
    details: `<span class="description">Transform into Havoc Warrior to attack up to 3 times, dealing <span class="param">107.33%/123.43%/139.53%/155.63%/171.73%</span> Havoc DMG each time.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "HavocEclipse"],
  },
  Hecate: {
    key: "Hecate",
    alwaysEnabled: true,
    name: "Hecate",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hecate.webp",
    details: `<span class="description">Summon 3 twirling Crescent Servants around you. Crescent Servants attack enemies with their spinning blades, dealing <span class="param">25.33%/30.40%/35.46%/40.53%/45.59%</span> Havoc DMG. Triggering a Counterattack with the Echo attacks resets the Crescent Servants' duration.
    The Resonator with this Echo equipped in the main slot has their Coordinated Attack DMG increased by <span class="param">40.00%</span>.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "CoordinatedDMGBonus",
        modifierValue: 0.4,
      },
    ],
    actions: [
      {
        key: "CrescentServantsDMG",
        label: "Crescent Servants DMG",
        description: `Summon 3 twirling Crescent Servants around you. Crescent Servants attack enemies with their spinning blades, dealing <span class="param">25.33%/30.40%/35.46%/40.53%/45.59%</span> Havoc DMG. Triggering a Counterattack with the Echo attacks extends the Crescent Servants’ summon duration.`,
        talents: {
          "1": "25.33%",
          "2": "30.40%",
          "3": "35.46%",
          "4": "40.53%",
          "5": "45.59%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: [
      "EmpyreanAnthem",
      "FreezingFrost",
      "MoltenRift",
      "VoidThunder",
      "SierraGale",
      "CelestialLight",
      "HavocEclipse",
    ],
  },
  Hoartoise: {
    key: "Hoartoise",
    name: "Hoartoise",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hoartoise.webp",
    details: `<span class="description">Transform into Hoartoise and slowly restore HP. Use the Echo skill again to exit the transformation state.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  HocusPocus: {
    key: "HocusPocus",
    name: "Hocus Pocus",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/HocusPocus.webp",
    details: `<span class="description">Summon a Hocus Pocus to attack enemies with 3 consecutive strikes, each dealing <span class="param">24.00%/28.80%/33.60%/38.40%/43.20%</span> Havoc DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "EmpyreanAnthem"],
  },
  Hoochief: {
    key: "Hoochief",
    name: "Hoochief",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hoochief.webp",
    details: `<span class="description">Transform into Hoochief and smack the enemies, dealing <span class="param">149%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "HoochiefSmack",
        label: "Smack DMG",
        description: `Transform into Hoochief Cyclone and smack the enemies, dealing <span class="param">149%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.`,
        talents: {
          "1": "149%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["RejuvenatingGlow", "SierraGale"],
  },
  Hooscamp: {
    key: "Hooscamp",
    name: "Hooscamp",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hooscamp.webp",
    details: `<span class="description">Transform into Hooscamp Flinger and pounce at the enemies, dealing <span class="param">30.00%+60/34.50%+69/39.00%+78/43.50%+87/48.00%+96</span> Aero DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LingeringTunes", "SierraGale"],
  },
  Hurriclaw: {
    key: "Hurriclaw",
    name: "Hurriclaw",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hurriclaw.webp",
    details: `<span class="description">Transform into Hurriclaw and charge forward, dealing <span class="param">87.00%/104.40%/121.80%/139.20%/156.60%</span> Aero DMG upon hit plus <span class="param">87.00%/104.40%/121.80%/139.20%/156.60%</span> Aero DMG with a sweep attack. Hold the Echo Skill to continue charging forward. Use Echo Skill again while charging to perform a sweep attack.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "Hurriclaw",
        label: "Charge and Sweep DMG",
        description: `Transform into Hurriclaw and charge forward, dealing <span class="param">87.00%/104.40%/121.80%/139.20%/156.60%</span> Aero DMG upon hit plus <span class="param">87.00%/104.40%/121.80%/139.20%/156.60%</span> Aero DMG with a sweep attack. Hold the Echo Skill to continue charging forward. Use Echo Skill again while charging to perform a sweep attack.`,
        talents: {
          "1": "87.00% + 87.00%",
          "2": "104.40% + 104.40%",
          "3": "121.80% + 121.80%",
          "4": "139.20% + 139.20%",
          "5": "156.60% + 156.60%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["TidebreakingCourage", "GustsofWelkin", "CrownofValor"],
  },
  Hyvatia: {
    key: "Hyvatia",
    name: "Hyvatia",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hyvatia.webp",
    details: `<span class="description">Summon Hyvatia to fire lasers at enemies from mid-air, dealing <span class="param">15.20%/18.24%/21.28%/24.32%/27.36%</span> Spectro DMG 10 times.
    Casting Outro Skill within <span class="param">15</span>s after summoning Hyvatia grants <span class="param">10.00%</span> All-Attribute DMG Bonus to the next Resonator using Intro Skill for <span class="param">15</span>s.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "HyvatiaLasersDMG",
        label: "Lasers DMG",
        description: `Summon Hyvatia in mid-air to fire lasers at enemies, dealing <span class="Highlight">18.24%/21.28%/24.32%/27.36%</span> Spectro DMG 10 times.`,
        talents: {
          "1": "15.20%*10",
          "2": "18.24%*10",
          "3": "21.28%*10",
          "4": "24.32%*10",
          "5": "27.36%*10",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["PactofNeonlightLeap", "RiteofGildedRevelation"],
  },
  IceglintDancer: {
    key: "IceglintDancer",
    name: "Iceglint Dancer",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/IceglintDancer.webp",
    details: `<span class="description">Transform into an Iceglint Dancer to attack enemies, dealing <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Glacio DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "WishesofQuietSnowfall", "ReelofSplicedMemories"],
  },
  ImpermanenceHeron: {
    key: "ImpermanenceHeron",
    name: "Impermanence Heron",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ImpermanenceHeron.webp",
    details: `<span class="description">Transform into Impermanence Heron to fly up and smack down, dealing <span class="param">194.10%/223.22%/252.33%/281.45%/310.56%</span> Havoc DMG.
    Long press to stay as Impermanence Heron and continuously spit flames, each attack dealing <span class="param">34.83%/40.05%/45.28%/50.50%/55.73%</span> Havoc DMG.
    Once the initial attack lands on any enemy, the current character regains 10 Resonance Energy. If the current character uses their Outro Skill within the next 15s, the next character's damage dealt will be boosted by 12% for 15s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ImpermanenceHeronFlySmack",
        label: "Fly Up & Smack Down DMG",
        description: `Transform into Impermanence Heron to fly up and smack down, dealing <span class="param">194.10%/223.22%/252.33%/281.45%/310.56%</span> Havoc DMG.`,
        talents: {
          "1": "194.10%",
          "2": "223.22%",
          "3": "252.33%",
          "4": "281.45%",
          "5": "310.56%",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "ImpermanenceHeronFlames",
        label: "Flames Continuous DMG",
        description: `Long press to stay as Impermanence Heron and continuously spit flames, each attack dealing <span class="param">34.83%/40.05%/45.28%/50.50%/55.73%</span> Havoc DMG.`,
        talents: {
          "1": "34.83%",
          "2": "40.05%",
          "3": "45.28%",
          "4": "50.50%",
          "5": "55.73%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["MoonlitClouds"],
  },
  InfernoRider: {
    key: "InfernoRider",
    name: "Inferno Rider",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/InfernoRider.webp",
    details: `<span class="description">Transform into the Inferno Rider to launch up to 3 consecutive slashes in a row, each slash dealing <span class="param">151.50%/174.23%/196.95%/219.68%/242.40%</span>, <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span>, and <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG respectively.
    After the final hit, increase the current Resonator's Fusion DMG by <span class="param">12.00%</span> and Basic Attack DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    Long press the Echo Skill to transform into the Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal 282.80% Fusion DMG to enemies in front.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "InfernoRiderSlash",
        label: "Slash DMG",
        description: `Transform into Inferno Rider to launch up to 3 consecutive slashes in a row, each slash dealing <span class="param">151.50%/174.23%/196.95%/219.68%/242.40%</span>, <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span>, and <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG respectively.`,
        talents: {
          "1": "151.50% + 176.75%*2",
          "2": "174.23% + 203.26%*2",
          "3": "196.95% + 229.78%*2",
          "4": "219.68% + 256.29%*2",
          "5": "242.40% + 282.80%*2",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "InfernoRiderSlash",
        label: "Exit Rider DMG",
        description: `When exiting the Riding Mode, deal <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG to enemies in front.`,
        talents: {
          "1": "176.75%",
          "2": "203.26%",
          "3": "229.78%",
          "4": "256.29%",
          "5": "282.80%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["MoltenRift"],
  },
  Ironhoof: {
    key: "Ironhoof",
    name: "Ironhoof",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Ironhoof.webp",
    details: `<span class="description">Transform into an Ironhoof to charge at enemies, dealing <span class="param">29.80%/35.76%/41.72%/47.68%/53.64%</span> Fusion DMG. At the end of the charge, unleash a goring attack that deals <span class="param">7.45%/8.94%/10.43%/11.92%/13.41%</span> Fusion DMG 3 times and <span class="param">96.85%/116.22%/135.59%/154.96%/174.33%</span> Fusion DMG once.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "IronhoofChargeGoringDMG",
        label: "Charge & Goring DMG",
        description: `Transform into an Ironhoof to charge at enemies, dealing <span class="Highlight">35.76%/41.72%/47.68%/53.64%</span> Fusion DMG. At the end of the charge, unleash a goring attack that deals <span class="Highlight">8.94%/10.43%/11.92%/13.41%</span> Fusion DMG 3 times and <span class="Highlight">116.22%/135.59%/154.96%/174.33%</span> Fusion DMG once.<br><br>CD: 15s.`,
        talents: {
          "1": "29.80%+7.45%*3+96.85%",
          "2": "35.76%+8.94%*3+116.22%",
          "3": "41.72%+10.43%*3+135.59%",
          "4": "47.68%+11.92%*3+154.96%",
          "5": "53.64%+13.41%*3+174.33%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["PactofNeonlightLeap", "WishesofQuietSnowfall", "ReelofSplicedMemories"],
  },
  JadeNetherSerpent: {
    key: "JadeNetherSerpent",
    name: "Jade Nether Serpent",
    class: "Common",
    image:
      "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31103_UI.webp",
    details: `<span class="description">Summon a Jade Nether Serpent that bombards the target with fireballs, dealing <span class="param">7.20%/8.64%/10.08%/11.52%/12.96%</span> Fusion DMG 5 times, then <span class="param">36.00%/43.20%/50.40%/57.60%/64.80%</span> Fusion DMG once.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofSwornVigil"],
  },
  Jué: {
    key: "Jué",
    name: "Jué",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Jue.png",
    details: `<span class="description">Summon Jué to the aid. Jué soars through the air, dealing <span class="param">34.96%/39.52%/44.08%/48.64%</span> Spectro DMG, and summons thunderbolts that strike nearby enemies up to 5 times, each hit dealing <span class="param">13.98%/15.81%/17.63%/19.46%</span> Spectro DMG. Jué then spirals downward, attacking surrounding enemies twice, each hit dealing <span class="param">34.96%/39.52%/44.08%/48.64%</span> Spectro DMG. Casting this Echo Skill grants the Resonator a Blessing of Time effect that lasts 15s, during when:
    <ul>
      <li>The Resonator gains <span class="param">16.00%</span> Resonance Skill DMG Bonus.</li>
      <li>When the Resonator's Resonance Skill hits the target, inflict <span class="param">11.50%/13.00%/14.50%/16.00%</span> Spectro DMG 1 time per second for 15s, considered as the Resonator's Resonance Skill DMG.</li>
    </ul>
    CD: 20s</span>`,
    modifiers: [
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.16,
      },
    ],
    actions: [
      {
        key: "JueSummonDMG",
        label: "Summon DMG",
        description: `Summon Jué to the aid. Jué soars through the air, dealing <span class="param">34.96%/39.52%/44.08%/48.64%</span> Spectro DMG`,
        talents: {
          "1": "34.96%",
          "2": "34.96%",
          "3": "39.52%",
          "4": "44.08%",
          "5": "48.64%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "JueThunderboltDMG",
        label: "Thunderbolt DMG",
        description: `Summons thunderbolts that strike nearby enemies up to 5 times, each hit dealing <span class="param">13.98%/15.81%/17.63%/19.46%</span> Spectro DMG`,
        talents: {
          "1": "13.98%*5",
          "2": "13.98%*5",
          "3": "15.81%*5",
          "4": "17.63%*5",
          "5": "19.46%*5",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "JueSpiralDMG",
        label: "Spiral DMG",
        description: `Jué then spirals downward, attacking surrounding enemies twice, each hit dealing <span class="param">34.96%/39.52%/44.08%/48.64%</span> Spectro DMG`,
        talents: {
          "1": "34.96%*2",
          "2": "34.96%*2",
          "3": "39.52%*2",
          "4": "44.08%*2",
          "5": "48.64%*2",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "JueSkillCoordinatedDMG",
        label: "Coordinated DMG",
        description: `When the Resonator's Resonance Skill hits the target, inflict <span class="param">11.50%/13.00%/14.50%/16.00%</span> Spectro DMG 1 time per second for 15s, considered as the Resonator's Resonance Skill DMG.`,
        talents: {
          "1": "11.50%",
          "2": "11.50%",
          "3": "13.00%",
          "4": "14.50%",
          "5": "16.00%",
        },
        type: "Skill",
        element: "Spectro",
        subType: "Coordinated",
      },
    ],
    sets: ["CelestialLight"],
  },
  Kerasaur: {
    key: "Kerasaur",
    alwaysEnabled: true,
    name: "Kerasaur",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Kerasaur.webp",
    details: `<span class="description">Transform into Kerasaur to leap into the air and slam down, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG. Shortly after hitting the target, cast Echo Skill again to charge at the target, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "KerasaurSlamDMG",
        label: "Slam DMG",
        description: `Transform into Kerasaur to leap into the air and slam down, dealing 178.80%/208.60%/238.40%/268.20% Aero DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "KerasaurChargeDMG",
        label: "Charge DMG",
        description: `Shortly after hitting the target, cast Echo Skill again to charge at the target, dealing 178.80%/208.60%/238.40%/268.20% Aero DMG`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["WindwardPilgrimage", "FlamingClawprint", "FlamewingsShadow"],
  },
  KernelPuppetAnger: {
    key: "KernelPuppetAnger",
    name: "Kernel Puppet: Anger",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetAnger.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Worry to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Fusion DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofEvilsPurge", "FlowerofTingedYearning"],
  },
  KernelPuppetFright: {
    key: "KernelPuppetFright",
    name: "Kernel Puppet: Fright",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetFright.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Fright to attack enemies, dealing an instance of <span class="param">28.80%/34.56%/40.32%/46.08%/51.84%</span> Havoc DMG and an instance of <span class="param">43.20%/51.84%/60.48%/69.12%/77.76%</span> Havoc DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LampofNetherRoad", "FlowerofTingedYearning"],
  },
  KernelPuppetGrief: {
    key: "KernelPuppetGrief",
    name: "Kernel Puppet: Grief",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetGrief.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Grief to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Spectro DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LampofNetherRoad", "FlowerofTingedYearning"],
  },
  KernelPuppetJoy: {
    key: "KernelPuppetJoy",
    name: "Kernel Puppet: Joy",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetJoy.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Joy to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Physical DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace", "HeartofSwornVigil"],
  },
  KernelPuppetReflection: {
    key: "KernelPuppetReflection",
    name: "Kernel Puppet: Reflection",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetReflection.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Reflection to attack enemies, dealing <span class="param">36.00%/43.20%/50.40%/57.60%/64.80%</span> Electro DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofEvilsPurge", "FlowerofTingedYearning"],
  },
  KernelPuppetWorry: {
    key: "KernelPuppetWorry",
    name: "Kernel Puppet: Worry",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/KernelPuppetWorry.webp",
    details: `<span class="description">Use Echo Skill to summon Kernel Puppet: Worry to attack enemies, dealing <span class="param">36.00%/43.20%/50.40%/57.60%/64.80%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HeartofEvilsPurge", "FlashofElectricReflection"],
  },
  Kronablight: {
    key: "Kronablight",
    name: "Kronablight",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Kronablight.webp",
    details: `<span class="description">Transform into a Kronablight, soar into the air, and dive to deal <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Electro DMG to the enemies.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "ChromaticFoam"],
  },
  LadyoftheSea: {
    key: "LadyoftheSea",
    alwaysEnabled: true,
    name: "Lady of the Sea",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LadyoftheSea.webp",
    details: `<span class="description">Summon a Tidestorm to deal <span class="param">7.60%/9.12%/10.64%/12.16%/13.68%</span> Aero DMG ten times and <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Aero DMG one time to enemies.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "LadyoftheSeaTidestorm",
        label: "Tidestorm DMG",
        description: `Summon a Tidestorm to deal 9.12%/12.16%/13.68% Aero DMG ten times and 109.44%/127.68%/145.92%/164.16% Aero DMG one time to enemies.`,
        talents: {
          "1": "7.60%*10 + 91.20%",
          "2": "9.12%*10 + 109.44%",
          "3": "10.64%*10 + 127.68%",
          "4": "12.16%*10 + 145.92%",
          "5": "13.68%*10 + 164.16%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["CrownofValor"],
  },
  LaGuardia: {
    key: "LaGuardia",
    name: "La Guardia",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LaGuardia.webp",
    details: `<span class="description">Transform into La Guardia and attack nearby targets, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Physical DMG.
    Hold the Echo Skill to maintain the Echo form for a while to slash enemies and cast a ranged attack forward. The slash deals <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Physical DMG, and the ranged attack deals <span class="param">9.93%/11.92%/13.90%/15.89%/17.87%</span> Physical DMG up to <span class="param">15</span> times.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "MidnightVeil", "FlamingClawprint"],
  },
  LampylumenMyriad: {
    key: "LampylumenMyriad",
    name: "Lampylumen Myriad",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LampylumenMyriad.webp",
    details: `<span class="description">Transform into Lampylumen Myriad. Perform up to 3 consecutive attacks.
    Unleash a freezing shock by performing consecutive forward strikes, with the initial two strikes inflicting <span class="param">125.10%/143.87%/162.63%/181.40%/200.16%</span> and <span class="param">125.10%/143.87%/162.63%/181.40%/200.16%</span> Glacio DMG respectively, and the final strike dealing <span class="param">166.80%/191.82%/216.84%/241.86%/266.88%</span> Glacio DMG. Enemies will be frozen on hit.
    Each shock increases the current character's Glacio DMG by <span class="param">4.00%</span> and Resonance Skill DMG dealt by <span class="param">4.00%</span> for <span class="param">15</span>s, stacking up to 3 times
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.04,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.04,
      },
    ],
    hasStacks: true,
    minStacks: 0,
    maxStacks: 3,
    actions: [
      {
        key: "LampylumenMyriadAttacks",
        label: "Transform Attacks DMG",
        description: `Transform into Lampylumen Myriad. Perform up to 3 consecutive attacks.

        Unleash a freezing shock by performing consecutive forward strikes, with the initial two strikes inflicting <span class="param">125.10%/143.87%/162.63%/181.40%/200.16%</span> and <span class="param">125.10%/143.87%/162.63%/181.40%/200.16%</span> Glacio DMG respectively, and the final strike dealing <span class="param">166.80%/191.82%/216.84%/241.86%/266.88%</span> Glacio DMG. Enemies will be frozen on hit.`,
        talents: {
          "1": "125.10%*2 + 166.80%",
          "2": "143.87%*2 + 191.82%",
          "3": "162.63%*2 + 216.84%",
          "4": "181.40%*2 + 241.86%",
          "5": "200.16%*2 + 266.88%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["FreezingFrost"],
  },
  LavaLarva: {
    key: "LavaLarva",
    name: "Lava Larva",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LavaLarva.webp",
    details: `<span class="description">Summon a Lava Larva that continuously attacks enemies, dealing <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Fusion DMG with each hit. The Lava Larva disappears when the summoner is switched out or moves too far away.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LingeringTunes", "MoltenRift"],
  },
  Lightcrusher: {
    key: "Lightcrusher",
    name: "Lightcrusher",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Lightcrusher.webp",
    details: `<span class="description">Lunge forward as a Lightcrusher, dealing <span class="param">84.60%/97.29%/109.98%/122.67%/135.36%</span> Spectro DMG. Generate <span class="param">6</span> Ablucence on hit. Each Ablucence explosion deals <span class="param">9.40%/10.81%/12.22%/13.63%/15.04%</span> Spectro DMG.
    Hold the Echo Skill to stay in the Lightcrusher form, which allows you to leap up and pounce forward in the air for a short distance.
    Cooldown: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "LightcrusherLunge",
        label: "Lunge DMG",
        description: `Lunge forward as a Lightcrusher, dealing <span class="param">84.60%/97.29%/109.98%/122.67%/135.36%</span> Spectro DMG. Generate <span class="param">6</span> Ablucence on hit.`,
        talents: {
          "1": "84.60%",
          "2": "97.29%",
          "3": "109.98%",
          "4": "122.67%",
          "5": "135.36%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "LightcrusherAblucence",
        label: "Ablucence DMG",
        description: `Each Ablucence explosion deals <span class="param">9.40%/10.81%/12.22%/13.63%/15.04%</span> Spectro DMG.`,
        talents: {
          "1": "9.40%*6",
          "2": "10.81%*6",
          "3": "12.22%*6",
          "4": "13.63%*6",
          "5": "15.04%*6",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["CelestialLight"],
  },
  LionessofGlory: {
    key: "LionessofGlory",
    alwaysEnabled: true,
    name: "Lioness of Glory",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LionessofGlory.webp",
    details: `<span class="description">Summon the Halberd of Glory to crush an area, dealing <span class="param">45.60%/54.72%/63.84%/72.96%/82.08%</span> Fusion DMG to nearby targets, and then blast off after a short delay, dealing <span class="param">106.40%/127.68%/148.96%/170.24%/191.52%</span> Fusion DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "LionessofGloryBlastDMG",
        label: "Blast DMG",
        description: `After a short delay, dealing 127.68%/148.96%/170.24%/191.52% Fusion DMG`,
        talents: {
          "1": "106.40%",
          "2": "127.68%",
          "3": "148.96%",
          "4": "170.24%",
          "5": "191.52%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "LionessofGloryCrashDMG",
        label: "Crash DMG",
        description: `Summon the Halberd of Glory to crush an area, dealing 54.72%/63.84%/72.96%/82.08% Fusion DMG to nearby targets`,
        talents: {
          "1": "45.60%",
          "2": "54.72%",
          "3": "63.84%",
          "4": "72.96%",
          "5": "82.08%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["FlamingClawprint"],
  },
  Lorelei: {
    key: "Lorelei",
    alwaysEnabled: true,
    name: "Lorelei",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Lorelei.webp",
    details: `<span class="description">Transform into Lorelei and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Havoc DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "LoreleiDMG",
        label: "Lorelei DMG",
        description: `Transform into Lorelei and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Havoc DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["MidnightVeil"],
  },
  LottieLost: {
    key: "LottieLost",
    name: "Lottie Lost",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LottieLost.webp",
    details: `<span class="description">Summon a Lottie Lost to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Spectro DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "FrostyResolve"],
  },
  LumiscaleConstruct: {
    key: "LumiscaleConstruct",
    name: "Lumiscale Construct",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/LumiscaleConstruct.webp",
    details: `<span class="description">Transform into a Lumiscale Construct and enter a Parry Stance. If you are not attacked during the Parry Stance, slash to deal <span class="param">346.00%/397.90%/449.80%/501.70%/553.60%</span> Glacio DMG when the stance finishes. If attacked, counterattack instantly, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG. When hit with a Special Skill attack while in the Parry Stance, break the Special Skill and counterattack, dealing 553.60%+276.80% Glacio DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "LumiscaleConstructSlash",
        label: "Slash DMG",
        description: `Transform into a Lumiscale Construct and enter a Parry Stance. If you are not attacked during the Parry Stance, slash to deal <span class="param">346.00%/397.90%/449.80%/501.70%/553.60%</span> Glacio DMG when the stance finishes.`,
        talents: {
          "1": "346.00%",
          "2": "397.90%",
          "3": "449.80%",
          "4": "501.70%",
          "5": "553.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "LumiscaleConstructCounter",
        label: "Counter Attack DMG",
        description: `If attacked, counterattack instantly, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG.`,
        talents: {
          "1": "346.00%+173.00%",
          "2": "397.90%+198.95%",
          "3": "449.80%+224.90%",
          "4": "501.70%+250.85%",
          "5": "553.60%+276.80%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "LumiscaleConstructSkillCounter",
        label: "Skill Counter Attack DMG",
        description: `When hit with a <color=highlight>Special Skill attack while in the Parry Stance, break the <color=highlight>Special Skill and counterattack, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG.`,
        talents: {
          "1": "346.00%+173.00%",
          "2": "397.90%+198.95%",
          "3": "449.80%+224.90%",
          "4": "501.70%+250.85%",
          "5": "553.60%+276.80%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["VoidThunder", "FreezingFrost"],
  },
  MechAbomination: {
    key: "MechAbomination",
    name: "Mech Abomination",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/MechAbomination.webp",
    details: `<span class="description">Strike enemies in front, dealing <span class="param">30.40%/34.96%/39.52%/44.08%/48.64%</span> Electro DMG, and summon Mech Waste to attack. Mech Waste deals <span class="param">200.00%/230.00%/260.00%/290.00%/320.00%</span> Electro DMG on hit and explodes after a while, dealing <span class="param">100.00%/115.00%/130.00%/145.00%/160.00%</span> Electro DMG.
    After casting this Echo Skill, increase the current character's ATK by <span class="param">12.00%</span> for <span class="param">15</span>s.
    Damage dealt by Mech Waste equals to the Resonator's Outro Skill DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "MechAbominationStrike",
        label: "Strike DMG",
        description: `Strike enemies in front, dealing <span class="param">30.40%/34.96%/39.52%/44.08%/48.64%</span> Electro DMG.`,
        talents: {
          "1": "30.40%",
          "2": "34.96%",
          "3": "39.52%",
          "4": "44.08%",
          "5": "48.64%",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "MechAbominationMechWaste",
        label: "Mech Waste DMG",
        description: `Summon Mech Waste to attack. Mech Waste deals <span class="param">200.00%/230.00%/260.00%/290.00%/320.00%</span> Electro DMG on hit.`,
        talents: {
          "1": "200.00%",
          "2": "230.00%",
          "3": "260.00%",
          "4": "290.00%",
          "5": "320.00%",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "MechAbominationMechWasteExplosion",
        label: "Mech Waste Explosion DMG",
        description: `Mech Waste explodes after a while, dealing <span class="param">100.00%/115.00%/130.00%/145.00%/160.00%</span> Electro DMG.`,
        talents: {
          "1": "100.00%",
          "2": "115.00%",
          "3": "130.00%",
          "4": "145.00%",
          "5": "160.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["LingeringTunes"],
  },
  MiningDrone: {
    key: "MiningDrone",
    name: "Mining Drone",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/MiningDrone.webp",
    details: `<span class="description">Transform into a Mining Drone to attack enemies, dealing <span class="param">57.00%/68.40%/79.80%/91.20%/102.60%</span> Havoc DMG twice.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["HaloofStarryRadiance", "RiteofGildedRevelation", "SoundofTrueName", "ReelofSplicedMemories"],
  },
  MiningReindeer: {
    key: "MiningReindeer",
    name: "Mining Reindeer",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/MiningReindeer.webp",
    details: `<span class="description">Summon a Mining Reindeer to launch a charged attack at enemies, dealing <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Electro DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "FloraReindeerSummonDMG",
        label: "Summon DMG",
        description: `Summon a Mining Reindeer to launch a charged attack at enemies, dealing <span class="Highlight">158.40%/184.80%/211.20%/237.60%</span> Electro DMG.`,
        talents: {
          "1": "132.00%",
          "2": "158.40%",
          "3": "184.80%",
          "4": "211.20%",
          "5": "237.60%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["PactofNeonlightLeap", "ReelofSplicedMemories"],
  },
  MourningAix: {
    key: "MourningAix",
    name: "Mourning Aix",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/MourningAix.webp",
    details: `<span class="description">Transform into Mourning Aix and perform 2 consecutive claw attacks, each attack dealing <span class="param">98.40%/113.16%/127.92%/142.68%/157.44%</span> and <span class="param">147.60%/169.74%/191.88%/214.02%/236.16%</span> Spectro DMG respectively.
    After the transformation, increase current character's Spectro DMG by <span class="param">12.00%</span> and Resonance Liberation DMG by <span class="param">12.00%</span> for <span class="param">15</span>s
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "MourningAixClaw",
        label: "Claw DMG",
        description: `Transform into Mourning Aix and perform 2 consecutive claw attacks, each attack dealing <span class="param">98.40%/113.16%/127.92%/142.68%/157.44%</span> and <span class="param">147.60%/169.74%/191.88%/214.02%/236.16%</span> Spectro DMG respectively.`,
        talents: {
          "1": "98.40% + 147.60%",
          "2": "113.16% + 169.74%",
          "3": "127.92% + 191.88%",
          "4": "142.68% + 214.02%",
          "5": "157.44% + 236.16%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["CelestialLight"],
  },
  MyriadSnareRustfireChassis: {
    key: "MyriadSnareRustfireChassis",
    alwaysEnabled: true,
    name: "Myriad Snare: Rustfire Chassis",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/MyriadSnareRustfireChassis.webp",
    details: `<span class="description">Summon Myriad Snare: Rustfire Chassis, dealing Fusion DMG equal to <span class="param">5.67%/6.80%/7.93%/9.07%/10.20%</span> of the Max HP on initial impact. During its duration, it repeatedly crushes enemies along its path up to <span class="param">19</span> times, dealing Fusion DMG equal to <span class="param">0.20%/0.24%/0.29%/0.33%/0.37%</span> of the Max HP each time.
    Resonators with this Echo equipped in the main slot gain <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "MyriadSnareRustfireChassisSummonDMG",
        label: "Summon DMG",
        description: `Summon Myriad Snare: Rustfire Chassis, dealing Fusion DMG equal to 6.80%/7.93%/9.07%/10.20% of the Max HP on initial impact. During its duration, it repeatedly crushes enemies along its path up to 19 times, dealing Fusion DMG equal to 0.24%/0.29%/0.33%/0.37% of the Max HP each time.`,
        talents: {
          "1": "5.67%+0.20%*19",
          "2": "6.80%+0.24%*19",
          "3": "7.93%+0.29%*19",
          "4": "9.07%+0.33%*19",
          "5": "10.20%+0.37%*19",
        },
        type: "Echo",
        element: "Fusion",
        attribute: "hp",
      },
    ],
    sets: ["HeartofEvilsPurge", "LampofNetherRoad"],
  },
  NamelessExplorer: {
    key: "NamelessExplorer",
    alwaysEnabled: true,
    name: "Nameless Explorer",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NamelessExplorer.webp",
    details: `<span class="description">Summon Nameless Explorer to attack enemies along its path, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Aero DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">20.00%</span> Echo Skill DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "EchoDMGBonus",
        modifierValue: 0.2,
      },
    ],
    actions: [
      {
        key: "NamelessExplorerAttacksDMG",
        label: "Attack DMG",
        description: `Summon Nameless Explorer to attack enemies along its path, dealing 182.40%/212.80%/243.20%/273.60% Aero DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["SoundofTrueName", "ReelofSplicedMemories"],
  },
  NightmareAeroPredator: {
    key: "NightmareAeroPredator",
    name: "Nightmare: Aero Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareAeroPredator.webp",
    details: `<span class="description">Summon an Aero Predator that throws a dart forward. The dart will bounce between enemies up to three times, dealing <span class="param">18.00%/20.70%/23.40%/26.10%/28.80%</span> Aero DMG each time it hits.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "NightmareAeroPredatorDart",
        label: "Dart DMG",
        description: `Summon an Aero Predator that throws a dart forward. The dart will bounce between enemies up to three times, dealing <span class="param">18.00%/20.70%/23.40%/26.10%/28.80%</span> Aero DMG each time it hits.`,
        talents: {
          "1": "18.00%*3",
          "2": "20.70%*3",
          "3": "23.40%*3",
          "4": "26.10%*3",
          "5": "28.80%*3",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["CrownofValor"],
  },
  NightmareBabyRoseshroom: {
    key: "NightmareBabyRoseshroom",
    name: "Nightmare: Baby Roseshroom",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareBabyRoseshroom.webp",
    details: `<span class="description">Summon a Baby Roseshroom that fires a laser, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Havoc DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamewingsShadow"],
  },
  NightmareBabyViridblazeSaurian: {
    key: "NightmareBabyViridblazeSaurian",
    name: "Nightmare: Baby Viridblaze Saurian",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareBabyViridblazeSaurian.webp",
    details: `<span class="description">Transform into Baby Viridblaze Saurian to rest in place, and slowly restore HP.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamewingsShadow"],
  },
  NightmareChirpuff: {
    key: "NightmareChirpuff",
    name: "Nightmare: Chirpuff",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareChirpuff.webp",
    details: `<span class="description">Summon a Chirpuff that self-inflates and blasts a powerful gust of wind forward <span class="param">3</span> times. Each blast inflicts <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Aero DMG and pushes enemies backwards.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LawofHarmony"],
  },
  NightmareCrownless: {
    key: "NightmareCrownless",
    alwaysEnabled: true,
    name: "Nightmare: Crownless",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareCrownless.webp",
    details: `<span class="description">Transform into Nightmare: Crownless and attack enemies in front, dealing <span class="param">147.00%/176.40%/205.80%/235.20%/264.60%</span> Havoc DMG. The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    This skill has <span class="param">3</span> initial charges, replenished once every <span class="param">12</span>s, max <span class="param">3</span> charges. When Nightmare: Crownless hits a target, DMG dealt by this skill is increased by <span class="param">20.00%</span>. This effect lasts for <span class="param">2</span>s and does not stack.
    CD: 12s.</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareCrownlessAttackDMG",
        label: "Nightmare Crownless Attack DMG",
        description: `Transform into Nightmare: Crownless and attack enemies in front, dealing <span class="param">147.00%/176.40%/205.80%/235.20%/264.60%</span> Havoc DMG.`,
        talents: {
          "1": "147.00%",
          "2": "176.40%",
          "3": "205.80%",
          "4": "235.20%",
          "5": "264.60%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  NightmareCyanFeatheredHeron: {
    key: "NightmareCyanFeatheredHeron",
    name: "Nightmare: Cyan-Feathered Heron",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareCyanFeatheredHeron.webp",
    details: `<span class="description">Transform into Cyan-Feathered Heron and charge at the enemies, dealing <span class="param">148.00%/170.20%/192.40%/214.60%/236.80%</span> Aero DMG; This Echo Skill interrupts enemy Special Skills upon dealing damage.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "NightmareCyanFeatheredHeronCharge",
        label: "Charge DMG",
        description: `Transform into Cyan-Feathered Heron and charge at the enemies, dealing <span class="param">148.00%/170.20%/192.40%/214.60%/236.80%</span> Aero DMG`,
        talents: {
          "1": "148.00%",
          "2": "170.20%",
          "3": "192.40%",
          "4": "214.60%",
          "5": "236.80%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["LawofHarmony"],
  },
  NightmareDwarfCassowary: {
    key: "NightmareDwarfCassowary",
    name: "Nightmare: Dwarf Cassowary",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareDwarfCassowary.webp",
    details: `<span class="description">Summon a Dwarf Cassowary that tracks and attacks the enemy, dealing <span class="param">24.00%/27.60%/31.20%/34.80%/38.40%</span> Physical DMG <span class="param">3</span> time(s).
    Cooldown: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["ThreadofSeveredFate"],
  },
  NightmareElectroPredator: {
    key: "NightmareElectroPredator",
    name: "Nightmare: Electro Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareElectroPredator.webp",
    details: `<span class="description">Summon an Electro Predator to shoot the enemy 5 times. The first 4 shots deals <span class="param">10.80%/12.42%/14.04%/15.66%/17.28%</span> Electro DMG, and the last deals <span class="param">28.80%/33.12%/37.44%/41.76%/46.08%</span> Electro DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "NightmareElectroPredatorShoot",
        label: "Shoot DMG",
        description: `Summon an Electro Predator to shoot the enemy 5 times. The first 4 shots deals <span class="param">10.80%/12.42%/14.04%/15.66%/17.28%</span> Electro DMG, and the last deals <span class="param">28.80%/33.12%/37.44%/41.76%/46.08%</span> Electro DMG.`,
        talents: {
          "1": "10.80%*4 + 28.80%",
          "2": "12.42%*4 + 33.12%",
          "3": "14.04%*4 + 37.44%",
          "4": "15.66%*4 + 41.76%",
          "5": "17.28%*4 + 46.08%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["CrownofValor"],
  },
  NightmareFeilianBeringal: {
    key: "NightmareFeilianBeringal",
    alwaysEnabled: true,
    name: "Nightmare: Feilian Beringal",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareFeilianBeringal.webp",
    details: `<span class="description">Summon a Nightmare: Feilian Beringal to attack enemies, dealing <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Aero DMG. The remaining Whirlwind Beam will continuously attack surrounding enemies up to 5 times, each dealing <span class="param">12.16%/14.59%/17.02%/19.46%/21.89%</span> Aero DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareFeilianAttackDMG",
        label: "Nightmare Feilian Attack DMG",
        description: `Summon a Nightmare: Feilian Beringal to attack enemies, dealing <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Aero DMG.`,
        talents: {
          "1": "91.20%",
          "2": "109.44%",
          "3": "127.68%",
          "4": "145.92%",
          "5": "164.16%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "NightmareFeilianWhirlwindDMG",
        label: "Nightmare Feilian Whirlwind DMG",
        description: `The remaining Whirlwind Beam will continuously attack surrounding enemies up to 5 times, each dealing <span class="param">12.16%/14.59%/17.02%/19.46%/21.89%</span> Aero DMG.`,
        talents: {
          "1": "12.16%*5",
          "2": "14.59%*5",
          "3": "17.02%*5",
          "4": "19.46%*5",
          "5": "21.89%*5",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["SierraGale"],
  },
  NightmareGlacioPredator: {
    key: "NightmareGlacioPredator",
    name: "Nightmare: Glacio Predator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareGlacioPredator.webp",
    details: `<span class="description">Summon a Glacio Predator that throws an ice spear, dealing <span class="param">28.80%/33.12%/37.44%/41.76%/46.08%</span> Glacio DMG on hit. Deal <span class="param">2.88%/3.31%/3.74%/4.18%/4.61%</span> Glacio DMG up to 10 times during the charging time, and <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Glacio DMG when the spear explodes.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["DreamoftheLost"],
  },
  NightmareGulpuff: {
    key: "NightmareGulpuff",
    name: "Nightmare: Gulpuff",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareGulpuff.webp",
    details: `<span class="description">Summon a Gulpuff that blows bubbles <span class="param">5</span> times, each time dealing <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LawofHarmony"],
  },
  NightmareHavocWarrior: {
    key: "NightmareHavocWarrior",
    name: "Nightmare: Havoc Warrior",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareHavocWarrior.webp",
    details: `<span class="description">Transform into Havoc Warrior to attack up to 3 times, dealing <span class="param">107.33%/123.43%/139.53%/155.63%/171.73%</span> Havoc DMG each time.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["DreamoftheLost"],
  },
  NightmareHecate: {
    key: "NightmareHecate",
    alwaysEnabled: true,
    name: "Nightmare: Hecate",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareHecate.webp",
    details: `<span class="description">Transform into Nightmare: Hecate. Leap up and smash down, dealing 3 stages of damage, each dealing Havoc DMG equal to <span class="param">84.66%/101.59%/118.52%/135.46%/152.39%</span> of her ATK.
    The Resonator with the Echo equipped in the main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">20.00%</span> Echo Skill DMG Bonus.
    CD: <span class="param">25</span>s</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "EchoDMGBonus",
        modifierValue: 0.2,
      },
    ],
    actions: [
      {
        key: "NightmareHecateSmashDMG",
        label: "Nightmare: Hecate DMG",
        description: `Transform into Nightmare: Hecate. Leap up and smash down, dealing 3 stages of damage, each dealing Havoc DMG equal to 101.59%/118.52%/135.46%/152.39% of her ATK.`,
        talents: {
          "1": "84.66%*3",
          "2": "101.59%*3",
          "3": "118.52%*3",
          "4": "135.46%*3",
          "5": "152.39%*3",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["DreamoftheLost"],
  },
  NightmareImpermanenceHeron: {
    key: "NightmareImpermanenceHeron",
    alwaysEnabled: true,
    name: "Nightmare: Impermanence Heron",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareImpermanenceHeron.webp",
    details: `<span class="description">Transform into Nightmare: Impermanence Heron and deliver up to 10 consecutive strikes to surrounding enemies, each dealing <span class="param">22.50%/27.00%/31.50%/36.00%/40.50%</span> Havoc DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ImperStrikeDMG",
        label: "Strike DMG",
        description: `Transform into Nightmare: Impermanence Heron and deliver up to 10 consecutive strikes to surrounding enemies, each dealing <span class="param">22.50%/27.00%/31.50%/36.00%/40.50%</span> Havoc DMG.`,
        talents: {
          "1": "22.50%*10",
          "2": "27.00%*10",
          "3": "31.50%*10",
          "4": "36.00%*10",
          "5": "40.50%*10",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["MidnightVeil"],
  },
  NightmareInfernoRider: {
    key: "NightmareInfernoRider",
    alwaysEnabled: true,
    name: "Nightmare: Inferno Rider",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareInfernoRider.webp",
    details: `<span class="description">Transform into Nightmare: Inferno Rider and jump to attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Fusion DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Resonance Skill DMG Bonus.
    Hold Echo Skill to transform into Nightmare: Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal <span class="param">157.50%/189.00%/220.50%/252.00%/283.50%</span> Fusion DMG to enemies in front.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareInfernoRiderJumpDMG",
        label: "Nightmare Inferno Rider Jump DMG",
        description: `Transform into Nightmare: Inferno Rider and jump to attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Fusion DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "NightmareInfernoRiderRidingDMG",
        label: "Nightmare Inferno Rider Riding DMG",
        description: `Hold Echo Skill to transform into Nightmare: Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal <span class="param">157.50%/189.00%/220.50%/252.00%/283.50%</span> Fusion DMG to enemies in front.`,
        talents: {
          "1": "157.50%",
          "2": "189.00%",
          "3": "220.50%",
          "4": "252.00%",
          "5": "283.50%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["MoltenRift"],
  },
  NightmareKelpie: {
    key: "NightmareKelpie",
    alwaysEnabled: true,
    name: "Nightmare: Kelpie",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareKelpie.webp",
    details: `<span class="description">Transform into Nightmare: Kelpie to attack nearby targets, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Glacio DMG Bonus and <span class="param">12.00%</span> Aero DMG Bonus. Switching out the Resonator with Outro Skill summons Nightmare: Kelpie to deal <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Aero DMG.
    CD: <span class="param">25</span>s</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareKelpieAttackDMG",
        label: "Attack DMG",
        description: `Transform into Nightmare: Kelpie to attack nearby targets, dealing 270.00%/315.00%/360.00%/405.00% Glacio DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "NightmareKelpieOutroDMG",
        label: "Outro DMG",
        description: `Switching out the Resonator with Outro Skill summons Nightmares: Kelpie to deal 270.00%/315.00%/360.00%/405.00% Aero DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["GustsofWelkin", "WindwardPilgrimage"],
  },
  NightmareLampylumenMyriad: {
    key: "NightmareLampylumenMyriad",
    alwaysEnabled: true,
    name: "Nightmare: Lampylumen Myriad",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareLampylumenMyriad.webp",
    details: `<span class="description">Summon Nightmare: Lampylumen Myriad and attack surrounding enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Glacio DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Glacio DMG Bonus and deals <span class="param">30.00%</span> more Coordinated Attack DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
      {
        modifier: "CoordinatedDMGBonus",
        modifierValue: 0.3,
      },
    ],
    actions: [
      {
        key: "NightmareLampylumenMyriadDMG",
        label: "Nightmare: Lampylumen Myriad DMG",
        description: `Summon a Nightmare: Lampylumen Myriad and attack nearby enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Glacio DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["FrostyResolve", "EmpyreanAnthem"],
  },
  NightmareMourningAix: {
    key: "NightmareMourningAix",
    alwaysEnabled: true,
    name: "Nightmare: Mourning Aix",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareMourningAix.webp",
    details: `<span class="description">Summon a Nightmare: Mourning Aix to attack surrounding enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Spectro DMG. DMG dealt to enemies inflicted by Spectro Frazzle is increased by <span class="param">100.00%</span>.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Spectro DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareMourningAixAttackDMG",
        label: "Nightmare Mourning Aix Attack DMG",
        description: `Summon a Nightmare: Mourning Aix to attack surrounding enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Spectro DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "NightmareMourningAixBuffedAttackDMG",
        label: "Nightmare Mourning Aix Buffed Attack DMG",
        description: `DMG dealt to enemies inflicted by Spectro Frazzle is increased by <span class="param">100.00%</span>.`,
        talents: {
          "1": "304.00%",
          "2": "364.80%",
          "3": "425.60%",
          "4": "486.40%",
          "5": "547.20%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["EternalRadiance"],
  },
  NightmareRoseshroom: {
    key: "NightmareRoseshroom",
    name: "Nightmare: Roseshroom",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareRoseshroom.webp",
    details: `<span class="description">Summon a Roseshroom that fires a laser, dealing <span class="param">35.67%/41.02%/46.37%/51.72%/57.07%</span> Havoc DMG up to <span class="param">3</span> times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["ThreadofSeveredFate"],
  },
  NightmareTambourinist: {
    key: "NightmareTambourinist",
    name: "Nightmare: Tambourinist",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareTambourinist.webp",
    details: `<span class="description">Summon a Tambourinist that plays out Melodies of Annihilation. Any Resonator on the team gains the following effect for 10s upon obtaining a Melody of Annihilation: When the Resonator hits a target, the Tambourinist deals <span class="param">9.00%/10.35%/11.70%/13.05%/14.40%</span> Havoc DMG to the target, up to 10 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["DreamoftheLost"],
  },
  NightmareTempestMephis: {
    key: "NightmareTempestMephis",
    alwaysEnabled: true,
    name: "Nightmare: Tempest Mephis",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareTempestMephis.webp",
    details: `<span class="description">Transform into Nightmare: Tempest Mephis and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Resonance Skill DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareTempestMephisDMG",
        label: "Nightmare: Tempest Mephis DMG",
        description: `Transform into Nightmare: Tempest Mephis and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder", "EmpyreanAnthem"],
  },
  NightmareThunderingMephis: {
    key: "NightmareThunderingMephis",
    alwaysEnabled: true,
    name: "Nightmare: Thundering Mephis",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareThunderingMephis.webp",
    details: `<span class="description">Transform into Nightmare: Thundering Mephis and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareThunderingMephisAttackDMG",
        label: "Nightmare Thundering Mephis Attack DMG",
        description: `Transform into Nightmare: Thundering Mephis and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder"],
  },
  NightmareTickTack: {
    key: "NightmareTickTack",
    name: "Nightmare: Tick Tack",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareTickTack.webp",
    details: `<span class="description">Summon a Tick Tack that charges and bites the enemy. The charge from Tick Tack will deal <span class="param">42.80%/49.22%/55.64%/62.06%/68.48%</span> Havoc DMG to the enemy, and the bite will deal <span class="param">64.20%/73.83%/83.46%/93.09%/102.72%</span> Havoc DMG to the enemy. Reduces enemy Vibration Strength by up to <span class="param">5.00%</span> during <span class="param">5</span>s.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["ThreadofSeveredFate"],
  },
  NightmareVioletFeatheredHeron: {
    key: "NightmareVioletFeatheredHeron",
    name: "Nightmare: Violet-Feathered Heron",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareVioletFeatheredHeron.webp",
    details: `<span class="description">Transform into Violet-Feathered Heron and enter a Parry Stance. Counterattack when the Parry stance is over, dealing <span class="param">180.00%/207.00%/234.00%/261.00%/288.00%</span> Electro DMG. If attacked during Parry Stance, you can counterattack in advance and additionally recover <span class="param">5</span> Concerto Energy.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "NightmareVioletFeatheredHeronParry",
        label: "Parry DMG",
        description: `Transform into Violet-Feathered Heron and enter a Parry Stance. Counterattack when the Parry stance is over, dealing <span class="param">180.00%/207.00%/234.00%/261.00%/288.00%</span> Electro DMG.`,
        talents: {
          "1": "180.00%",
          "2": "207.00%",
          "3": "234.00%",
          "4": "261.00%",
          "5": "288.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["CrownofValor"],
  },
  NightmareViridblazeSaurian: {
    key: "NightmareViridblazeSaurian",
    name: "Nightmare: Viridblaze Saurian",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NightmareViridblazeSaurian.webp",
    details: `<span class="description">Summon a Viridblaze Saurian to continuously spit fire, dealing <span class="param">10.70%/12.31%/13.91%/15.52%/17.12%</span> Fusion DMG 10 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamewingsShadow"],
  },
  NimbusWraith: {
    key: "NimbusWraith",
    name: "Nimbus Wraith",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NimbusWraith.webp",
    details: `<span class="description">Summon a Nimbus Wraith that restores the active Resonator's HP by <span class="param">1.50%/1.80%/2.10%/2.40%/2.70%</span> of their Max HP, up to 4 times.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EmpyreanAnthem", "MidnightVeil", "FlamewingsShadow"],
  },
  NocturnusKnight: {
    key: "NocturnusKnight",
    name: "Nocturnus Knight",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/NocturnusKnight.webp",
    details: `<span class="description">Transform into Nocturnus Knight and strike enemies in front of you from the air, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Havoc DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EmpyreanAnthem"],
  },
  PhantomCapitaneus: {
    key: "PhantomCapitaneus",
    name: "Phantom: Capitaneus",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_32033_1_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Summon a Capitaneus to jump up and smash enemies, dealing <span class="param">66.00%/79.20%/92.40%/105.60%/118.80%</span> Spectro DMG. This attack generates 4 extra Merciless Judgements, each dealing <span class="param">33.00%/39.60%/46.20%/52.80%/59.40%</span> Spectro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Spectro DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CapitaneusDMG",
        label: "Capitaneus DMG",
        description: `Summon a Capitaneus to jump up and smash enemies, dealing 79.20%/92.40%/105.60%/118.80% Spectro DMG. This attack generates 4 extra Merciless Judgements, each dealing 39.60%/46.20%/52.80%/59.40% Spectro DMG.`,
        talents: {
          "1": "66.00% + 33.00%*4",
          "2": "79.20% + 39.60%*4",
          "3": "92.40% + 46.20%*4",
          "4": "105.60% + 52.80%*4",
          "5": "118.80% + 59.40%*4",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["GustsofWelkin", "EternalRadiance", "WindwardPilgrimage"],
  },
  PhantomChestMimic: {
    key: "PhantomChestMimic",
    name: "Phantom: Chest Mimic",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31048_UI.webp",
    details: `<span class="description">Summon a Chest Mimic to attack enemies with 3 consecutive strikes, each dealing <span class="param">35.66%/42.79%/49.92%/57.06%/64.19%</span> Spectro DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EmpyreanAnthem", "FrostyResolve"],
  },
  PhantomChopChop: {
    key: "PhantomChopChop",
    name: "Phantom: Chop Chop",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32028_UI.webp",
    details: `<span class="description">Summon a Chop Chop to perform a series of consecutive attacks. The first 6 strikes each deal <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Fusion DMG and finishing strike deals <span class="param">42.80%/51.36%/59.92%/68.48%/77.04%</span> Fusion DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TidebreakingCourage", "EmpyreanAnthem", "DreamoftheLost"],
  },
  PhantomClangBang: {
    key: "PhantomClangBang",
    name: "Phantom: Clang Bang",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1015_UI.webp",
    details: `<span class="description">Summon a Clang Bang that follows the enemy and eventually self-combusts, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  PhantomCrownless: {
    key: "PhantomCrownless",
    name: "Phantom: Crownless",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_9991_UI.webp",
    details: `<span class="description">Transform into Crownless and perform up to 4 consecutive attacks. The first 2 attacks deal <span class="param">83.80%/96.37%/108.94%/121.51%/134.08%</span> Havoc DMG each, the 3rd attack deals <span class="param">62.85%/72.28%/81.71%/91.13%/100.56%</span> Havoc DMG 2 times, and the 4th attack deals <span class="param">41.90%/48.19%/54.47%/60.76%/67.04%</span> Havoc DMG 3 times.
    After the transformation, increase current character's Havoc DMG by <span class="param">12.00%</span> and Resonance Skill DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CrownlessAttack",
        label: "Attacks DMG",
        description: `Transform into Crownless and perform up to 4 consecutive attacks. The first 2 attacks deal <span class="param">83.80%/96.37%/108.94%/121.51%/134.08%</span> Havoc DMG each, the 3rd attack deals <span class="param">62.85%/72.28%/81.71%/91.13%/100.56%</span> Havoc DMG 2 times, and the 4th attack deals <span class="param">41.90%/48.19%/54.47%/60.76%/67.04%</span> Havoc DMG 3 times.`,
        talents: {
          "1": "83.80%*2 + 62.85%*2 + 41.90%*3",
          "2": "96.37%*2 + 72.28%*2 + 48.19%*3",
          "3": "108.94%*2 + 81.71%*2 + 54.47%*3",
          "4": "121.51%*2 + 91.13%*2 + 60.76%*3",
          "5": "134.08%*2 + 100.56%*2 + 67.04%*3",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  PhantomCuddleWuddle: {
    key: "PhantomCuddleWuddle",
    name: "Phantom: Cuddle Wuddle",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32030_UI.webp",
    details: `<span class="description">Transform into Cuddle Wuddle and attack enemies with 4 strikes dealing <span class="param">26.10%/31.32%/36.54%/41.76%/46.98%</span> Physical DMG and 1 strike dealing <span class="param">69.60%/83.52%/97.44%/111.36%/125.28%</span> Physical DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "FrostyResolve"],
  },
  PhantomDiggyDuggy: {
    key: "PhantomDiggyDuggy",
    name: "Phantom: Diggy Duggy",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31047_UI.webp",
    details: `<span class="description">Transform into Diggy Duggy and jump up into the air to smash onto enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Physical DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EternalRadiance", "TidebreakingCourage"],
  },
  PhantomDreamless: {
    key: "PhantomDreamless",
    name: "Phantom: Dreamless",
    class: "Calamity",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_998_1_UI.webp",
    details: `<span class="description">Transform into Dreamless and perform 6 consecutive strikes. The first <span class="param">5</span> strikes deal <span class="param">33.80%/38.87%/43.94%/49.01%/54.08%</span> Havoc DMG each, and the last strike deal <span class="param">169.00%/194.35%/219.70%/245.05%/270.40%</span> Havoc DMG.
    The DMG of this Echo Skill is increased by <span class="param">50.00%</span> during the first 5s after Rover: Havoc casts Resonance Liberation: Deadening Abyss.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifySpecificTalents: [
          "DreamlessFirstStrikes",
          "DreamlessFinalStrike",
        ],
        modifierValue: 0.5,
        specificCharacters: ["RoverHavocFemale", "RoverHavocMale"],
      },
    ],
    actions: [
      {
        key: "DreamlessFirstStrikes",
        label: "Strikes DMG",
        description: `Transform into Dreamless and perform 6 consecutive strikes. The first 5 strikes deal <span class="param">33.80%/38.87%/43.94%/49.01%/54.08%</span> Havoc DMG each`,
        talents: {
          "1": "33.80%*5",
          "2": "38.87%*5",
          "3": "43.94%*5",
          "4": "49.01%*5",
          "5": "54.08%*5",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "DreamlessFinalStrike",
        label: "Final Strike DMG",
        description: `The last strike deals <span class="param">169.00%/194.35%/219.70%/245.05%/270.40%</span> Havoc DMG.`,
        talents: {
          "1": "169.00%",
          "2": "194.35%",
          "3": "219.70%",
          "4": "245.05%",
          "5": "270.40%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  PhantomFaeIgnis: {
    key: "PhantomFaeIgnis",
    name: "Phantom: Fae Ignis",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31043_UI.webp",
    details: `<span class="description">Summon a Fae Ignis to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Havoc DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["MidnightVeil", "EternalRadiance", "DreamoftheLost"],
  },
  PhantomFallacyOfNoReturn: {
    key: "PhantomFallacyOfNoReturn",
    name: "Phantom: Fallacy of No Return",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_350_UI.webp",
    details: `<span class="description">Activate the Echo Skill to summon a fraction of the Fallacy of No Return's power and deal a blast to the surrounding area, inflicting Spectro DMG equal to <span class="param">9.91%/11.40%/12.88%/14.37%/15.86%</span> of max HP, after which the Resonator gains 10% bonus Energy Regen and all team members 10% bonus ATK for <span class="param">20</span>s.
    Hold Echo Skill to unleash a series of flurry assaults at the cost of STA, each dealing Spectro DMG equal to <span class="param">0.99%/1.14%/1.29%/1.44%/1.58%</span> of max HP; Release to end the assail in a powerful blow, dealing Spectro DMG equal to <span class="param">12.39%/14.25%/16.11%/17.97%/19.82%</span> of max HP.
    CD: 20s</span>`,
    modifiers: [
      {
        modifier: "EnergyRegen",
        modifierValue: 0.1,
      },
      {
        modifier: "ATK",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "FallacyOfNoReturnDiffraction",
        label: "Blast DMG",
        description: `Activate the Echo Skill to summon a fraction of the Fallacy of No Return's power and deal a blast to the surrounding area, inflicting Spectro DMG equal to <span class="param">9.91%/11.40%/12.88%/14.37%/15.86%</span> of max HP`,
        talents: {
          "1": "9.91%",
          "2": "11.40%",
          "3": "12.88%",
          "4": "14.37%",
          "5": "15.86%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "FallacyOfNoReturnSoundCorpseDoT",
        label: "Flurry Assault DMG",
        description: `Hold Echo Skill to unleash a series of flurry assaults at the cost of STA, each dealing Spectro DMG equal to <span class="param">0.99%/1.14%/1.29%/1.44%/1.58%</span> of max HP`,
        talents: {
          "1": "0.99%",
          "2": "1.14%",
          "3": "1.29%",
          "4": "1.44%",
          "5": "1.58%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "FallacyOfNoReturnFinalBlow",
        label: "Final Blow DMG",
        description: `Release to end the assail in a powerful blow, dealing Spectro DMG equal to <span class="param">12.39%/14.25%/16.11%/17.97%/19.82%</span> of max HP`,
        talents: {
          "1": "12.39%",
          "2": "14.25%",
          "3": "16.11%",
          "4": "17.97%",
          "5": "19.82%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow"],
  },
  PhantomFeilianBeringal: {
    key: "PhantomFeilianBeringal",
    name: "Phantom: Feilian Beringal",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1009_UI.webp",
    details: `<span class="description">Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. The kick deals <span class="param">144.90%/166.64%/188.37%/210.11%/231.84%</span> Aero DMG, and the follow-up strike deals <span class="param">177.10%/203.67%/230.23%/256.80%/283.36%</span> Aero DMG.
    After the follow-up strike hits, the current character's Aero DMG increases by <span class="param">12.00%</span>, and the Heavy Attack DMG increases by <span class="param">12.00%</span> for <span class="param">15</span>s
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "FeilianBeringalKick",
        label: "Kick DMG",
        description: `Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. The kick deals <span class="param">144.90%/166.64%/188.37%/210.11%/231.84%</span> Aero DMG.`,
        talents: {
          "1": "144.90%",
          "2": "166.64%",
          "3": "188.37%",
          "4": "210.11%",
          "5": "231.84%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "FeilianBeringalFollowUp",
        label: "Follow-Up Strike DMG",
        description: `Transform into Feilian Beringal to perform a powerful kick. If the kick lands on an enemy, immediately perform a follow-up strike. the follow-up strike deals <span class="param">177.10%/203.67%/230.23%/256.80%/283.36%</span> Aero DMG.`,
        talents: {
          "1": "177.10%",
          "2": "203.67%",
          "3": "230.23%",
          "4": "256.80%",
          "5": "283.36%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["SierraGale"],
  },
  PhantomForbiddenBastion: {
    key: "PhantomForbiddenBastion",
    name: "Phantom: Forbidden Bastion",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32068_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Use Echo Skill to summon Forbidden Bastion to bash over enemies, dealing <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Glacio DMG.
    Resonators with this Echo equipped in the main slot gain <span class="param">10.00%</span> Healing Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "HealingBonus",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "ForbiddenBastionBashDMG",
        label: "Bash DMG",
        description: `Use Echo Skill to summon Forbidden Bastion to bash over enemies, dealing 158.40%/184.80%/211.20%/237.60% Glacio DMG.`,
        talents: {
          "1": "132.00%",
          "2": "158.40%",
          "3": "184.80%",
          "4": "211.20%",
          "5": "237.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["SongofFeatheredTrace", "HeartofEvilsPurge", "LampofNetherRoad"],
  },
  PhantomGlommoth: {
    key: "PhantomGlommoth",
    name: "Phantom: Glommoth",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32061_UI.webp",
    details: `<span class="description">Summon a Glommoth to stomp enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Glacio DMG.
    Casting Outro Skill within <span class="param">15</span>s after summoning Glommoth grants <span class="param">12.00%</span> Glacio DMG Bonus to the incoming Resonator for <span class="param">15</span>s.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "GlommothStomp",
        label: "Stomp DMG",
        description: `Summon a Glommoth to stomp enemies, dealing 212.80%/212.80%/243.20%/273.60% Glacio DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["TrailblazingStar", "WishesofQuietSnowfall"],
  },
  PhantomGulpuff: {
    key: "PhantomGulpuff",
    name: "Phantom: Gulpuff",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_115_1_UI.webp",
    details: `<span class="description">Summon a Gulpuff that blows bubbles <span class="param">5</span> times, each time dealing <span class="param">14.40%/16.56%/18.72%/20.88%/23.04%</span> Glacio DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  PhantomHoartoise: {
    key: "PhantomHoartoise",
    name: "Phantom: Hoartoise",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1010_UI.webp",
    details: `<span class="description">Transform into Hoartoise and slowly restore HP. Use the Echo skill again to exit the transformation state.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "FreezingFrost"],
  },
  PhantomIceglintDancer: {
    key: "PhantomIceglintDancer",
    name: "Phantom: Iceglint Dancer",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31083_UI.webp",
    details: `<span class="description">Transform into an Iceglint Dancer to attack enemies, dealing <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Glacio DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "WishesofQuietSnowfall", "ReelofSplicedMemories"],
  },
  PhantomImpermanenceHeron: {
    key: "PhantomImpermanenceHeron",
    name: "Phantom: Impermanence Heron",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1014_UI.webp",
    details: `<span class="description">Transform into Impermanence Heron to fly up and smack down, dealing <span class="param">194.10%/223.22%/252.33%/281.45%/310.56%</span> Havoc DMG.
    Long press to stay as Impermanence Heron and continuously spit flames, each attack dealing <span class="param">34.83%/40.05%/45.28%/50.50%/55.73%</span> Havoc DMG.
    Once the initial attack lands on any enemy, the current character regains 10 Resonance Energy. If the current character uses their Outro Skill within the next 15s, the next character's damage dealt will be boosted by 12% for 15s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ImpermanenceHeronFlySmack",
        label: "Fly Up & Smack Down DMG",
        description: `Transform into Impermanence Heron to fly up and smack down, dealing <span class="param">194.10%/223.22%/252.33%/281.45%/310.56%</span> Havoc DMG.`,
        talents: {
          "1": "194.10%",
          "2": "223.22%",
          "3": "252.33%",
          "4": "281.45%",
          "5": "310.56%",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "ImpermanenceHeronFlames",
        label: "Flames Continuous DMG",
        description: `Long press to stay as Impermanence Heron and continuously spit flames, each attack dealing <span class="param">34.83%/40.05%/45.28%/50.50%/55.73%</span> Havoc DMG.`,
        talents: {
          "1": "34.83%",
          "2": "40.05%",
          "3": "45.28%",
          "4": "50.50%",
          "5": "55.73%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["MoonlitClouds"],
  },
  PhantomInfernoRider: {
    key: "PhantomInfernoRider",
    name: "Phantom: Inferno Rider",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_325_1_UI.webp",
    details: `<span class="description">Transform into the Inferno Rider to launch up to 3 consecutive slashes in a row, each slash dealing <span class="param">151.50%/174.23%/196.95%/219.68%/242.40%</span>, <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span>, and <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG respectively.
    After the final hit, increase the current Resonator's Fusion DMG by <span class="param">12.00%</span> and Basic Attack DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    Long press the Echo Skill to transform into the Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal 282.80% Fusion DMG to enemies in front.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "InfernoRiderSlash",
        label: "Slash DMG",
        description: `Transform into Inferno Rider to launch up to 3 consecutive slashes in a row, each slash dealing <span class="param">151.50%/174.23%/196.95%/219.68%/242.40%</span>, <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span>, and <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG respectively.`,
        talents: {
          "1": "151.50% + 176.75%*2",
          "2": "174.23% + 203.26%*2",
          "3": "196.95% + 229.78%*2",
          "4": "219.68% + 256.29%*2",
          "5": "242.40% + 282.80%*2",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "InfernoRiderSlash",
        label: "Exit Rider DMG",
        description: `When exiting the Riding Mode, deal <span class="param">176.75%/203.26%/229.78%/256.29%/282.80%</span> Fusion DMG to enemies in front.`,
        talents: {
          "1": "176.75%",
          "2": "203.26%",
          "3": "229.78%",
          "4": "256.29%",
          "5": "282.80%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["MoltenRift"],
  },
  PhantomKerasaur: {
    key: "PhantomKerasaur",
    name: "Phantom: Kerasaur",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31062_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Kerasaur to leap into the air and slam down, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG. Shortly after hitting the target, cast Echo Skill again to charge at the target, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "KerasaurSlamDMG",
        label: "Slam DMG",
        description: `Transform into Kerasaur to leap into the air and slam down, dealing 178.80%/208.60%/238.40%/268.20% Aero DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "KerasaurChargeDMG",
        label: "Charge DMG",
        description: `Shortly after hitting the target, cast Echo Skill again to charge at the target, dealing 178.80%/208.60%/238.40%/268.20% Aero DMG`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["WindwardPilgrimage", "FlamingClawprint", "FlamewingsShadow"],
  },
  PhantomKronaclaw: {
    key: "PhantomKronaclaw",
    name: "Phantom: Kronaclaw",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32060_UI.webp",
    details: `<span class="description">Transform into a Kronaclaw and soar into the air to deal <span class="param">4.47%/5.36%/6.25%/7.15%/8.04%</span> Aero DMG up to 8 times and <span class="param">13.41%/16.09%/18.77%/21.45%/24.13%</span> Aero DMG 2 times, then dive to deal <span class="param">86.42%/103.70%/120.98%/138.27%/155.55%</span> Aero DMG 1 time.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "ChromaticFoam"],
  },
  PhantomLightcrusher: {
    key: "PhantomLightcrusher",
    name: "Phantom: Lightcrusher",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1016_UI.webp",
    details: `<span class="description">Lunge forward as a Lightcrusher, dealing <span class="param">84.60%/97.29%/109.98%/122.67%/135.36%</span> Spectro DMG. Generate <span class="param">6</span> Ablucence on hit. Each Ablucence explosion deals <span class="param">9.40%/10.81%/12.22%/13.63%/15.04%</span> Spectro DMG.
    Hold the Echo Skill to stay in the Lightcrusher form, which allows you to leap up and pounce forward in the air for a short distance.
    Cooldown: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "LightcrusherLunge",
        label: "Lunge DMG",
        description: `Lunge forward as a Lightcrusher, dealing <span class="param">84.60%/97.29%/109.98%/122.67%/135.36%</span> Spectro DMG. Generate <span class="param">6</span> Ablucence on hit.`,
        talents: {
          "1": "84.60%",
          "2": "97.29%",
          "3": "109.98%",
          "4": "122.67%",
          "5": "135.36%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "LightcrusherAblucence",
        label: "Ablucence DMG",
        description: `Each Ablucence explosion deals <span class="param">9.40%/10.81%/12.22%/13.63%/15.04%</span> Spectro DMG.`,
        talents: {
          "1": "9.40%*6",
          "2": "10.81%*6",
          "3": "12.22%*6",
          "4": "13.63%*6",
          "5": "15.04%*6",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["CelestialLight"],
  },
  PhantomLorelei: {
    key: "PhantomLorelei",
    name: "Phantom: Lorelei",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_33011_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Lorelei and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Havoc DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "LoreleiDMG",
        label: "Lorelei DMG",
        description: `Transform into Lorelei and attack surrounding enemies, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Havoc DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["MidnightVeil"],
  },
  PhantomLumiscaleConstruct: {
    key: "PhantomLumiscaleConstruct",
    name: "Phantom: Lumiscale Construct",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_329_1_UI.webp",
    details: `<span class="description">Transform into a Lumiscale Construct and enter a Parry Stance. If you are not attacked during the Parry Stance, slash to deal <span class="param">346.00%/397.90%/449.80%/501.70%/553.60%</span> Glacio DMG when the stance finishes. If attacked, counterattack instantly, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG. When hit with a Special Skill attack while in the Parry Stance, break the Special Skill and counterattack, dealing 553.60%+276.80% Glacio DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "LumiscaleConstructSlash",
        label: "Slash DMG",
        description: `Transform into a Lumiscale Construct and enter a Parry Stance. If you are not attacked during the Parry Stance, slash to deal <span class="param">346.00%/397.90%/449.80%/501.70%/553.60%</span> Glacio DMG when the stance finishes.`,
        talents: {
          "1": "346.00%",
          "2": "397.90%",
          "3": "449.80%",
          "4": "501.70%",
          "5": "553.60%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "LumiscaleConstructCounter",
        label: "Counter Attack DMG",
        description: `If attacked, counterattack instantly, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG.`,
        talents: {
          "1": "346.00%+173.00%",
          "2": "397.90%+198.95%",
          "3": "449.80%+224.90%",
          "4": "501.70%+250.85%",
          "5": "553.60%+276.80%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "LumiscaleConstructSkillCounter",
        label: "Skill Counter Attack DMG",
        description: `When hit with a <color=highlight>Special Skill attack while in the Parry Stance, break the <color=highlight>Special Skill and counterattack, dealing <span class="param">346.00%+173.00%/397.90%+198.95%/449.80%+224.90%/501.70%+250.85%/553.60%+276.80%</span> Glacio DMG.`,
        talents: {
          "1": "346.00%+173.00%",
          "2": "397.90%+198.95%",
          "3": "449.80%+224.90%",
          "4": "501.70%+250.85%",
          "5": "553.60%+276.80%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["VoidThunder", "FreezingFrost"],
  },
  PhantomMourningAix: {
    key: "PhantomMourningAix",
    name: "Phantom: Mourning Aix",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1006_UI.webp",
    details: `<span class="description">Transform into Mourning Aix and perform 2 consecutive claw attacks, each attack dealing <span class="param">98.40%/113.16%/127.92%/142.68%/157.44%</span> and <span class="param">147.60%/169.74%/191.88%/214.02%/236.16%</span> Spectro DMG respectively.
    After the transformation, increase current character's Spectro DMG by <span class="param">12.00%</span> and Resonance Liberation DMG by <span class="param">12.00%</span> for <span class="param">15</span>s
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "MourningAixClaw",
        label: "Claw DMG",
        description: `Transform into Mourning Aix and perform 2 consecutive claw attacks, each attack dealing <span class="param">98.40%/113.16%/127.92%/142.68%/157.44%</span> and <span class="param">147.60%/169.74%/191.88%/214.02%/236.16%</span> Spectro DMG respectively.`,
        talents: {
          "1": "98.40% + 147.60%",
          "2": "113.16% + 169.74%",
          "3": "127.92% + 191.88%",
          "4": "142.68% + 214.02%",
          "5": "157.44% + 236.16%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["CelestialLight"],
  },
  PhantomMyriadSnareRustfireChassis: {
    key: "PhantomMyriadSnareRustfireChassis",
    name: "Phantom: Myriad Snare: Rustfire Chassis",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_34030_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Summon Myriad Snare: Rustfire Chassis, dealing Fusion DMG equal to <span class="param">5.67%/6.80%/7.93%/9.07%/10.20%</span> of the Max HP on initial impact. During its duration, it repeatedly crushes enemies along its path up to <span class="param">19</span> times, dealing Fusion DMG equal to <span class="param">0.20%/0.24%/0.29%/0.33%/0.37%</span> of the Max HP each time.
    Resonators with this Echo equipped in the main slot gain <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "MyriadSnareRustfireChassisSummonDMG",
        label: "Summon DMG",
        description: `Summon Myriad Snare: Rustfire Chassis, dealing Fusion DMG equal to 6.80%/7.93%/9.07%/10.20% of the Max HP on initial impact. During its duration, it repeatedly crushes enemies along its path up to 19 times, dealing Fusion DMG equal to 0.24%/0.29%/0.33%/0.37% of the Max HP each time.`,
        talents: {
          "1": "5.67%+0.20%*19",
          "2": "6.80%+0.24%*19",
          "3": "7.93%+0.29%*19",
          "4": "9.07%+0.33%*19",
          "5": "10.20%+0.37%*19",
        },
        type: "Echo",
        element: "Fusion",
        attribute: "hp",
      },
    ],
    sets: ["HeartofEvilsPurge", "LampofNetherRoad"],
  },
  PhantomNightmareCrownless: {
    key: "PhantomNightmareCrownless",
    name: "Phantom: Nightmare Crownless",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_33018_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Nightmare: Crownless and attack enemies in front, dealing <span class="param">147.00%/176.40%/205.80%/235.20%/264.60%</span> Havoc DMG. The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    This skill has <span class="param">3</span> initial charges, replenished once every <span class="param">12</span>s, max <span class="param">3</span> charges. When Nightmare: Crownless hits a target, DMG dealt by this skill is increased by <span class="param">20.00%</span>. This effect lasts for <span class="param">2</span>s and does not stack.
    CD: 12s.</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareCrownlessAttackDMG",
        label: "Nightmare Crownless Attack DMG",
        description: `Transform into Nightmare: Crownless and attack enemies in front, dealing <span class="param">147.00%/176.40%/205.80%/235.20%/264.60%</span> Havoc DMG.`,
        talents: {
          "1": "147.00%",
          "2": "176.40%",
          "3": "205.80%",
          "4": "235.20%",
          "5": "264.60%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["HavocEclipse"],
  },
  PhantomNightmareInfernoRider: {
    key: "PhantomNightmareInfernoRider",
    name: "Phantom: Nightmare Inferno Rider",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_33019_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Nightmare: Inferno Rider and jump to attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Fusion DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Fusion DMG Bonus and <span class="param">12.00%</span> Resonance Skill DMG Bonus.
    Hold Echo Skill to transform into Nightmare: Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal <span class="param">157.50%/189.00%/220.50%/252.00%/283.50%</span> Fusion DMG to enemies in front.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "NightmareInfernoRiderJumpDMG",
        label: "Nightmare Inferno Rider Jump DMG",
        description: `Transform into Nightmare: Inferno Rider and jump to attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Fusion DMG.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "NightmareInfernoRiderRidingDMG",
        label: "Nightmare Inferno Rider Riding DMG",
        description: `Hold Echo Skill to transform into Nightmare: Inferno Rider and enter Riding Mode. When exiting Riding Mode, deal <span class="param">157.50%/189.00%/220.50%/252.00%/283.50%</span> Fusion DMG to enemies in front.`,
        talents: {
          "1": "157.50%",
          "2": "189.00%",
          "3": "220.50%",
          "4": "252.00%",
          "5": "283.50%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["MoltenRift"],
  },
  PhantomNimbusWraith: {
    key: "PhantomNimbusWraith",
    name: "Phantom: Nimbus Wraith",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31044_UI.webp",
    details: `<span class="description">Summon a Nimbus Wraith that restores the active Resonator's HP by <span class="param">1.50%/1.80%/2.10%/2.40%/2.70%</span> of their Max HP, up to 4 times.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EmpyreanAnthem", "MidnightVeil", "FlamewingsShadow"],
  },
  PhantomQuestlessKnight: {
    key: "PhantomQuestlessKnight",
    name: "Phantom: Questless Knight",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32022_UI.webp",
    details: `<span class="description">Transform into Questless Knight and smash the surrounding enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Electro DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "MidnightVeil"],
  },
  PhantomReactorHusk: {
    key: "PhantomReactorHusk",
    name: "Phantom: Reactor Husk",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_34022_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into a Reactor Husk, jumping into the air and unleashing a heavy slash that deals <span class="param">195.00%/234.00%/273.00%/312.00%/351.00%</span> Fusion DMG to enemies.
    The Resonator with this Echo equipped in their main slot gain <span class="param">10.00%</span> Energy Regen.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "EnergyRegen",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "HyvatiaLasersDMG",
        label: "Lasers DMG",
        description: `Transform into Reactor Husk, jumping into the air and unleashing a heavy slash that deals <span class="Highlight">234.00%/273.00%/312.00%/351.00%</span> Fusion DMG to enemies.`,
        talents: {
          "1": "195.00%",
          "2": "234.00%",
          "3": "273.00%",
          "4": "312.00%",
          "5": "351.00%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["HaloofStarryRadiance", "ChromaticFoam"],
  },
  PhantomRocksteadyGuardian: {
    key: "PhantomRocksteadyGuardian",
    name: "Phantom: Rocksteady Guardian",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1007_UI.webp",
    details: `<span class="description">Transform into Rocksteady Guardian and enter a Parry State. Upon being attacked, deal Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP, and perform a follow-up attack that deals Spectro DMG equal to 8.29% of the Resonator's Max HP.
    Use the Echo Skill again to exit the transformation.
    If the attack received is a Special Skill attack, interrupt the enemy's Special Skill, gain a Shield equal to 30% Max HP, and perform a two-stage follow-up attack, each dealing Spectro DMG equal to <span class="param">3.45%/3.97%/4.49%/5.00%/5.52%</span> of the Resonator's Max HP. These follow-up attacks simultaneously launch three ground-breaking waves, each dealing Spectro DMG equal to <span class="param">2.87%/3.30%/3.73%/4.16%/4.59%</span> of the Resonator's Max HP.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "RocksteadyGuardianParry",
        label: "Parry DMG",
        description: `Transform into Rocksteady Guardian and enter a Parry State. Upon being attacked, deal Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP, and perform a follow-up attack that deals Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP.`,
        talents: {
          "1": "5.18%*2",
          "2": "5.96%*2",
          "3": "6.73%*2",
          "4": "7.51%*2",
          "5": "8.29%*2",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "RocksteadyGuardianSpecialParry",
        label: "Special Attack Parry DMG",
        description: `If the attack received is a <color=highlight>Special Skill attack, interrupt the enemy's <color=highlight>Special Skill, perform a two-stage follow-up attack, each dealing Spectro DMG equal to <span class="param">3.45%/3.97%/4.49%/5.00%/5.52%</span> of the Resonator's Max HP. These follow-up attacks simultaneously launch three ground-breaking waves, each dealing Spectro DMG equal to <span class="param">2.87%/3.30%/3.73%/4.16%/4.59%</span> of the Resonator's Max HP.`,
        talents: {
          "1": "3.45%*2 + 2.87%*3",
          "2": "3.97%*2 + 3.30%*3",
          "3": "4.49%*2 + 3.73%*3",
          "4": "5.00%*2 + 4.16%*3",
          "5": "5.52%*2 + 4.59%*3",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "RocksteadyGuardianSpecialShield",
        label: "Special Attack Shield",
        description: `If the attack received is a <color=highlight>Special Skill attack, interrupt the enemy's <color=highlight>Special Skill, gain a Shield equal to 30% Max HP.`,
        talents: {
          "1": "30%",
          "2": "30%",
          "3": "30%",
          "4": "30%",
          "5": "30%",
        },
        type: "Shield",
        element: "Spectro",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow", "CelestialLight"],
  },
  PhantomSentryConstruct: {
    key: "PhantomSentryConstruct",
    name: "Phantom: Sentry Construct",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_33009_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Sentry Construct and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG. Each time the Resonator with this Echo casts Resonance Liberation, it charges the Strike Capacitor.
    Once Strike Capacitor is at max level, the Echo Skill cooldown will be reset. Use Echo Skill to transform into Sentry Construct and dive into enemies from the air, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG and freezing the target.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Glacio DMG Bonus and <span class="param">12.00%</span> Resonance Skill DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "SentryConstructAttack",
        label: "Attack DMG",
        description: `Transform into Sentry Construct and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG. Each time the Resonator with this Echo casts Resonance Liberation, it enhances the Strike Capacitor.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "SentryConstructUpgradedAttack",
        label: "Upgraded Attack DMG",
        description: `Once Strike Capacitor is at max level, the Echo Skill cooldown will be reset. Use Echo Skill to transform into Sentry Construct and dive into enemies from the air, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG and freezing the target.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["FrostyResolve"],
  },
  PhantomSigillum: {
    key: "PhantomSigillum",
    name: "Phantom: Sigillum",
    class: "Calamity",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_34025_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Summon Sigillum to unleash two attacks, dealing <span class="param">38.00%/45.60%/53.20%/60.80%/68.40%</span> and <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Fusion DMG respectively.
    When equipped in the main slot by Aemeath, it grants <span class="param">25.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.25,
        specificCharacters: ["Aemeath"],
      },
    ],
    actions: [
      {
        key: "SigillumAttacksDMG",
        label: "Attack DMG",
        description: `Summon Sigillum to unleash two attacks, dealing 45.60%/53.20%/60.80%/68.40% and 136.80%/159.60%/182.40%/205.20% Fusion DMG respectively.`,
        talents: {
          "1": "38.00%+114.00%",
          "2": "45.60%+136.80%",
          "3": "53.20%+159.60%",
          "4": "60.80%+182.40%",
          "5": "68.40%+205.20%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["TrailblazingStar"],
  },
  PhantomSkywatchLancer: {
    key: "PhantomSkywatchLancer",
    name: "Phantom: Skywatch Lancer",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32069_UI.webp",
    details: `<span class="description">Summon a Skywatch Lancer to attack the target, dealing <span class="param">17.83%/21.39%/24.96%/28.52%/32.09%</span> Aero DMG 6 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlashofElectricReflection", "FlowerofTingedYearning"],
  },
  PhantomSmiter: {
    key: "PhantomSmiter",
    name: "Phantom: Smiter",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31090_UI.webp",
    details: `<span class="description">Use Echo Skill to summon a Smiter to jab at enemies, dealing 7 instances of <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Spectro DMG, and finish with an uppercut, dealing <span class="param">32.10%/38.52%/44.94%/51.36%/57.78%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace"],
  },
  PhantomSmolder: {
    key: "PhantomSmolder",
    name: "Phantom: Smolder",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31102_UI.webp",
    details: `<span class="description">Use Echo Skill to summon Smolder to hurl fireballs toward enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Fusion DMG. If the fireball hits the ground, it explodes to deal 192.60% Fusion DMG to all enemies within the range.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace"],
  },
  PhantomTheFalseSovereign: {
    key: "PhantomTheFalseSovereign",
    name: "Phantom: The False Sovereign",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_34017_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into the False Sovereign and dash forward in a spinning strike, dealing <span class="param">30.75%/36.90%/43.05%/49.20%/55.35%</span> Electro DMG 4 times.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus. Upon casting Intro Skill, the False Sovereign is also summoned to deal <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
    Start with <span class="param">2</span> charges. Gain 1 charge every <span class="param">8</span>s, up to <span class="param">2</span> charges.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TheFalseSovereignSpinning",
        label: "Spinning DMG",
        description: `Transform into the False Sovereign and dash forward in a spinning strike, dealing <span class="param">36.90%/43.05%/49.20%/55.35%</span> Electro DMG 4 times.`,
        talents: {
          "1": "30.75%*4",
          "2": "36.90%*4",
          "3": "43.05%*4",
          "4": "49.20%*4",
          "5": "55.35%*4",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "TheFalseSovereignSummon",
        label: "Summon DMG",
        description: `Upon casting Intro Skill, the False Sovereign is also summoned to deal <span class="param">270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
Start with 2 charges. Gain 1 charge every 8s, up to 2 charges.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["CrownofValor"],
  },
  PhantomThunderingMephis: {
    key: "PhantomThunderingMephis",
    name: "Phantom: Thundering Mephis",
    class: "Overlord",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_1008_UI.webp",
    details: `<span class="description">Transform into Thundering Mephis, engaging in a rapid assault of up to 6 strikes. The first 5 strikes deal <span class="param">82.88%/95.31%/107.74%/120.18%/132.61%</span> Electro DMG each, while the final strike inflicts <span class="param">118.40%/136.16%/153.92%/171.68%/189.44%</span> Electro DMG, with an additional <span class="param">19.73%/22.69%/25.65%/28.61%/31.57%</span> Electro DMG from the thunder.
    After the final hit, increase the current character's Electro DMG by <span class="param">12.00%</span> and Resonance Liberation DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ThunderingMephisStrike",
        label: "Strike DMG",
        description: `Transform into Thundering Mephis, engaging in a rapid assault of up to 6 strikes. The first 5 strikes deal <span class="param">82.88%/95.31%/107.74%/120.18%/132.61%</span> Electro DMG each, while the final strike inflicts <span class="param">118.40%/136.16%/153.92%/171.68%/189.44%</span> Electro DMG, with an additional <span class="param">19.73%/22.69%/25.65%/28.61%/31.57%</span> Electro DMG from the thunder.`,
        talents: {
          "1": "82.88%*5 + 118.40% + 19.73%",
          "2": "95.31%*5 + 136.16% + 22.69%",
          "3": "107.74%*5 + 153.92% + 25.65%",
          "4": "120.18%*5 + 171.68% + 28.61%",
          "5": "132.61%*5 + 189.44% + 31.57%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder"],
  },
  PhantomTwinNovaCollapsarBlade: {
    key: "PhantomTwinNovaCollapsarBlade",
    name: "Phantom: Twin Nova - Collapsar Blade",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32050_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into a Twin Nova: Collapsar Blade to rapidly fire at enemies for 5s, with each attack dealing <span class="param">1.12%/1.34%/1.56%/1.79%/2.01%</span> Electro DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">8</span>s.
    If Twin Nova: Nebulous Cannon is equipped in another slot on the Resonator:
    - Casting Echo Skill in succession transforms you into Collapsar Blade and Nebulous Cannon alternately and is considered casting Echo skills of the same name.
    - DMG dealt by Twin Nova: Collapsar Blade becomes Spectro DMG. The Electro DMG Bonus gained from equipping it in the main slot is turned into Spectro DMG Bonus.
    - Casting Basic Attacks grants <span class="param">1</span> stack of Dyad Origins. Casting Resonance Skill grants <span class="param">3</span> stacks of Dyad Origins. Dyad Origins can stack up to <span class="param">6</span> times and lasts for <span class="param">8</span>s. Each stack increases Echo Skill DMG by <span class="param">10%</span>, and all stacks are cleared after this Echo Skill ends.
    - This skill is capped at <span class="param">2</span> uses. Initially, this skill can be used <span class="param">2</span> times, with 1 use added every <span class="param">8</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TwinNovaCollapsarBladeRapidFireDMG",
        label: "Rapid Fire DMG",
        description: `Transform into Twin Nova: Collapsar Blade to rapidly fire at enemies for 5s, with each attack dealing 1.34%/1.56%/1.79%/2.01% Electro DMG.`,
        talents: {
          "1": "1.12%",
          "2": "1.34%",
          "3": "1.56%",
          "4": "1.79%",
          "5": "2.01%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["RiteofGildedRevelation", "TrailblazingStar", "SoundofTrueName"],
  },
  PhantomTwinNovaNebulousCannon: {
    key: "PhantomTwinNovaNebulousCannon",
    name: "Phantom: Twin Nova - Nebulous Cannon",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32049_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into a Twin Nova: Nebulous Cannon to slash enemies twice, with each attack dealing <span class="param">44.73%/53.67%/62.62%/71.56%/80.51%</span> Spectro DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Spectro DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">8</span>s.
    If Twin Nova: Collapsar Blade is equipped in another slot on the Resonator:
    - Casting Echo Skill in succession transforms you into Nebulous Cannon and Collapsar Blade alternately and is considered casting Echo skills of the same name. The DMG Bonus from the Echo in the main slot remains unchanged.
    - DMG dealt by Twin Nova: Collapsar Blade becomes Spectro DMG.
    - Casting Basic Attacks grants <span class="param">1</span> stack of Dyad Origins. Casting Resonance Skill grants <span class="param">3</span> stacks of Dyad Origins. Dyad Origins can stack up to <span class="param">6</span> times and lasts for <span class="param">8</span>s. Each stack increases Echo Skill DMG by <span class="param">10%</span>, and all stacks are cleared after this Echo Skill ends.
    -This skill is capped at <span class="param">2</span> uses. Initially, this skill can be used <span class="param">2</span> times, with 1 use added every <span class="param">8</span>s.</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TwinNovaNebulousCannonSlashDMG",
        label: "Slash DMG",
        description: `Transform into a Twin Nova: Nebulous Cannon to slash enemies twice, with each attack dealing <span class="Highlight">53.67%/62.62%/71.56%/80.51%</span> Spectro DMG.`,
        talents: {
          "1": "44.73%*2",
          "2": "53.67%*2",
          "3": "62.62%*2",
          "4": "71.56%*2",
          "5": "80.51%*2",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["RiteofGildedRevelation", "ChromaticFoam"],
  },
  PhantomVitreumDancer: {
    key: "PhantomVitreumDancer",
    name: "Phantom: Vitreum Dancer",
    class: "Elite",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_32029_UI.webp",
    alwaysEnabled: true,
    details: `<span class="description">Transform into Vitreum Dancer and attack surrounding enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Electro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Electro DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "VitreumDancerDMG",
        label: "Vitreum Dancer DMG",
        description: `Transform into Vitreum Dancer and attack surrounding enemies, dealing 208.80%/243.60%/278.40%/313.20% Electro DMG.`,
        talents: {
          "1": "174.00%",
          "2": "208.80%",
          "3": "243.60%",
          "4": "278.40%",
          "5": "313.20%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["EternalRadiance", "EmpyreanAnthem"],
  },
  PhantomZipZap: {
    key: "PhantomZipZap",
    name: "Phantom: Zip Zap",
    class: "Common",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterGoods/T_IconMonsterGoods_SG_31082_UI.webp",
    details: `<span class="description">Summon a Zip Zap to launch spinning attacks at enemies, dealing <span class="param">14.40%/17.28%/20.16%/23.04%/25.92%</span> Electro DMG 5 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["PactofNeonlightLeap", "RiteofGildedRevelation", "ChromaticFoam", "SoundofTrueName"],
  },
  PilgrimsShell: {
    key: "PilgrimsShell",
    name: "Pilgrim's Shell",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/PilgrimsShell.webp",
    details: `<span class="description">Transform into a Pilgrim's Shell to attack nearby enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "PilgrimsShellAttackDMG",
        label: "Attack DMG",
        description: `Transform into a Pilgrim's Shell to attack nearby enemies, dealing 178.80%/208.60%/238.40%/268.20% Aero DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["WindwardPilgrimage", "FlamingClawprint"],
  },
  PorcelainPicket: {
    key: "PorcelainPicket",
    name: "Porcelain Picket",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/PorcelainPicket.webp",
    details: `<span class="description">Use Echo Skill to summon a Porcelain Picket to slash forward, dealing 2 instances of <span class="param">10.80%/12.96%/15.12%/17.28%/19.44%</span> Aero DMG and 7 instances of <span class="param">7.20%/8.64%/10.08%/11.52%/12.96%</span> Aero DMG to enemies along the path.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LampofNetherRoad", "FlashofElectricReflection"],
  },
  QuestlessKnight: {
    key: "QuestlessKnight",
    name: "Questless Knight",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/QuestlessKnight.webp",
    details: `<span class="description">Transform into Questless Knight and smash the surrounding enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Electro DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["FrostyResolve", "MidnightVeil"],
  },
  RageAgainsttheStatue: {
    key: "RageAgainsttheStatue",
    name: "Rage Against the Statue",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/RageAgainsttheStatue.webp",
    details: `<span class="description">Transform into Rage Against the Statue to attack enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Spectro DMG. Hold the Echo Skill to maintain the Echo form and charge towards enemies, dealing <span class="param">261.00%/313.20%/365.40%/417.60%/469.80%</span> Spectro DMG.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "RageAgainsttheStatueAttackDMG",
        label: "Attack DMG",
        description: `Transform into Rage Against the Statue to attack enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Spectro DMG.`,
        talents: {
          "1": "174.00%",
          "2": "208.80%",
          "3": "243.60%",
          "4": "278.40%",
          "5": "313.20%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "RageAgainsttheStatueChargeDMG",
        label: "Charge DMG",
        description: `Hold the Echo Skill to maintain the Echo form and charge towards enemies, dealing <span class="param">261.00%/313.20%/365.40%/417.60%/469.80%</span> Spectro DMG.`,
        talents: {
          "1": "261.00%",
          "2": "313.20%",
          "3": "365.40%",
          "4": "417.60%",
          "5": "469.80%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["EternalRadiance", "GustsofWelkin", "LawofHarmony"],
  },
  ReactorHusk: {
    key: "ReactorHusk",
    alwaysEnabled: true,
    name: "Reactor Husk",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReactorHusk.webp",
    details: `<span class="description">Transform into a Reactor Husk, jumping into the air and unleashing a heavy slash that deals <span class="param">195.00%/234.00%/273.00%/312.00%/351.00%</span> Fusion DMG to enemies.
    The Resonator with this Echo equipped in their main slot gain <span class="param">10.00%</span> Energy Regen.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "EnergyRegen",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "HyvatiaLasersDMG",
        label: "Lasers DMG",
        description: `Transform into Reactor Husk, jumping into the air and unleashing a heavy slash that deals <span class="Highlight">234.00%/273.00%/312.00%/351.00%</span> Fusion DMG to enemies.`,
        talents: {
          "1": "195.00%",
          "2": "234.00%",
          "3": "273.00%",
          "4": "312.00%",
          "5": "351.00%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["HaloofStarryRadiance", "ChromaticFoam"],
  },
  ReminiscenceDenia: {
    key: "ReminiscenceDenia",
    name: "Reminiscence: Denia",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceDenia.webp",
    details: `<span class="description">Summon "Trickster" to deal <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Fusion DMG to enemies. Within the next <span class="param">15</span>s, casting Outro Skill grants the incoming Resonator <span class="param">12.00%</span> Fusion DMG Bonus for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "TricksterDMG",
        label: "Trickster DMG",
        description: `Summon "Trickster" to deal 182.40%/212.80%/243.20%/273.60% Fusion DMG to enemies. Within the next 15s, casting Outro Skill grants the incoming Resonator 12.00% Fusion DMG Bonus for 15s.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["ChromaticFoam"],
  },
  ReminiscenceFenrico: {
    key: "ReminiscenceFenrico",
    alwaysEnabled: true,
    name: "Reminiscence: Fenrico",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceFenrico.webp",
    details: `<span class="description">Summon the Talons of Decree to attack nearby enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Aero DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ReminiscenceFenricoDMG",
        label: "Reminiscence: Fenrico DMG",
        description: `Summon the Talons of Decree to attack nearby enemies, dealing 182.40%/212.80%/243.20%/273.60% Aero DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["DreamoftheLost", "LawofHarmony"],
  },
  ReminiscenceFleurdelys: {
    key: "ReminiscenceFleurdelys",
    alwaysEnabled: true,
    name: "Reminiscence: Fleurdelys",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceFleurdelys.webp",
    details: `<span class="description">Summon Windcleaver and attack the target, dealing <span class="param">15.20%/18.24%/21.28%/24.32%/27.36%</span> Aero DMG 8 times and <span class="param">76.00%/91.20%/106.40%/121.60%/136.80%</span> Aero DMG once.
    The Resonator with this Echo equipped in the main slot gains <span class="param">10.00%</span> Aero DMG Bonus. When Resonator: Aero or Cartethyia equips this Echo, they gain <span class="param">10.00%</span> more Aero DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.1,
      },
      {
        modifier: "Aero",
        modifierValue: 0.1,
        specificCharacters: ["RoverAeroFemale", "RoverAeroMale", "Cartethyia"],
      },
    ],
    actions: [
      {
        key: "WindcleaverDMG",
        label: "Windcleaver DMG",
        description: `Summon the Windcleaver to attack the target, dealing 18.24%/21.28%/24.32%/27.36% Aero DMG 8 times and 106.40%/121.60%/136.80% Aero DMG once.`,
        talents: {
          "1": "15.20%*8 + 76.00%",
          "2": "18.24%*8 + 91.20%",
          "3": "21.28%*8 + 106.40%",
          "4": "24.32%*8 + 121.60%",
          "5": "27.36%*8 + 136.80%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["GustsofWelkin", "WindwardPilgrimage"],
  },
  ReminiscenceKronaclaw: {
    key: "ReminiscenceKronaclaw",
    name: "Reminiscence: Kronaclaw",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceKronaclaw.webp",
    details: `<span class="description">Transform into a Kronaclaw and soar into the air to deal <span class="param">4.47%/5.36%/6.25%/7.15%/8.04%</span> Aero DMG up to 8 times and <span class="param">13.41%/16.09%/18.77%/21.45%/24.13%</span> Aero DMG 2 times, then dive to deal <span class="param">86.42%/103.70%/120.98%/138.27%/155.55%</span> Aero DMG 1 time.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "ChromaticFoam"],
  },
  ReminiscenceNightmareAdamSmasher: {
    key: "ReminiscenceNightmareAdamSmasher",
    alwaysEnabled: true,
    name: "Reminiscence - Nightmare: Adam Smasher",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceNightmareAdamSmasher.webp",
    details: `<span class="description">Cast Echo Skill to deal 16 instances of Physical DMG equal to <span class="param">5.70%/6.84%/7.98%/9.12%/10.26%</span> of ATK to enemies within range.
    When Lucy or Rebecca has this Echo equipped in the main slot, their Crit. Rate is increased by <span class="param">15%</span> and they unlock special Echo Skills.
    If equipped by Lucy:
    - {Cus:Ipt,Touch=Tap PC=Press Gamepad=Press} the Echo Skill button to deal Spectro DMG equal to <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> of ATK to nearby enemies.
    - Hold the Echo Skill button to deal Spectro DMG equal to 273.60% of ATK to nearby enemies and enter a special moving state, increasing Lucy's movement speed while slowing nearby enemies.
    If equipped by Rebecca:
    - Cast Echo Skill to fire missiles, dealing 16 instances of Electro DMG equal to <span class="param">9.50%/11.40%/13.30%/15.20%/17.10%</span> of ATK to enemies.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "CritRate",
        modifierValue: 0.15,
        specificCharacters: ["Lucy", "Rebecca"],
      },
    ],
    actions: [
      {
        key: "ReminiscenceNightmareAdamSmasherPhysicalDMG",
        label: "Physical DMG",
        description: `Cast Echo Skill to deal 16 instances of Physical DMG equal to 6.84%/7.98%/9.12%/10.26% of ATK to enemies within range..`,
        talents: {
          "1": "5.70%*16",
          "2": "6.84%*16",
          "3": "7.98%*16",
          "4": "9.12%*16",
          "5": "10.26%*16",
        },
        type: "Echo",
        element: "Physical",
        excludeCharacters: ["Lucy", "Rebecca"],
      },
      {
        key: "ReminiscenceNightmareAdamSmasherPressDMG",
        label: "Press DMG",
        description: `Press the Echo Skill button to deal Spectro DMG equal to 182.40%/212.80%/243.20%/273.60% of ATK to nearby enemies.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Spectro",
        requiredCharacter: "Lucy",
      },
      {
        key: "ReminiscenceNightmareAdamSmasherHoldDMG",
        label: "Hold DMG",
        description: `Hold the Echo Skill button to deal Spectro DMG equal to 182.40%/212.80%/243.20%/273.60% of ATK to nearby enemies and enter a special moving state, increasing Lucy's movement speed while slowing nearby enemies.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Spectro",
        requiredCharacter: "Lucy",
      },
      {
        key: "ReminiscenceNightmareAdamSmasherMissilesDMG",
        label: "Missiles DMG",
        description: `Cast Echo Skill to fire missiles, dealing 16 instances of Electro DMG equal to 11.40%/13.30%/15.12%/17.10% of ATK to enemies.`,
        talents: {
          "1": "9.50%*16",
          "2": "11.40%*16",
          "3": "13.30%*16",
          "4": "15.20%*16",
          "5": "17.10%*16",
        },
        type: "Echo",
        element: "Electro",
        requiredCharacter: "Rebecca",
      },
    ],
    sets: ["ShadowofShatteredDreams"],
  },
  ReminiscenceSuhsintheInevitable: {
    key: "ReminiscenceSuhsintheInevitable",
    name: "Reminiscence: Suhsin the Inevitable",
    class: "Calamity",
    image: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34033_2_UI.webp",
    details: `<span class="description">Cast Echo Skill to deal 4 instances of <span class="param">15.20%/18.24%/21.28%/24.32%/27.36%</span> Electro DMG and 1 instance of <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Electro DMG.
    When equipped by Hsin, the Echo Skill instead deals 5 instances of <span class="param">4.56%/5.47%/6.38%/7.29%/8.20%</span> Electro DMG and 1 instance of <span class="param">129.20%/155.04%/180.88%/206.72%/232.56%</span> Electro DMG to targets within a larger range.
    The Resonator with this Echo equipped in their main slot gains <span class="param">10.00%</span> Electro DMG Bonus. Inflicting Electro Flare, gaining Unison, or triggering Unison Response grants the Resonator an extra <span class="param">10.00%</span> Electro DMG Bonus for <span class="param">30</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        key: "ReminiscenceSuhsintheInevitableElectro1",
        details: `Cast Echo Skill to deal 4 instances of 21.28%/24.32%/27.36% Electro DMG and 1 instance of 109.44%/127.68%/145.92%/164.16% Electro DMG.<br>When equipped by Hsin, the Echo Skill instead deals 5 instances of 13.68% Electro DMG and 1 instance of 232.56% Electro DMG to targets within a larger range.<br>The Resonator with this Echo equipped in their main slot gains 10.00% Electro DMG Bonus`,
        modifier: "Electro",
        modifierValue: 0.1,
        alwaysEnabled: true,
      },
      {
        key: "ReminiscenceSuhsintheInevitableElectro2",
        details: `Inflicting Electro Flare, gaining Unison, or triggering Unison Response grants the Resonator an extra 10.00% Electro DMG Bonus for 30s`,
        modifier: "Electro",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "CastDMG",
        label: "Cast DMG",
        description: `Cast Echo Skill to deal 4 instances of 21.28%/24.32%/27.36% Electro DMG and 1 instance of 109.44%/127.68%/145.92%/164.16% Electro DMG.`,
        talents: {
          "1": "15.20%*4 + 91.20%",
          "2": "18.24%*4 + 109.44%",
          "3": "21.28%*4 + 127.68%",
          "4": "24.32%*4 + 145.92%",
          "5": "27.36%*4 + 164.16%",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "HsinCastDMG",
        label: "Hsin Cast DMG",
        description: `When equipped by Hsin, the Echo Skill instead deals 5 instances of 9.12%/10.64%/12.16%/13.68% Electro DMG and 1 instance of 155.04%/180.88%/206.72%/232.56% Electro DMG to targets within a larger range.`,
        talents: {
          "1": "4.56%*5 + 129.20%",
          "2": "5.47%*5 + 155.04%",
          "3": "6.38%*5 + 180.88%",
          "4": "7.29%*5 + 206.72%",
          "5": "8.20%*5 + 232.56%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["HeartofSwornVigil", "FlashofElectricReflection"],
  },
  ReminiscenceThrenodianLeviathan: {
    key: "ReminiscenceThrenodianLeviathan",
    alwaysEnabled: true,
    name: "Reminiscence: Threnodian - Leviathan",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceThrenodianLeviathan.webp",
    details: `<span class="description">Summon a Collapsing Horizon, dealing two instances of <span class="param">72.80%/87.36%/101.92%/116.48%/131.04%</span> Havoc DMG to the nearby enemies and obtaining the Core of Collapse for <span class="param">15</span>s.
    While it lasts, Core of Collapse deals <span class="param">24.57%</span> Havoc DMG when the active Resonator in the team deals damage. This effect can be triggered once every <span class="param">0.5</span>s, up to <span class="param">8</span> time. Enemies with Havoc Bane take <span class="param">100%</span> more DMG from this effect.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Havoc DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">25</span>s</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CollapsingHorizonDMG",
        label: "Collapsing Horizon DMG",
        description: `Summon a Collapsing Horizon, dealing two instances of 87.36%/101.92%/116.48%/131.04% Havoc DMG to the nearby enemies and obtaining the Core of Collapse for 15s.`,
        talents: {
          "1": "72.80%*2",
          "2": "87.36%*2",
          "3": "101.92%*2",
          "4": "116.48%*2",
          "5": "131.04%*2",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "CoreofCollapseDMG",
        label: "Core of Collapse DMG",
        description: `While it lasts, Core of Collapse deals 24.57% Havoc DMG when the active Resonator in the team deals damage. This effect can be triggered once every 0.5s, up to 8 times.  Enemies with Havoc Bane take 100% more DMG from this effect.`,
        talents: {
          "1": "24.57%*8",
          "2": "24.57%*8",
          "3": "24.57%*8",
          "4": "24.57%*8",
          "5": "24.57%*8",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["FlamewingsShadow", "ThreadofSeveredFate"],
  },
  ReminiscenceThrenodianVoidborneConstruct: {
    key: "ReminiscenceThrenodianVoidborneConstruct",
    alwaysEnabled: true,
    name: "Reminiscence: Threnodian - Voidborne Construct",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenceThrenodianVoidborneConstruct.webp",
    details: `<span class="description">Summon Aleph-1's Creation to deal <span class="param">12.16%/14.59%/17.02%/19.45%/21.88%</span> Glacio DMG 5 times and <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Glacio DMG 1 time to enemies.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Glacio DMG Bonus and <span class="param">12.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "Aleph1sCreationDMG",
        label: "Aleph-1's Creation DMG",
        description: `Summon Aleph-1's Creation to deal 14.59%/17.02%/19.45%/21.88% Glacio DMG 5 times and 109.44%/127.68%/145.92%/164.16% Glacio DMG 1 time to enemies.`,
        talents: {
          "1": "12.16%*5 + 91.20%",
          "2": "14.59%*5 + 109.44%",
          "3": "17.02%*5 + 127.68%",
          "4": "19.45%*5 + 145.92%",
          "5": "21.88%*5 + 164.16%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["WishesofQuietSnowfall"],
  },
  RocksteadyGuardian: {
    key: "RocksteadyGuardian",
    name: "Rocksteady Guardian",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/RocksteadyGuardian.webp",
    details: `<span class="description">Transform into Rocksteady Guardian and enter a Parry State. Upon being attacked, deal Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP, and perform a follow-up attack that deals Spectro DMG equal to 8.29% of the Resonator's Max HP.
    Use the Echo Skill again to exit the transformation.
    If the attack received is a Special Skill attack, interrupt the enemy's Special Skill, gain a Shield equal to 30% Max HP, and perform a two-stage follow-up attack, each dealing Spectro DMG equal to <span class="param">3.45%/3.97%/4.49%/5.00%/5.52%</span> of the Resonator's Max HP. These follow-up attacks simultaneously launch three ground-breaking waves, each dealing Spectro DMG equal to <span class="param">2.87%/3.30%/3.73%/4.16%/4.59%</span> of the Resonator's Max HP.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "RocksteadyGuardianParry",
        label: "Parry DMG",
        description: `Transform into Rocksteady Guardian and enter a Parry State. Upon being attacked, deal Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP, and perform a follow-up attack that deals Spectro DMG equal to <span class="param">5.18%/5.96%/6.73%/7.51%/8.29%</span> of the Resonator's Max HP.`,
        talents: {
          "1": "5.18%*2",
          "2": "5.96%*2",
          "3": "6.73%*2",
          "4": "7.51%*2",
          "5": "8.29%*2",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "RocksteadyGuardianSpecialParry",
        label: "Special Attack Parry DMG",
        description: `If the attack received is a <color=highlight>Special Skill attack, interrupt the enemy's <color=highlight>Special Skill, perform a two-stage follow-up attack, each dealing Spectro DMG equal to <span class="param">3.45%/3.97%/4.49%/5.00%/5.52%</span> of the Resonator's Max HP. These follow-up attacks simultaneously launch three ground-breaking waves, each dealing Spectro DMG equal to <span class="param">2.87%/3.30%/3.73%/4.16%/4.59%</span> of the Resonator's Max HP.`,
        talents: {
          "1": "3.45%*2 + 2.87%*3",
          "2": "3.97%*2 + 3.30%*3",
          "3": "4.49%*2 + 3.73%*3",
          "4": "5.00%*2 + 4.16%*3",
          "5": "5.52%*2 + 4.59%*3",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "RocksteadyGuardianSpecialShield",
        label: "Special Attack Shield",
        description: `If the attack received is a <color=highlight>Special Skill attack, interrupt the enemy's <color=highlight>Special Skill, gain a Shield equal to 30% Max HP.`,
        talents: {
          "1": "30%",
          "2": "30%",
          "3": "30%",
          "4": "30%",
          "5": "30%",
        },
        type: "Shield",
        element: "Spectro",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow", "CelestialLight"],
  },
  Roseshroom: {
    key: "Roseshroom",
    name: "Roseshroom",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Roseshroom.webp",
    details: `<span class="description">Summon a Roseshroom that fires a laser, dealing <span class="param">35.67%/41.02%/46.37%/51.72%/57.07%</span> Havoc DMG up to <span class="param">3</span> times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "RoseshroomLaser",
        label: "Laser DMG",
        description: `Summon a Roseshroom that fires a laser, dealing <span class="param">35.67%/41.02%/46.37%/51.72%/57.07%</span> Havoc DMG up to <span class="param">3</span> times.`,
        talents: {
          "1": "35.67%*3",
          "2": "41.02%*3",
          "3": "46.37%*3",
          "4": "51.72%*3",
          "5": "57.07%*3",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["FreezingFrost", "HavocEclipse"],
  },
  SabercatProwler: {
    key: "SabercatProwler",
    name: "Sabercat Prowler",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SabercatProwler.webp",
    details: `<span class="description">Summon a Sabercat Prowler to fire beams at enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Havoc DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "SabercatProwlerSummonDMG",
        label: "Summon Shield",
        description: `Summon a Sabercat Prowler to attack enemies, dealing 128.40%/149.80%/171.20%/192.60% Fusion DMG.<br><Br>CD: 15s.`,
        talents: {
          "1": "107.00%",
          "2": "128.40%",
          "3": "149.80%",
          "4": "171.20%",
          "5": "192.60%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["PactofNeonlightLeap", "HaloofStarryRadiance", "SoundofTrueName"],
  },
  SabercatReaver: {
    key: "SabercatReaver",
    name: "Sabercat Reaver",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SabercatReaver.webp",
    details: `<span class="description">Summon a Sabercat Reaver to attack enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Fusion DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "SabercatReaverSummonDMG",
        label: "Summon Shield",
        description: `Summon a Sabercat Reaver to attack enemies, dealing 128.40%/149.80%/171.20%/192.60% Fusion DMG.<br><Br>CD: 15s.`,
        talents: {
          "1": "107.00%",
          "2": "128.40%",
          "3": "149.80%",
          "4": "171.20%",
          "5": "192.60%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["PactofNeonlightLeap", "HaloofStarryRadiance", "SoundofTrueName"],
  },
  SabyrBoar: {
    key: "SabyrBoar",
    name: "Sabyr Boar",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SabyrBoar.webp",
    details: `<span class="description">Summon a Sabyr Boar to headbutt the enemy into the air, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Physical DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoonlitClouds", "SierraGale", "FreezingFrost"],
  },
  Sacerdos: {
    key: "Sacerdos",
    name: "Sacerdos",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Sacerdos.webp",
    details: `<span class="description">Summon a Sacerdos to attack enemies, dealing <span class="param">36.00%/43.20%/50.40%/57.60%/64.80%</span> Aero DMG 2 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "WindwardPilgrimage"],
  },
  Sagittario: {
    key: "Sagittario",
    name: "Sagittario",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Sagittario.webp",
    details: `<span class="description">Transform into Sagittario to move a certain distance and perform a ranged attack, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Spectro DMG.
    Getting attacked while moving in the Sagittario form triggers form triggers a damage avoiding enhanced Dodge Counter, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Spectro DMG once and <span class="param">29.80%/35.76%/41.72%/47.68%/53.64%</span> Spectro DMG 5 times.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["GustsofWelkin", "EternalRadiance", "FlamingClawprint"],
  },
  SentryConstruct: {
    key: "SentryConstruct",
    alwaysEnabled: true,
    name: "Sentry Construct",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SentryConstruct.webp",
    details: `<span class="description">Transform into Sentry Construct and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG. Each time the Resonator with this Echo casts Resonance Liberation, it charges the Strike Capacitor.
    Once Strike Capacitor is at max level, the Echo Skill cooldown will be reset. Use Echo Skill to transform into Sentry Construct and dive into enemies from the air, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG and freezing the target.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Glacio DMG Bonus and <span class="param">12.00%</span> Resonance Skill DMG Bonus.
    CD: <span class="param">25</span>s.</span>`,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceSkillDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "SentryConstructAttack",
        label: "Attack DMG",
        description: `Transform into Sentry Construct and attack enemies in front, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG. Each time the Resonator with this Echo casts Resonance Liberation, it enhances the Strike Capacitor.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
      {
        key: "SentryConstructUpgradedAttack",
        label: "Upgraded Attack DMG",
        description: `Once Strike Capacitor is at max level, the Echo Skill cooldown will be reset. Use Echo Skill to transform into Sentry Construct and dive into enemies from the air, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Glacio DMG and freezing the target.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["FrostyResolve"],
  },
  ShadowStepper: {
    key: "ShadowStepper",
    name: "Shadow Stepper",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ShadowStepper.webp",
    details: `<span class="description">Summon a Shadow Stepper to attack enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Havoc DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["TrailblazingStar", "ChromaticFoam", "WishesofQuietSnowfall"],
  },
  Sigillum: {
    key: "Sigillum",
    alwaysEnabled: true,
    name: "Sigillum",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Sigillum.webp",
    details: `<span class="description">Summon Sigillum to unleash two attacks, dealing <span class="param">38.00%/45.60%/53.20%/60.80%/68.40%</span> and <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Fusion DMG respectively.
    When equipped in the main slot by Aemeath, it grants <span class="param">25.00%</span> Resonance Liberation DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.25,
        specificCharacters: ["Aemeath"],
      },
    ],
    actions: [
      {
        key: "SigillumAttacksDMG",
        label: "Attack DMG",
        description: `Summon Sigillum to unleash two attacks, dealing 45.60%/53.20%/60.80%/68.40% and 136.80%/159.60%/182.40%/205.20% Fusion DMG respectively.`,
        talents: {
          "1": "38.00%+114.00%",
          "2": "45.60%+136.80%",
          "3": "53.20%+159.60%",
          "4": "60.80%+182.40%",
          "5": "68.40%+205.20%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["TrailblazingStar"],
  },
  SkywatchLancer: {
    key: "SkywatchLancer",
    name: "Skywatch Lancer",
    class: "Elite",
    image: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32069_UI.webp",
    details: `<span class="description">Summon a Skywatch Lancer to attack the target, dealing <span class="param">17.83%/21.39%/24.96%/28.52%/32.09%</span> Aero DMG 6 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlashofElectricReflection", "FlowerofTingedYearning"],
  },
  Smiter: {
    key: "Smiter",
    name: "Smiter",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Smiter.webp",
    details: `<span class="description">Use Echo Skill to summon a Smiter to jab at enemies, dealing 7 instances of <span class="param">10.70%/12.84%/14.98%/17.12%/19.26%</span> Spectro DMG, and finish with an uppercut, dealing <span class="param">32.10%/38.52%/44.94%/51.36%/57.78%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace"],
  },
  Smolder: {
    key: "Smolder",
    name: "Smolder",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Smolder.webp",
    details: `<span class="description">Use Echo Skill to summon Smolder to hurl fireballs toward enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Fusion DMG. If the fireball hits the ground, it explodes to deal 192.60% Fusion DMG to all enemies within the range.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SongofFeatheredTrace"],
  },
  SnipSnap: {
    key: "SnipSnap",
    name: "Snip Snap",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SnipSnap.webp",
    details: `<span class="description">Summon a Snip Snap that throws fireballs at the enemy, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Fusion DMG on-hit.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LingeringTunes", "RejuvenatingGlow", "MoltenRift"],
  },
  Soulfrayer: {
    key: "Soulfrayer",
    name: "Soulfrayer",
    class: "Elite",
    image: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32071_UI.webp",
    details: `<span class="description">Use Echo Skill to summon a Soulfrayer, dealing <span class="param">50.66%/60.79%/70.92%/81.05%/91.18%</span> Electro DMG 3 times.
    Casting Outro Skill within <span class="param">15</span>s after summoning Soulfrayer grants <span class="param">12.00%</span> Electro DMG Bonus to the incoming Resonator for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "SoulfrayerSummonDMG",
        label: "Summon DMG",
        description: `Use Echo Skill to summon a Soulfrayer, dealing 91.18% Electro DMG 3 times.
Casting Outro Skill within 15s after summoning Soulfrayer grants 12.00% Electro DMG Bonus to the incoming Resonator for 15s.
CD: 20s`,
        talents: {
          "1": "50.66%*3",
          "2": "60.79%*3",
          "3": "70.92%*3",
          "4": "81.05%*3",
          "5": "91.18%*3",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["HeartofSwornVigil", "FlashofElectricReflection"],
  },
  SpacetrekExplorer: {
    key: "SpacetrekExplorer",
    name: "Spacetrek Explorer",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SpacetrekExplorer.webp",
    details: `<span class="description">Summon a Spacetrek Explorer to grant nearby active Resonators in the team a Shield equal to <span class="param">10%</span> of the summoner's Max HP for <span class="param">4</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "SpacetrekExplorerShield",
        label: "Spacetrek Explorer Shield",
        description: `Summon a Spacetrek Explorer to grant nearby active Resonators in the team a Shield equal to <span class="Highlight">10%</span> of the summoner's Max HP for 4s.<br><br>CD: 20s.`,
        talents: {
          "1": "10%",
          "2": "10%",
          "3": "10%",
          "4": "10%",
          "5": "10%",
        },
        type: "Shield",
        element: "Fusion",
        attribute: "hp",
      },
    ],
    sets: ["HaloofStarryRadiance", "ChromaticFoam", "SoundofTrueName"],
  },
  Spearback: {
    key: "Spearback",
    name: "Spearback",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Spearback.webp",
    details: `<span class="description">Summon a Spearback to perform 5 consecutive attacks. The first 4 attacks deal <span class="param">18.73%/21.53%/24.34%/27.15%/29.96%</span> Physical DMG, and the last deals <span class="param">32.10%/36.92%/41.73%/46.55%/51.36%</span> Physical DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "SpearbackAttack",
        label: "Slash DMG",
        description: `Summon a Spearback to perform 5 consecutive attacks. The first 4 attacks deal <span class="param">18.73%/21.53%/24.34%/27.15%/29.96%</span> Physical DMG, and the last deals <span class="param">32.10%/36.92%/41.73%/46.55%/51.36%</span> Physical DMG.`,
        talents: {
          "1": "18.73%*4 + 32.10%",
          "2": "21.53%*4 + 36.92%",
          "3": "24.34%*4 + 41.73%",
          "4": "27.15%*4 + 46.55%",
          "5": "29.96%*4 + 51.36%",
        },
        type: "Echo",
        element: "Physical",
      },
    ],
    sets: ["LingeringTunes", "MoonlitClouds"],
  },
  SpectroDrake: {
    key: "SpectroDrake",
    name: "Spectro Drake",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SpectroDrake.webp",
    details: `<span class="description">Summon a Spectro Drake to attack enemies, dealing <span class="param">24.00%/28.80%/33.60%/38.40%/43.20%</span> Spectro DMG 3 times.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["FlamingClawprint", "WindwardPilgrimage"],
  },
  SpectroPrism: {
    key: "SpectroPrism",
    name: "Spectro Prism",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/SpectroPrism.webp",
    details: `<span class="description">Summon a Spectro Prism to emit a laser that hits the enemy up to <span class="param">8</span> times, dealing <span class="param">9.00%/10.35%/11.70%/13.05%/14.40%</span> Spectro DMG each time.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoltenRift", "VoidThunder", "CelestialLight"],
  },
  StonePicket: {
    key: "StonePicket",
    name: "Stone Picket",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/StonePicket.webp",
    details: `<span class="description">Use Echo Skill to summon a Stone Picket, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Aero DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["LampofNetherRoad", "FlashofElectricReflection"],
  },
  StonewallBracer: {
    key: "StonewallBracer",
    name: "Stonewall Bracer",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/StonewallBracer.webp",
    details: `<span class="description">Transform into Stonewall Bracer and charge forward, dealing <span class="param">70.40%/80.96%/91.52%/102.08%/112.64%</span> Physical DMG on-hit, then smash to deal <span class="param">105.60%/121.44%/137.28%/153.12%/168.96%</span> Physical DMG, and gain a shield of <span class="param">10.00%</span> of current character's Max HP that lasts <span class="param">7</span>s. Use the Echo skill again to exit the transformation state.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "StonewallBracerCharge",
        label: "Charge DMG",
        description: `Transform into Stonewall Bracer and charge forward, dealing <span class="param">70.40%/80.96%/91.52%/102.08%/112.64%</span> Physical DMG on-hit, then smash to deal <span class="param">105.60%/121.44%/137.28%/153.12%/168.96%</span> Physical DMG.`,
        talents: {
          "1": "70.40% + 105.60%",
          "2": "80.96% + 121.44%",
          "3": "91.52% + 137.28%",
          "4": "102.08% + 153.12%",
          "5": "112.64% + 168.96%",
        },
        type: "Echo",
        element: "Physical",
      },
      {
        key: "StonewallBracerShield",
        label: "Charge Shield",
        description: `Gain a shield of <span class="param">10.00%</span> of current character's Max HP that lasts <span class="param">7</span>s.`,
        talents: {
          "1": "10%",
          "2": "10%",
          "3": "10%",
          "4": "10%",
          "5": "10%",
        },
        type: "Shield",
        element: "Physical",
        attribute: "hp",
      },
    ],
    sets: ["RejuvenatingGlow", "MoonlitClouds"],
  },
  Tambourinist: {
    key: "Tambourinist",
    name: "Tambourinist",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Tambourinist.webp",
    details: `<span class="description">Summon a Tambourinist that plays out Melodies of Annihilation. Any Resonator on the team gains the following effect for 10s upon obtaining a Melody of Annihilation: When the Resonator hits a target, the Tambourinist deals <span class="param">9.00%/10.35%/11.70%/13.05%/14.40%</span> Havoc DMG to the target, up to 10 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "TambourinistAnnihilation",
        label: "Annihilation DoT DMG",
        description: `Summon a Tambourinist that periodically emits Melodies of Annihilation. Friendly units hit with Melodies of Annihilation deal an extra Havoc DMG of <span class="param">10.35%/11.70%/13.05%/14.40%</span> with their attacks, up to 10 times.`,
        talents: {
          "1": "9.00%",
          "2": "10.35%",
          "3": "11.70%",
          "4": "13.05%",
          "5": "14.40%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["FreezingFrost", "HavocEclipse"],
  },
  TempestMephis: {
    key: "TempestMephis",
    name: "Tempest Mephis",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TempestMephis.webp",
    details: `<span class="description">Transform into Tempest Mephis to perform tail swing attacks followed by a claw attack. The lightning strike summoned by the tail swing deals <span class="param">64.05%/73.66%/83.27%/92.87%/102.48%</span> Electro DMG each time, while the claw attack deals <span class="param">109.80%/126.27%/142.74%/159.21%/175.68%</span> Electro DMG.
    After the claw hit, increase the current character's Electro DMG by <span class="param">12.00%</span> and Heavy Attack DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TempestMephisTailSwing",
        label: "Tail Swing DMG",
        description: `Transform into Tempest Mephis to perform tail swing attacks followed by a claw attack. The lightning strike summoned by the tail swing deals <span class="param">64.05%/73.66%/83.27%/92.87%/102.48%</span> Electro DMG each time.`,
        talents: {
          "1": "64.05%",
          "2": "73.66%",
          "3": "83.27%",
          "4": "92.87%",
          "5": "102.48%",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "TempestMephisClaw",
        label: "Claw DMG",
        description: `Transform into Tempest Mephis to perform tail swing attacks followed by a claw attack. The claw attack deals <span class="param">109.80%/126.27%/142.74%/159.21%/175.68%</span> Electro DMG.`,
        talents: {
          "1": "109.80%",
          "2": "126.27%",
          "3": "142.74%",
          "4": "159.21%",
          "5": "175.68%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder"],
  },
  TheFalseSovereign: {
    key: "TheFalseSovereign",
    alwaysEnabled: true,
    name: "The False Sovereign",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TheFalseSovereign.webp",
    details: `<span class="description">Transform into the False Sovereign and dash forward in a spinning strike, dealing <span class="param">30.75%/36.90%/43.05%/49.20%/55.35%</span> Electro DMG 4 times.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Heavy Attack DMG Bonus. Upon casting Intro Skill, the False Sovereign is also summoned to deal <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
    Start with <span class="param">2</span> charges. Gain 1 charge every <span class="param">8</span>s, up to <span class="param">2</span> charges.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TheFalseSovereignSpinning",
        label: "Spinning DMG",
        description: `Transform into the False Sovereign and dash forward in a spinning strike, dealing <span class="param">36.90%/43.05%/49.20%/55.35%</span> Electro DMG 4 times.`,
        talents: {
          "1": "30.75%*4",
          "2": "36.90%*4",
          "3": "43.05%*4",
          "4": "49.20%*4",
          "5": "55.35%*4",
        },
        type: "Echo",
        element: "Electro",
      },
      {
        key: "TheFalseSovereignSummon",
        label: "Summon DMG",
        description: `Upon casting Intro Skill, the False Sovereign is also summoned to deal <span class="param">270.00%/315.00%/360.00%/405.00%</span> Electro DMG.
Start with 2 charges. Gain 1 charge every 8s, up to 2 charges.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["CrownofValor"],
  },
  ThousandPuppetPavilion: {
    key: "ThousandPuppetPavilion",
    alwaysEnabled: true,
    name: "Thousand-Puppet Pavilion",
    class: "Calamity",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ThousandPuppetPavilion.webp",
    details: `<span class="description">Use Echo Skill to attack nearby enemies, dealing <span class="param">60.80%/72.96%/85.12%/97.28%/109.44%</span> Havoc DMG and summoning 4 Blades of Thousand Memories that last <span class="param">15</span>s.
    While Blades of Thousand Memories last, when the Resonator inflicts Havoc Bane, consume <span class="param">1</span> Blade of Thousand Memories to deal <span class="param">22.80%/27.36%/31.92%/36.48%/41.04%</span> Havoc DMG once to the target. This effect can be triggered once every 1s.
    Resonators with this Echo equipped in the main slot gain <span class="param">12.00%</span> Havoc DMG and <span class="param">12.00%</span> Heavy Attack DMG bonuses.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.12,
      },
      {
        modifier: "HeavyAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ThousandPuppetPavilionEchoSkillDMG",
        label: "Attack DMG",
        description: `Use Echo Skill to attack nearby enemies, dealing 72.96%/85.12%/97.28%/109.44% Havoc DMG and summoning 4 Blades of Thousand Memories that last 15s.`,
        talents: {
          "1": "60.80%",
          "2": "72.96%",
          "3": "85.12%",
          "4": "97.28%",
          "5": "109.44%",
        },
        type: "Echo",
        element: "Havoc",
      },
      {
        key: "BladeofThousandMemoriesDMG",
        label: "Blade of Thousand Memories DMG",
        description: `While Blades of Thousand Memories last, when the Resonator inflicts Havoc Bane, consume 1 Blade of Thousand Memories to deal 27.36%/31.92%/36.48%/41.04% Havoc DMG once to the target. This effect can be triggered once every 1s.`,
        talents: {
          "1": "22.80%",
          "2": "27.36%",
          "3": "31.92%",
          "4": "36.48%",
          "5": "41.04%",
        },
        type: "Echo",
        element: "Havoc",
      },
    ],
    sets: ["SongofFeatheredTrace", "FlowerofTingedYearning"],
  },
  ThunderingMephis: {
    key: "ThunderingMephis",
    name: "Thundering Mephis",
    class: "Overlord",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ThunderingMephis.webp",
    details: `<span class="description">Transform into Thundering Mephis, engaging in a rapid assault of up to 6 strikes. The first 5 strikes deal <span class="param">82.88%/95.31%/107.74%/120.18%/132.61%</span> Electro DMG each, while the final strike inflicts <span class="param">118.40%/136.16%/153.92%/171.68%/189.44%</span> Electro DMG, with an additional <span class="param">19.73%/22.69%/25.65%/28.61%/31.57%</span> Electro DMG from the thunder.
    After the final hit, increase the current character's Electro DMG by <span class="param">12.00%</span> and Resonance Liberation DMG by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "ResonanceLiberationDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "ThunderingMephisStrike",
        label: "Strike DMG",
        description: `Transform into Thundering Mephis, engaging in a rapid assault of up to 6 strikes. The first 5 strikes deal <span class="param">82.88%/95.31%/107.74%/120.18%/132.61%</span> Electro DMG each, while the final strike inflicts <span class="param">118.40%/136.16%/153.92%/171.68%/189.44%</span> Electro DMG, with an additional <span class="param">19.73%/22.69%/25.65%/28.61%/31.57%</span> Electro DMG from the thunder.`,
        talents: {
          "1": "82.88%*5 + 118.40% + 19.73%",
          "2": "95.31%*5 + 136.16% + 22.69%",
          "3": "107.74%*5 + 153.92% + 25.65%",
          "4": "120.18%*5 + 171.68% + 28.61%",
          "5": "132.61%*5 + 189.44% + 31.57%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VoidThunder"],
  },
  TickTack: {
    key: "TickTack",
    name: "Tick Tack",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TickTack.webp",
    details: `<span class="description">Summon a Tick Tack that charges and bites the enemy. The charge from Tick Tack will deal <span class="param">42.80%/49.22%/55.64%/62.06%/68.48%</span> Havoc DMG to the enemy, and the bite will deal <span class="param">64.20%/73.83%/83.46%/93.09%/102.72%</span> Havoc DMG to the enemy. Reduces enemy Vibration Strength by up to <span class="param">5.00%</span> during <span class="param">5</span>s.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["HavocEclipse", "RejuvenatingGlow", "LingeringTunes"],
  },
  TrafficIlluminator: {
    key: "TrafficIlluminator",
    name: "Traffic Illuminator",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TrafficIlluminator.webp",
    details: `<span class="description">Summon a Traffic Illuminator, immobilizing enemies for up to <span class="param">1</span>s. The immobilization will be lifted once the enemy is hit.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["VoidThunder", "SierraGale", "MoltenRift"],
  },
  TremorWarrior: {
    key: "TremorWarrior",
    name: "Tremor Warrior",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TremorWarrior.webp",
    details: `<span class="description">Transform into a Tremor Warrior and viciously attack enemies in the front, dealing <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Electro DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["HaloofStarryRadiance", "ChromaticFoam", "WishesofQuietSnowfall"],
  },
  TwinNovaCollapsarBlade: {
    key: "TwinNovaCollapsarBlade",
    alwaysEnabled: true,
    name: "Twin Nova: Collapsar Blade",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TwinNovaCollapsarBlade.webp",
    details: `<span class="description">Transform into a Twin Nova: Collapsar Blade to rapidly fire at enemies for 5s, with each attack dealing <span class="param">1.12%/1.34%/1.56%/1.79%/2.01%</span> Electro DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Electro DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">8</span>s.
    If Twin Nova: Nebulous Cannon is equipped in another slot on the Resonator:
    - Casting Echo Skill in succession transforms you into Collapsar Blade and Nebulous Cannon alternately and is considered casting Echo skills of the same name.
    - DMG dealt by Twin Nova: Collapsar Blade becomes Spectro DMG. The Electro DMG Bonus gained from equipping it in the main slot is turned into Spectro DMG Bonus.
    - Casting Basic Attacks grants <span class="param">1</span> stack of Dyad Origins. Casting Resonance Skill grants <span class="param">3</span> stacks of Dyad Origins. Dyad Origins can stack up to <span class="param">6</span> times and lasts for <span class="param">8</span>s. Each stack increases Echo Skill DMG by <span class="param">10%</span>, and all stacks are cleared after this Echo Skill ends.
    - This skill is capped at <span class="param">2</span> uses. Initially, this skill can be used <span class="param">2</span> times, with 1 use added every <span class="param">8</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TwinNovaCollapsarBladeRapidFireDMG",
        label: "Rapid Fire DMG",
        description: `Transform into Twin Nova: Collapsar Blade to rapidly fire at enemies for 5s, with each attack dealing 1.34%/1.56%/1.79%/2.01% Electro DMG.`,
        talents: {
          "1": "1.12%",
          "2": "1.34%",
          "3": "1.56%",
          "4": "1.79%",
          "5": "2.01%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["RiteofGildedRevelation", "TrailblazingStar", "SoundofTrueName"],
  },
  TwinNovaNebulousCannon: {
    key: "TwinNovaNebulousCannon",
    alwaysEnabled: true,
    name: "Twin Nova: Nebulous Cannon",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/TwinNovaNebulousCannon.webp",
    details: `<span class="description">Transform into a Twin Nova: Nebulous Cannon to slash enemies twice, with each attack dealing <span class="param">44.73%/53.67%/62.62%/71.56%/80.51%</span> Spectro DMG.
    The Resonator with this Echo equipped in the main slot gains <span class="param">12.00%</span> Spectro DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus.
    CD: <span class="param">8</span>s.
    If Twin Nova: Collapsar Blade is equipped in another slot on the Resonator:
    - Casting Echo Skill in succession transforms you into Nebulous Cannon and Collapsar Blade alternately and is considered casting Echo skills of the same name. The DMG Bonus from the Echo in the main slot remains unchanged.
    - DMG dealt by Twin Nova: Collapsar Blade becomes Spectro DMG.
    - Casting Basic Attacks grants <span class="param">1</span> stack of Dyad Origins. Casting Resonance Skill grants <span class="param">3</span> stacks of Dyad Origins. Dyad Origins can stack up to <span class="param">6</span> times and lasts for <span class="param">8</span>s. Each stack increases Echo Skill DMG by <span class="param">10%</span>, and all stacks are cleared after this Echo Skill ends.
    -This skill is capped at <span class="param">2</span> uses. Initially, this skill can be used <span class="param">2</span> times, with 1 use added every <span class="param">8</span>s.</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "TwinNovaNebulousCannonSlashDMG",
        label: "Slash DMG",
        description: `Transform into a Twin Nova: Nebulous Cannon to slash enemies twice, with each attack dealing <span class="Highlight">53.67%/62.62%/71.56%/80.51%</span> Spectro DMG.`,
        talents: {
          "1": "44.73%*2",
          "2": "53.67%*2",
          "3": "62.62%*2",
          "4": "71.56%*2",
          "5": "80.51%*2",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["RiteofGildedRevelation", "ChromaticFoam"],
  },
  VanguardJunrock: {
    key: "VanguardJunrock",
    name: "Vanguard Junrock",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VanguardJunrock.webp",
    details: `<span class="description">Summon a Vanguard Junrock that charges forward, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Physical DMG to enemies in its path.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["RejuvenatingGlow", "VoidThunder", "LingeringTunes"],
  },
  VioletFeatheredHeron: {
    key: "VioletFeatheredHeron",
    name: "Violet-Feathered Heron",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VioletFeatheredHeron.webp",
    details: `<span class="description">Transform into Violet-Feathered Heron and enter a Parry Stance. Counterattack when the Parry stance is over, dealing <span class="param">180.00%/207.00%/234.00%/261.00%/288.00%</span> Electro DMG. If attacked during Parry Stance, you can counterattack in advance and additionally recover <span class="param">5</span> Concerto Energy.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "VioletFeatheredHeron",
        label: "Counter Attack DMG",
        description: `Transform into Violet-Feathered Heron and enter a Parry Stance. Counterattack when the Parry stance is over, dealing <span class="param">180.00%/207.00%/234.00%/261.00%/288.00%</span> Electro DMG.`,
        talents: {
          "1": "180.00%",
          "2": "207.00%",
          "3": "234.00%",
          "4": "261.00%",
          "5": "288.00%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["MoltenRift", "VoidThunder"],
  },
  ViridblazeSaurian: {
    key: "ViridblazeSaurian",
    name: "Viridblaze Saurian",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ViridblazeSaurian.webp",
    details: `<span class="description">Summon a Viridblaze Saurian to continuously spit fire, dealing <span class="param">10.70%/12.31%/13.91%/15.52%/17.12%</span> Fusion DMG 10 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["MoonlitClouds", "MoltenRift"],
  },
  VitreumDancer: {
    key: "VitreumDancer",
    alwaysEnabled: true,
    name: "Vitreum Dancer",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VitreumDancer.webp",
    details: `<span class="description">Transform into Vitreum Dancer and attack surrounding enemies, dealing <span class="param">174.00%/208.80%/243.60%/278.40%/313.20%</span> Electro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Electro DMG Bonus.
    CD: <span class="param">20</span>s.</span>`,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "VitreumDancerDMG",
        label: "Vitreum Dancer DMG",
        description: `Transform into Vitreum Dancer and attack surrounding enemies, dealing 208.80%/243.60%/278.40%/313.20% Electro DMG.`,
        talents: {
          "1": "174.00%",
          "2": "208.80%",
          "3": "243.60%",
          "4": "278.40%",
          "5": "313.20%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["EmpyreanAnthem", "EternalRadiance"],
  },
  VoidwingMoth: {
    key: "VoidwingMoth",
    name: "Voidwing Moth",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VoidwingMoth.webp",
    details: `<span class="description">{Cus:Ipt,Touch=Tap PC=Press Gamepad=Press} Echo Skill to transform into Voidwing Moth, dealing <span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span> Spectro DMG to nearby enemies.
    Hold Echo Skill to continuously attack, dealing up to 12 instances of <span class="param">27.41%/32.89%/38.37%/43.85%/49.33%</span> Spectro DMG.
    Within <span class="param">15</span>s after using this Echo skill, casting Outro Skill increases the incoming Resonator's ATK by <span class="param">12.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">25</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "VoidwingMothTransformDMG",
        label: "Voidwing Transform DMG",
        description: `Press Echo Skill to transform into Voidwing Moth, dealing 270.00%/315.00%/360.00%/405.00% Spectro DMG to nearby enemies.`,
        talents: {
          "1": "225.00%",
          "2": "270.00%",
          "3": "315.00%",
          "4": "360.00%",
          "5": "405.00%",
        },
        type: "Echo",
        element: "Spectro",
      },
      {
        key: "VoidwingMothHoldDMG",
        label: "Voidwing Moth Hold DMG",
        description: `Hold Echo Skill to continuously attack, dealing up to 12 instances of 32.89%/38.37%/43.85%/49.33% Spectro DMG.`,
        talents: {
          "1": "27.41%*12",
          "2": "32.89%*12",
          "3": "38.37%*12",
          "4": "43.85%*12",
          "5": "49.33%*12",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["ReelofSplicedMemories"],
  },
  VoltscourgeStalker: {
    key: "VoltscourgeStalker",
    name: "Voltscourge Stalker",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VoltscourgeStalker.webp",
    details: `<span class="description">Summon a Voltscourge Stalker to perform 3 stages of attacks on enemies, each dealing <span class="param">24.00%/28.80%/33.60%/38.40%/43.20%</span> Electro DMG.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["EmpyreanAnthem", "MidnightVeil"],
  },
  WhiffWhaff: {
    key: "WhiffWhaff",
    name: "Whiff Whaff",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/WhiffWhaff.webp",
    details: `<span class="description">Summon a Whiff Whaff that triggers an air explosion, dealing <span class="param">32.10%/36.92%/41.73%/46.55%/51.36%</span> Aero DMG and produce a Low-pressure Zone. The Low-pressure Zone continuously pulls enemies nearby towards the center for <span class="param">2</span>s, dealing <span class="param">12.48%/14.35%/16.22%/18.10%/19.97%</span> Aero DMG up to 6 times.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["RejuvenatingGlow", "MoonlitClouds", "SierraGale"],
  },
  WindlashColeoid: {
    key: "WindlashColeoid",
    name: "Windlash Coleoid",
    class: "Elite",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/WindlashColeoid.webp",
    details: `<span class="description">Transform into a Windlash Coleoid to kick enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Aero DMG.
    CD: <span class="param">15</span>s.</span>`,
    modifiers: [],
    actions: [
      {
        key: "WindlashColeoidKickDMG",
        label: "Kick DMG",
        description: `Transform into a Windlash Coleoid to kick enemies, dealing <span class="Highlight">178.80%/208.60%/238.40%/268.20%</span> Aero DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["RiteofGildedRevelation", "WishesofQuietSnowfall"],
  },
  YoungRoseshroom: {
    key: "YoungRoseshroom",
    name: "Baby Roseshroom",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/BabyRoseshroom.webp",
    details: `<span class="description">Summon a Baby Roseshroom that fires a laser, dealing <span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Havoc DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["SierraGale", "HavocEclipse"],
  },
  ZigZag: {
    key: "ZigZag",
    name: "Zig Zag",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ZigZag.webp",
    details: `<span class="description">Summon a Zig Zag that detonates Spectro energy, dealing <span class="param">30.00%+60/34.50%+69/39.00%+78/43.50%+87/48.00%+96</span> Spectro DMG and creating a Stagnation Zone that lasts 1.8s.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [],
    sets: ["CelestialLight", "MoonlitClouds", "LingeringTunes"],
  },
  ZipZap: {
    key: "ZipZap",
    name: "Zip Zap",
    class: "Common",
    image:
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ZipZap.webp",
    details: `<span class="description">Summon a Zip Zap to launch spinning attacks at enemies, dealing <span class="param">14.40%/17.28%/20.16%/23.04%/25.92%</span> Electro DMG 5 times.
    CD: <span class="param">8</span>s.</span>`,
    modifiers: [],
    actions: [],
    sets: ["PactofNeonlightLeap", "RiteofGildedRevelation", "ChromaticFoam", "SoundofTrueName"],
  },
  BoomieZoomie: {
    key: "BoomieZoomie",
    name: "Boomie Zoomie",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31112_UI.webp",
    details: `<span class="description">Summon a Boomie Zoomie to ram enemies, dealing <span class="param">68.48%/82.17%/95.87%/109.56%/123.26%</span> Fusion DMG, followed by 6 instances of <span class="param">6.42%/7.70%/8.98%/10.27%/11.55%</span> Fusion DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "BoomieZoomieRamDMG",
        label: "Ram DMG",
        description: `Ram DMG: <span class="param">68.48%/82.17%/95.87%/109.56%/123.26%</span> Fusion DMG.`,
        talents: {
          "1": "68.48%",
          "2": "82.17%",
          "3": "95.87%",
          "4": "109.56%",
          "5": "123.26%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "BoomieZoomieFollowUpDMG",
        label: "Follow-up DMG",
        description: `Follow-up DMG: <span class="param">6.42%/7.70%/8.98%/10.27%/11.55%</span> ×6 Fusion DMG.`,
        talents: {
          "1": "6.42%*6",
          "2": "7.70%*6",
          "3": "8.98%*6",
          "4": "10.27%*6",
          "5": "11.55%*6",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  BoomieZoomieFractured: {
    key: "BoomieZoomieFractured",
    name: "Boomie Zoomie: Fractured",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31113_UI.webp",
    details: `<span class="description">Summon a Boomie Zoomie: Fractured to ram enemies, dealing <span class="param">68.48%/82.17%/95.87%/109.56%/123.26%</span> Fusion DMG, followed by 6 instances of <span class="param">6.42%/7.70%/8.98%/10.27%/11.55%</span> Fusion DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "BoomieZoomieFracturedRamDMG",
        label: "Ram DMG",
        description: `Ram DMG: <span class="param">68.48%/82.17%/95.87%/109.56%/123.26%</span> Fusion DMG.`,
        talents: {
          "1": "68.48%",
          "2": "82.17%",
          "3": "95.87%",
          "4": "109.56%",
          "5": "123.26%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "BoomieZoomieFracturedFollowUpDMG",
        label: "Follow-up DMG",
        description: `Follow-up DMG: <span class="param">6.42%/7.70%/8.98%/10.27%/11.55%</span> ×6 Fusion DMG.`,
        talents: {
          "1": "6.42%*6",
          "2": "7.70%*6",
          "3": "8.98%*6",
          "4": "10.27%*6",
          "5": "11.55%*6",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  Ceto: {
    key: "Ceto",
    alwaysEnabled: true,
    name: "Ceto",
    class: "Overlord",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34034_UI.webp",
    details: `<span class="description">Summon Ceto to attack enemies, dealing <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Spectro DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Spectro DMG Bonus.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Spectro",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "CetoDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">152.00%/182.40%/212.80%/243.20%/273.60%</span> Spectro DMG.`,
        talents: {
          "1": "152.00%",
          "2": "182.40%",
          "3": "212.80%",
          "4": "243.20%",
          "5": "273.60%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  DeepDigger: {
    key: "DeepDigger",
    name: "Deep Digger",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31106_UI.webp",
    details: `<span class="description">Transform into a Deep Digger and charge at enemies, dealing <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Glacio DMG. Directions can be adjusted while charging.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "DeepDiggerChargeDMG",
        label: "Charge DMG",
        description: `Charge DMG: <span class="param">114.00%/136.80%/159.60%/182.40%/205.20%</span> Glacio DMG.`,
        talents: {
          "1": "114.00%",
          "2": "136.80%",
          "3": "159.60%",
          "4": "182.40%",
          "5": "205.20%",
        },
        type: "Echo",
        element: "Glacio",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  IbarV2Blast: {
    key: "IbarV2Blast",
    name: "Ibar V2: Blast",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32080_UI.webp",
    details: `<span class="description">Summon an Ibar V2: Blast to slam heavily into enemies, dealing <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Electro DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "IbarV2BlastSlamDMG",
        label: "Slam DMG",
        description: `Slam DMG: <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Electro DMG.`,
        talents: {
          "1": "132.00%",
          "2": "158.40%",
          "3": "184.80%",
          "4": "211.20%",
          "5": "237.60%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  IbarV2Laser: {
    key: "IbarV2Laser",
    name: "Ibar V2: Laser",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32079_UI.webp",
    details: `<span class="description">Summon an Ibar V2: Laser to strafe all enemies ahead, dealing <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Electro DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "IbarV2LaserStrafeDMG",
        label: "Strafe DMG",
        description: `Strafe DMG: <span class="param">132.00%/158.40%/184.80%/211.20%/237.60%</span> Electro DMG.`,
        talents: {
          "1": "132.00%",
          "2": "158.40%",
          "3": "184.80%",
          "4": "211.20%",
          "5": "237.60%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  IronRoar: {
    key: "IronRoar",
    name: "Iron Roar",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32077_UI.webp",
    details: `<span class="description">Summon an Iron Roar to deal 1 instance of <span class="param">42.80%/51.36%/59.92%/68.48%/77.04%</span> and 1 instance of <span class="param">64.20%/77.04%/89.88%/102.72%/115.56%</span> Spectro DMG to enemies.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "IronRoarDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">42.80%/51.36%/59.92%/68.48%/77.04%</span> and <span class="param">64.20%/77.04%/89.88%/102.72%/115.56%</span> Spectro DMG.`,
        talents: {
          "1": "42.80%+64.20%",
          "2": "51.36%+77.04%",
          "3": "59.92%+89.88%",
          "4": "68.48%+102.72%",
          "5": "77.04%+115.56%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  IronRoarFractured: {
    key: "IronRoarFractured",
    name: "Iron Roar: Fractured",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32078_UI.webp",
    details: `<span class="description">Transform into an Iron Roar: Fractured and slam heavily into enemies, dealing <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "IronRoarFracturedSlamDMG",
        label: "Slam DMG",
        description: `Slam DMG: <span class="param">149.00%/178.80%/208.60%/238.40%/268.20%</span> Spectro DMG.`,
        talents: {
          "1": "149.00%",
          "2": "178.80%",
          "3": "208.60%",
          "4": "238.40%",
          "5": "268.20%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  MirabelleMbd01: {
    key: "MirabelleMbd01",
    name: "Mirabelle MBD-01",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31107_UI.webp",
    details: `<span class="description">Summon a Mirabelle MBD-01 to continuously attack enemies, dealing up to 2 instances of <span class="param">21.40%/25.68%/29.96%/34.24%/38.52%</span> and 4 instances of <span class="param">16.05%/19.26%/22.47%/25.68%/28.89%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "MirabelleMbd01DMG",
        label: "Continuous Attack DMG",
        description: `Continuous Attack DMG: <span class="param">21.40%/25.68%/29.96%/34.24%/38.52%</span> ×2 and <span class="param">16.05%/19.26%/22.47%/25.68%/28.89%</span> ×4 Spectro DMG.`,
        talents: {
          "1": "21.40%*2+16.05%*4",
          "2": "25.68%*2+19.26%*4",
          "3": "29.96%*2+22.47%*4",
          "4": "34.24%*2+25.68%*4",
          "5": "38.52%*2+28.89%*4",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  MirabelleMbd01Fractured: {
    key: "MirabelleMbd01Fractured",
    name: "Mirabelle MBD-01: Fractured",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31114_UI.webp",
    details: `<span class="description">Summon a Mirabelle MBD-01: Fractured to continuously attack enemies, dealing up to 2 instances of <span class="param">21.40%/25.68%/29.96%/34.24%/38.52%</span> and 4 instances of <span class="param">16.05%/19.26%/22.47%/25.68%/28.89%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "MirabelleMbd01FracturedDMG",
        label: "Continuous Attack DMG",
        description: `Continuous Attack DMG: <span class="param">21.40%/25.68%/29.96%/34.24%/38.52%</span> ×2 and <span class="param">16.05%/19.26%/22.47%/25.68%/28.89%</span> ×4 Spectro DMG.`,
        talents: {
          "1": "21.40%*2+16.05%*4",
          "2": "25.68%*2+19.26%*4",
          "3": "29.96%*2+22.47%*4",
          "4": "34.24%*2+25.68%*4",
          "5": "38.52%*2+28.89%*4",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  Polemos: {
    key: "Polemos",
    name: "Polemos",
    class: "Overlord",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34035_UI.webp",
    details: `<span class="description">Summon Polemos to attack enemies from the air, dealing 1 instance of <span class="param">22.80%/27.36%/31.92%/36.48%/41.04%</span> and 6 instances of <span class="param">5.06%/6.07%/7.08%/8.09%/9.12%</span> Fusion DMG, and then dive down to deal <span class="param">98.80%/118.56%/138.32%/158.08%/177.84%</span> Fusion DMG.
    Casting Outro Skill within <span class="param">15</span>s after summoning Polemos increases the incoming Resonator's ATK by <span class="param">10.00%</span> for <span class="param">15</span>s.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "PolemosAerialDMG",
        label: "Aerial Assault DMG",
        description: `Aerial Assault DMG: <span class="param">22.80%/27.36%/31.92%/36.48%/41.04%</span> and <span class="param">5.06%/6.07%/7.08%/8.09%/9.12%</span> ×6 Fusion DMG.`,
        talents: {
          "1": "22.80%+5.06%*6",
          "2": "27.36%+6.07%*6",
          "3": "31.92%+7.08%*6",
          "4": "36.48%+8.09%*6",
          "5": "41.04%+9.12%*6",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "PolemosDiveDMG",
        label: "Dive DMG",
        description: `Dive DMG: <span class="param">98.80%/118.56%/138.32%/158.08%/177.84%</span> Fusion DMG.`,
        talents: {
          "1": "98.80%",
          "2": "118.56%",
          "3": "138.32%",
          "4": "158.08%",
          "5": "177.84%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  R8DioLdr600: {
    key: "R8DioLdr600",
    name: "R8-DIO LDR600",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31110_UI.webp",
    details: `<span class="description">Transform into a R<span class="param">8</span>-DIO LDR600 and ram enemies, dealing 2 instances of <span class="param">57.00%/68.40%/79.80%/91.20%/102.60%</span> Electro DMG.
    CD: 8s</span>`,
    modifiers: [],
    actions: [
      {
        key: "R8DioLdr600RamDMG",
        label: "Ram DMG",
        description: `Ram DMG: <span class="param">57.00%/68.40%/79.80%/91.20%/102.60%</span> ×2 Electro DMG.`,
        talents: {
          "1": "57.00%*2",
          "2": "68.40%*2",
          "3": "79.80%*2",
          "4": "91.20%*2",
          "5": "102.60%*2",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  R8DioLdr600Fractured: {
    key: "R8DioLdr600Fractured",
    name: "R8-DIO LDR600: Fractured",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31111_UI.webp",
    details: `<span class="description">Summon a R<span class="param">8</span>-DIO LDR600: Fractured to attack enemies, dealing 1 instance of <span class="param">28.80%/34.56%/40.32%/46.08%/51.84%</span> and 1 instance of <span class="param">43.20%/51.84%/60.48%/69.12%/77.76%</span> Electro DMG.
    CD: 8s</span>`,
    modifiers: [],
    actions: [
      {
        key: "R8DioLdr600FracturedDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">28.80%/34.56%/40.32%/46.08%/51.84%</span> and <span class="param">43.20%/51.84%/60.48%/69.12%/77.76%</span> Electro DMG.`,
        talents: {
          "1": "28.80%+43.20%",
          "2": "34.56%+51.84%",
          "3": "40.32%+60.48%",
          "4": "46.08%+69.12%",
          "5": "51.84%+77.76%",
        },
        type: "Echo",
        element: "Electro",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  ReminiscenceSatoris: {
    key: "ReminiscenceSatoris",
    alwaysEnabled: true,
    name: "Reminiscence: Satoris",
    class: "Calamity",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34038_UI.webp",
    details: `<span class="description">Cast Echo Skill to deal Spectro DMG equal to <span class="param">5.22%/6.27%/7.31%/8.36%/9.40%</span> of the Resonator's Max HP and summon 6 thunderbolts, each dealing Spectro DMG equal to <span class="param">0.71%/0.85%/0.99%/1.14%/1.28%</span> of the Resonator's Max HP.
    The Resonator with this Echo equipped in their main slot gains <span class="param">10.00%</span> Energy Regen.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "EnergyRegen",
        modifierValue: 0.1,
      },
    ],
    actions: [
      {
        key: "ReminiscenceSatorisEchoSkillDMG",
        label: "Echo Skill DMG",
        description: `Echo Skill DMG: <span class="param">5.22%/6.27%/7.31%/8.36%/9.40%</span> Spectro DMG (of Max HP).`,
        talents: {
          "1": "5.22%",
          "2": "6.27%",
          "3": "7.31%",
          "4": "8.36%",
          "5": "9.40%",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
      {
        key: "ReminiscenceSatorisThunderboltDMG",
        label: "Thunderbolt DMG",
        description: `Thunderbolt DMG: <span class="param">0.71%/0.85%/0.99%/1.14%/1.28%</span> ×6 Spectro DMG (of Max HP).`,
        talents: {
          "1": "0.71%*6",
          "2": "0.85%*6",
          "3": "0.99%*6",
          "4": "1.14%*6",
          "5": "1.28%*6",
        },
        type: "Echo",
        element: "Spectro",
        attribute: "hp",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  ScavengingMiner: {
    key: "ScavengingMiner",
    name: "Scavenging Miner",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31108_UI.webp",
    details: `<span class="description">Summon a Scavenging Miner to hurl objects at enemies, dealing <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Aero DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ScavengingMinerThrowDMG",
        label: "Throw DMG",
        description: `Throw DMG: <span class="param">72.00%/86.40%/100.80%/115.20%/129.60%</span> Aero DMG.`,
        talents: {
          "1": "72.00%",
          "2": "86.40%",
          "3": "100.80%",
          "4": "115.20%",
          "5": "129.60%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  ScavengingMinerFractured: {
    key: "ScavengingMinerFractured",
    name: "Scavenging Miner: Fractured",
    class: "Common",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_31109_UI.webp",
    details: `<span class="description">Transform into a Scavenging Miner: Fractured and charge into enemies, dealing 1 instance of <span class="param">22.80%/27.36%/31.92%/36.48%/41.04%</span> and 1 instance of <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Aero DMG.
    CD: <span class="param">8</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "ScavengingMinerFracturedChargeDMG",
        label: "Charge DMG",
        description: `Charge DMG: <span class="param">22.80%/27.36%/31.92%/36.48%/41.04%</span> and <span class="param">91.20%/109.44%/127.68%/145.92%/164.16%</span> Aero DMG.`,
        talents: {
          "1": "22.80%+91.20%",
          "2": "27.36%+109.44%",
          "3": "31.92%+127.68%",
          "4": "36.48%+145.92%",
          "5": "41.04%+164.16%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  SpinySaucer: {
    key: "SpinySaucer",
    name: "Spiny Saucer",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32081_UI.webp",
    details: `<span class="description">Summon a Spiny Saucer to attack enemies, dealing <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Spectro DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "SpinySaucerDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">107.00%/128.40%/149.80%/171.20%/192.60%</span> Spectro DMG.`,
        talents: {
          "1": "107.00%",
          "2": "128.40%",
          "3": "149.80%",
          "4": "171.20%",
          "5": "192.60%",
        },
        type: "Echo",
        element: "Spectro",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  WreckbornSiren: {
    key: "WreckbornSiren",
    alwaysEnabled: true,
    name: "Wreckborn Siren",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32072_UI.webp",
    details: `<span class="description">Summon a Wreckborn Siren to attack enemies, dealing <span class="param">121.60%/145.92%/170.24%/194.56%/218.88%</span> Aero DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus. Entering the field with an Intro Skill also summons the Wreckborn Siren, dealing <span class="param">30.40%/36.48%/42.56%/48.64%/54.72%</span> Aero DMG to enemies.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "WreckbornSirenDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">121.60%/145.92%/170.24%/194.56%/218.88%</span> Aero DMG.`,
        talents: {
          "1": "121.60%",
          "2": "145.92%",
          "3": "170.24%",
          "4": "194.56%",
          "5": "218.88%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "WreckbornSirenIntroDMG",
        label: "Intro Summon DMG",
        description: `Intro Summon DMG: <span class="param">30.40%/36.48%/42.56%/48.64%/54.72%</span> Aero DMG.`,
        talents: {
          "1": "30.40%",
          "2": "36.48%",
          "3": "42.56%",
          "4": "48.64%",
          "5": "54.72%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  WreckbornSirenFractured: {
    key: "WreckbornSirenFractured",
    alwaysEnabled: true,
    name: "Wreckborn Siren: Fractured",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32073_UI.webp",
    details: `<span class="description">Summon a Wreckborn Siren: Fractured to attack enemies, dealing <span class="param">121.60%/145.92%/170.24%/194.56%/218.88%</span> Aero DMG.
    The Resonator with this Echo equipped in their main slot gains <span class="param">12.00%</span> Aero DMG Bonus and <span class="param">12.00%</span> Basic Attack DMG Bonus. Entering the field with an Intro Skill also summons the Wreckborn Siren: Fractured, dealing <span class="param">30.40%/36.48%/42.56%/48.64%/54.72%</span> Aero DMG to enemies.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.12,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.12,
      },
    ],
    actions: [
      {
        key: "WreckbornSirenFracturedDMG",
        label: "Summon DMG",
        description: `Summon DMG: <span class="param">121.60%/145.92%/170.24%/194.56%/218.88%</span> Aero DMG.`,
        talents: {
          "1": "121.60%",
          "2": "145.92%",
          "3": "170.24%",
          "4": "194.56%",
          "5": "218.88%",
        },
        type: "Echo",
        element: "Aero",
      },
      {
        key: "WreckbornSirenFracturedIntroDMG",
        label: "Intro Summon DMG",
        description: `Intro Summon DMG: <span class="param">30.40%/36.48%/42.56%/48.64%/54.72%</span> Aero DMG.`,
        talents: {
          "1": "30.40%",
          "2": "36.48%",
          "3": "42.56%",
          "4": "48.64%",
          "5": "54.72%",
        },
        type: "Echo",
        element: "Aero",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  WreckShark: {
    key: "WreckShark",
    name: "Wreck Shark",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32074_UI.webp",
    details: `<span class="description">Summon a Wreck Shark to attack enemies from a distance, dealing up to 8 instances of <span class="param">13.37%/16.04%/18.71%/21.39%/24.06%</span> Fusion DMG, and then dive at enemies to deal <span class="param">25.01%/30.01%/35.01%/40.01%/45.01%</span> Fusion DMG.
    CD: <span class="param">20</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "WreckSharkRangedDMG",
        label: "Ranged DMG",
        description: `Ranged DMG: <span class="param">13.37%/16.04%/18.71%/21.39%/24.06%</span> ×8 Fusion DMG.`,
        talents: {
          "1": "13.37%*8",
          "2": "16.04%*8",
          "3": "18.71%*8",
          "4": "21.39%*8",
          "5": "24.06%*8",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "WreckSharkDiveDMG",
        label: "Dive DMG",
        description: `Dive DMG: <span class="param">25.01%/30.01%/35.01%/40.01%/45.01%</span> Fusion DMG.`,
        talents: {
          "1": "25.01%",
          "2": "30.01%",
          "3": "35.01%",
          "4": "40.01%",
          "5": "45.01%",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["VowforTomorrow"],
  },
  WreckSharkBlast: {
    key: "WreckSharkBlast",
    name: "Wreck Shark: Blast",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32075_UI.webp",
    details: `<span class="description">Summon a Wreck Shark: Blast to attack enemies from a distance, dealing up to 8 instances of <span class="param">13.37%/16.04%/18.71%/21.39%/24.06%</span> Fusion DMG.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "WreckSharkBlastRangedDMG",
        label: "Ranged DMG",
        description: `Ranged DMG: <span class="param">13.37%/16.04%/18.71%/21.39%/24.06%</span> ×8 Fusion DMG.`,
        talents: {
          "1": "13.37%*8",
          "2": "16.04%*8",
          "3": "18.71%*8",
          "4": "21.39%*8",
          "5": "24.06%*8",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
  WreckSharkSwift: {
    key: "WreckSharkSwift",
    name: "Wreck Shark: Swift",
    class: "Elite",
    image:
      "https://s3-storage-api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32076_UI.webp",
    details: `<span class="description">Transform into a Wreck Shark: Swift to burst out of the ground, dealing <span class="param">59.60%/71.52%/83.44%/95.36%/107.28%</span> Fusion DMG, and then plunge to deal 3 instances of <span class="param">29.80%/35.76%/41.72%/47.68%/53.64%</span> Fusion DMG to enemies.
    CD: <span class="param">15</span>s</span>`,
    modifiers: [],
    actions: [
      {
        key: "WreckSharkSwiftBurstDMG",
        label: "Burst DMG",
        description: `Burst DMG: <span class="param">59.60%/71.52%/83.44%/95.36%/107.28%</span> Fusion DMG.`,
        talents: {
          "1": "59.60%",
          "2": "71.52%",
          "3": "83.44%",
          "4": "95.36%",
          "5": "107.28%",
        },
        type: "Echo",
        element: "Fusion",
      },
      {
        key: "WreckSharkSwiftPlungeDMG",
        label: "Plunge DMG",
        description: `Plunge DMG: <span class="param">29.80%/35.76%/41.72%/47.68%/53.64%</span> ×3 Fusion DMG.`,
        talents: {
          "1": "29.80%*3",
          "2": "35.76%*3",
          "3": "41.72%*3",
          "4": "47.68%*3",
          "5": "53.64%*3",
        },
        type: "Echo",
        element: "Fusion",
      },
    ],
    sets: ["ThornsofAmbition"],
  },
};
