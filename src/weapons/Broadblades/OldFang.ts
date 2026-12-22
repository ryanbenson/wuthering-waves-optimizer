const weaponInfo: WeaponInfo = {
  name: "Old Fang",
  image: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/OldFang.png",
  description: "Sand has long buried the old fang of the young cur.\nIt belonged to Calcharo in his younger days. The inner hilt of the sword bears newly carved words: \"An eye for an eye.\"",
  type: "Broadblade",
  rarity: 4,
  passiveName: "Bone Grip",
  passiveValue: "Grants 12%/15%/18%/21%/24% Resonance Liberation DMG Bonus.\nWhen Calcharo is the wielder:\n- After dealing Resonance Liberation DMG, the Crit. DMG of his Resonance Liberation DMG is increased by 12%/15%/18%/21%/24% for 30/30/30/30/30s, triggered 1/1/1/1/1 {Cus:Sap,S=time P=times SapTag=3} every 0.5/0.5/0.5/0.5/0.5s, stacking up to 3/3/3/3/3 times.\n- While in the Lawless Zone, Calcharo's Crit. DMG is increased by 100%/100%/100%/100%/100%.",
  passiveData: [
    {
      key: "OldFangLiberationDMGBonus",
      hasStacks: false,
      modifier: "ResonanceLiberationDMGBonus",
      modifierByRefinement: {
        "1": 0.12,
        "2": 0.15,
        "3": 0.18,
        "4": 0.21,
        "5": 0.24,
      },
      minStacks: 0,
      maxStacks: 0,
      details: "Grants 12%/15%/18%/21%/24% Resonance Liberation DMG Bonus.",
      alwaysEnabled: true,
    },
    {
      key: "OldFangCalcharoLiberationCritDMG",
      hasStacks: true,
      modifier: "CritDMG:Liberation",
      modifierByRefinement: {
        "1": 0.12,
        "2": 0.15,
        "3": 0.18,
        "4": 0.21,
        "5": 0.24,
      },
      minStacks: 0,
      maxStacks: 3,
      details:
        "When Calcharo is the wielder: After dealing Resonance Liberation DMG, the Crit. DMG of his Resonance Liberation DMG is increased by 12%/15%/18%/21%/24% for 30s, triggered once every 0.5s, stacking up to 3 times.",
      alwaysEnabled: false,
      requiredCharacter: "Calcharo",
    },
    {
      key: "OldFangCalcharoLawlessZoneCritDMG",
      hasStacks: false,
      modifier: "CritDMG",
      modifierByRefinement: {
        "1": 1,
        "2": 1,
        "3": 1,
        "4": 1,
        "5": 1,
      },
      minStacks: 0,
      maxStacks: 0,
      details: "When Calcharo is the wielder: While in the Lawless Zone, Calcharo's Crit. DMG is increased by 100%.",
      alwaysEnabled: false,
      requiredCharacter: "Calcharo",
    },
  ],
};

const weaponData: WeaponData = {
  "1": {
    attack: 37,
    modifier: "CritRate",
    modifierValue: 0.027,
  },
  "20": {
    attack: 96,
    modifier: "CritRate",
    modifierValue: 0.048,
  },
  "40": {
    attack: 183,
    modifier: "CritRate",
    modifierValue: 0.069,
  },
  "50": {
    attack: 239,
    modifier: "CritRate",
    modifierValue: 0.08,
  },
  "60": {
    attack: 294,
    modifier: "CritRate",
    modifierValue: 0.09,
  },
  "70": {
    attack: 350,
    modifier: "CritRate",
    modifierValue: 0.101,
  },
  "80": {
    attack: 406,
    modifier: "CritRate",
    modifierValue: 0.111,
  },
  "90": {
    attack: 462,
    modifier: "CritRate",
    modifierValue: 0.122,
  },
  "20+": {
    attack: 120,
    modifier: "CritRate",
    modifierValue: 0.048,
  },
  "40+": {
    attack: 207,
    modifier: "CritRate",
    modifierValue: 0.069,
  },
  "50+": {
    attack: 263,
    modifier: "CritRate",
    modifierValue: 0.08,
  },
  "60+": {
    attack: 319,
    modifier: "CritRate",
    modifierValue: 0.09,
  },
  "70+": {
    attack: 375,
    modifier: "CritRate",
    modifierValue: 0.101,
  },
  "80+": {
    attack: 431,
    modifier: "CritRate",
    modifierValue: 0.111,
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
