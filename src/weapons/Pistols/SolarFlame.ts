const weaponInfo: WeaponInfo = {
  name: "Solar Flame",
  image:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/SolarFlame.png",
  description:
    "A pair of Pistols awarded to Gladiators of exceptional merit. Its engravings draw inspiration from Griffrexes—natural-born hunters and the first allies Septimontians found in this land. Their bond needs no words, radiant and pure, like the blazing sun that watches over all.",
  type: "Pistol",
  rarity: 4,
  passiveName: "Oath of Tide Hunters",
  passiveValue: `<span class="skilldescription">Dealing Basic Attack or Heavy Attack DMG increases ATK by <span class="param">2.2%/3.4%/4.7%/5.9%/7.2%</span> and grants <span class="param">2.2%/3.4%/4.7%/5.9%/7.2%</span> Heavy Attack DMG Bonus for <span class="param">7</span>s, stacking up to <span class="param">4</span> times. This effect can be triggered 1 time every 1s.</span>`,
  passiveData: [
    {
      key: "OathofTideHuntersATK",
      hasStacks: true,
      modifier: "ATK",
      modifierByRefinement: {
        "1": 0.022,
        "2": 0.034,
        "3": 0.047,
        "4": 0.059,
        "5": 0.072,
      },
      minStacks: 0,
      maxStacks: 4,
      details: `Dealing Basic Attack or Heavy Attack DMG increases ATK by <span class="param">2.2%/3.4%/4.7%/5.9%/7.2%</span> for <span class="param">7</span>s, stacking up to <span class="param">4</span> times. This effect can be triggered 1 time every 1s.`,
      alwaysEnabled: false,
    },
    {
      key: "OathofTideHuntersHeavy",
      hasStacks: true,
      modifier: "HeavyAttackDMGBonus",
      modifierByRefinement: {
        "1": 0.022,
        "2": 0.034,
        "3": 0.047,
        "4": 0.059,
        "5": 0.072,
      },
      minStacks: 0,
      maxStacks: 4,
      details: `Dealing Basic Attack or Heavy Attack DMG grants <span class="param">2.2%/3.4%/4.7%/5.9%/7.2%</span> Heavy Attack DMG Bonus for <span class="param">7</span>s, stacking up to <span class="param">4</span> times. This effect can be triggered 1 time every 1s.`,
      alwaysEnabled: false,
    },
  ],
};

const weaponData: WeaponData = {
  "1": {
    attack: 33,
    modifier: "CritRate",
    modifierValue: 0.045,
  },
  "20": {
    attack: 85,
    modifier: "CritRate",
    modifierValue: 0.079,
  },
  "20+": {
    attack: 107,
    modifier: "CritRate",
    modifierValue: 0.079,
  },
  "40": {
    attack: 163,
    modifier: "CritRate",
    modifierValue: 0.114,
  },
  "40+": {
    attack: 185,
    modifier: "CritRate",
    modifierValue: 0.114,
  },
  "50": {
    attack: 213,
    modifier: "CritRate",
    modifierValue: 0.132,
  },
  "50+": {
    attack: 235,
    modifier: "CritRate",
    modifierValue: 0.132,
  },
  "60": {
    attack: 263,
    modifier: "CritRate",
    modifierValue: 0.149,
  },
  "60+": {
    attack: 285,
    modifier: "CritRate",
    modifierValue: 0.149,
  },
  "70": {
    attack: 312,
    modifier: "CritRate",
    modifierValue: 0.167,
  },
  "70+": {
    attack: 334,
    modifier: "CritRate",
    modifierValue: 0.167,
  },
  "80": {
    attack: 362,
    modifier: "CritRate",
    modifierValue: 0.184,
  },
  "80+": {
    attack: 384,
    modifier: "CritRate",
    modifierValue: 0.184,
  },
  "90": {
    attack: 412,
    modifier: "CritRate",
    modifierValue: 0.202,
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
