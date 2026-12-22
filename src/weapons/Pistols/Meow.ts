const weaponInfo: WeaponInfo = {
  name: "Meow",
  image: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/Meow.png",
  description: "Everyone is just figuring out life as they go, so why not take it easy? Leave your worries to the wheel and tomorrow.\nIt's alright to stop and shed a few tears. When you wake from your dreams, just stretch out beneath the sunshine like a cat, long and leisurely.",
  type: "Pistols",
  rarity: 5,
  passiveName: "Old Dreams, New Light",
  passiveValue: "Max HP is increased by 12%/15%/18%/21%/24%. Casting Resonance Liberation restores 8/10/12/14/16 points of Concerto Energy for the wielder, triggered once every 20s. Each time the wielder consumes HP equal to at least 10% of their Max HP through their own skills or effects, they gain 1 stack of Final Blaze for 10s, stacking up to 3 times. At 3 stacks of Final Blaze, consume all stacks of Final Blaze to increase the ATK of all nearby Resonators in the team by 20%/25%/30%/35%/40% for 30s. Effects of the same name do not stack.",
  passiveData: [
    {
      key: "MeowHP",
      hasStacks: false,
      modifier: "HP",
      modifierByRefinement: {
        "1": 0.12,
        "2": 0.15,
        "3": 0.18,
        "4": 0.21,
        "5": 0.24,
      },
      details:
        `Max HP is increased by <span class="param">12%/15%/18%/21%/24%</span>.`,
      alwaysEnabled: true,
    },
    {
      key: "MeowATK",
      hasStacks: false,
      modifier: "ATK",
      modifierByRefinement: {
        "1": 0.2,
        "2": 0.25,
        "3": 0.3,
        "4": 0.35,
        "5": 0.4,
      },
      details:
        `Each time the wielder consumes HP equal to at least 10% of their Max HP through their own skills or effects, they gain 1 stack of Final Blaze for 10s, stacking up to 3 times. At 3 stacks, all stacks are consumed to increase the ATK of all nearby Resonators in the team by <span class="param">20%/25%/30%/35%/40%</span> for 30s. Effects of the same name do not stack.`,
      alwaysEnabled: false,
    },
  ],
};

const weaponData: WeaponData = {
  "1": {
    attack: 33,
    modifier: "EnergyRegen",
    modifierValue: 0.171,
  },
  "20": {
    attack: 85,
    modifier: "EnergyRegen",
    modifierValue: 0.304,
  },
  "40": {
    attack: 163,
    modifier: "EnergyRegen",
    modifierValue: 0.438,
  },
  "50": {
    attack: 213,
    modifier: "EnergyRegen",
    modifierValue: 0.504,
  },
  "60": {
    attack: 263,
    modifier: "EnergyRegen",
    modifierValue: 0.571,
  },
  "70": {
    attack: 312,
    modifier: "EnergyRegen",
    modifierValue: 0.637,
  },
  "80": {
    attack: 362,
    modifier: "EnergyRegen",
    modifierValue: 0.704,
  },
  "90": {
    attack: 412,
    modifier: "EnergyRegen",
    modifierValue: 0.77,
  },
  "20+": {
    attack: 107,
    modifier: "EnergyRegen",
    modifierValue: 0.304,
  },
  "40+": {
    attack: 185,
    modifier: "EnergyRegen",
    modifierValue: 0.438,
  },
  "50+": {
    attack: 235,
    modifier: "EnergyRegen",
    modifierValue: 0.504,
  },
  "60+": {
    attack: 285,
    modifier: "EnergyRegen",
    modifierValue: 0.571,
  },
  "70+": {
    attack: 334,
    modifier: "EnergyRegen",
    modifierValue: 0.637,
  },
  "80+": {
    attack: 384,
    modifier: "EnergyRegen",
    modifierValue: 0.704,
  },
};

export function getWeaponInfo(): WeaponInfo {
  return weaponInfo;
}

export function getWeaponData(): WeaponData {
  return weaponData;
}

export function getWeaponDataByLevel(level: string): WeaponLevelData {
  return weaponData[level];
}

export function getWeapon() {
  return {
    info: weaponInfo,
    data: weaponData,
    getWeaponInfo,
    getWeaponData,
    getWeaponDataByLevel,
  };
}
