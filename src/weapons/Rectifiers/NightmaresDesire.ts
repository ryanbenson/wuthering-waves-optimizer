const weaponInfo: WeaponInfo = {
  name: "Nightmare's Desire",
  image: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/NightmaresDesire.png",
  description: "Smoke clears easily, but the gulf of desire is hard to fill.\nShe steps into the mire, beyond the divide between good and evil, and in the name of blooming, hastens toward her destined withering.",
  type: "Rectifier",
  rarity: 5,
  passiveName: "Unknown Resonance",
  passiveValue: "ATK is increased by 12%/15%/18%/21%/24%. Casting Resonance Skill grants the wielder 12%/15%/18%/21%/24% Basic Attack DMG Bonus for 8s. When the wielder inflicts Tune Concord - Shifting or Tune Rupture - Shifting on a target, they gain 24%/30%/36%/42%/48% Fusion DMG Bonus, and Resonators in the team deal 24%/30%/36%/42%/48% more DMG. Both effects last for 30s. Effects of the same name do not stack.",
  passiveData: [
    {
      key: "NightmaresDesireATK",
      hasStacks: false,
      modifier: "ATK",
      modifierByRefinement: {
        "1": 0.12,
        "2": 0.15,
        "3": 0.18,
        "4": 0.21,
        "5": 0.24,
      },
      details:
        `ATK is increased by <span class="param">12%/15%/18%/21%/24%</span>.`,
      alwaysEnabled: true,
    },
    {
      key: "NightmaresDesireBasicDMGBonus",
      hasStacks: false,
      modifier: "BasicAttackDMGBonus",
      modifierByRefinement: {
        "1": 0.12,
        "2": 0.15,
        "3": 0.18,
        "4": 0.21,
        "5": 0.24,
      },
      details:
        `Casting Resonance Skill grants the wielder <span class="param">12%/15%/18%/21%/24%</span> Basic Attack DMG Bonus for 8s.`,
      alwaysEnabled: false,
    },
    {
      key: "NightmaresDesireFusion",
      hasStacks: false,
      modifier: "Fusion",
      modifierByRefinement: {
        "1": 0.24,
        "2": 0.3,
        "3": 0.36,
        "4": 0.42,
        "5": 0.48,
      },
      details:
        `When the wielder inflicts Tune Concord - Shifting or Tune Rupture - Shifting on a target, they gain <span class="param">24%/30%/36%/42%/48%</span> Fusion DMG Bonus for 30s.`,
      alwaysEnabled: false,
    },
    {
      key: "NightmaresDesireTeamDMG",
      hasStacks: false,
      modifier: "DMGBonus",
      modifierByRefinement: {
        "1": 0.24,
        "2": 0.3,
        "3": 0.36,
        "4": 0.42,
        "5": 0.48,
      },
      details:
        `When the wielder inflicts Tune Concord - Shifting or Tune Rupture - Shifting on a target, Resonators in the team deal <span class="param">24%/30%/36%/42%/48%</span> more DMG for 30s. Effects of the same name do not stack.`,
      alwaysEnabled: false,
    },
  ],
};

const weaponData: WeaponData = {
  "1": {
    attack: 47,
    modifier: "CritRate",
    modifierValue: 0.054,
  },
  "20": {
    attack: 122,
    modifier: "CritRate",
    modifierValue: 0.096,
  },
  "40": {
    attack: 232,
    modifier: "CritRate",
    modifierValue: 0.138,
  },
  "50": {
    attack: 303,
    modifier: "CritRate",
    modifierValue: 0.159,
  },
  "60": {
    attack: 374,
    modifier: "CritRate",
    modifierValue: 0.18,
  },
  "70": {
    attack: 445,
    modifier: "CritRate",
    modifierValue: 0.201,
  },
  "80": {
    attack: 516,
    modifier: "CritRate",
    modifierValue: 0.222,
  },
  "90": {
    attack: 587,
    modifier: "CritRate",
    modifierValue: 0.243,
  },
  "20+": {
    attack: 153,
    modifier: "CritRate",
    modifierValue: 0.096,
  },
  "40+": {
    attack: 264,
    modifier: "CritRate",
    modifierValue: 0.138,
  },
  "50+": {
    attack: 335,
    modifier: "CritRate",
    modifierValue: 0.159,
  },
  "60+": {
    attack: 406,
    modifier: "CritRate",
    modifierValue: 0.18,
  },
  "70+": {
    attack: 476,
    modifier: "CritRate",
    modifierValue: 0.201,
  },
  "80+": {
    attack: 547,
    modifier: "CritRate",
    modifierValue: 0.222,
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
