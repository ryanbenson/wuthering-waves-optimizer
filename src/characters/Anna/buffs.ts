export const buffs = [
  {
    key: `InherentSkillAbloom`,
    name: `Inherent Skill: Abloom`,
    details: `<div>When Anna casts <span style="color:#ffd12f;" class="font-bold">Resonance Liberation - Moonlit Kiss</span>:<br>- While in the <span style="color:#ffd12f;" class="font-bold">Rosed Silverthorn</span> form, within 8s after the first time Anna enters the <span style="color:#ffd12f;" class="font-bold">Eclipse Phantom</span> form, Anna gains 40 Tune Break Boost for 30s and 40% Basic Attack DMG Bonus for 8s. The Basic Attack DMG Bonus ends early if Anna is switched out.<br>- While in the <span style="color:#ffd12f;" class="font-bold">Eclipse Phantom</span> form, Anna gains 40 Tune Break Boost for 30s and 40% Basic Attack DMG Bonus for 8s. The Basic Attack DMG Bonus ends early if Anna is switched out.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "tuneBreakBoost",
        modifierValue: 0.4,
      },
      {
        modifier: "BasicAttackDMGBonus",
        modifierValue: 0.4,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `InherentSkillFirstEmbrace`,
    name: `Inherent Skill: First Embrace`,
    details: `<div>Casting <span style="color:#ffd12f;" class="font-bold">Resonance Liberation - Moonlit Kiss</span> restores 3000 HP. Casting <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Pyre of Desire</span> restores 2000 HP, triggered once every 25s.<br>While in the <span style="color:#ffd12f;" class="font-bold">Eclipse Phantom</span> form with more than 0 points of <span style="color:#ffd12f;" class="font-bold">Blood Frenzy</span>, when Anna takes a fatal blow, she will not fall and will instead restore 30% of her Max HP. Cooldown: 20 min.</div>`,
    hasStacks: false,
    modifiers: [],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusCritRate1`,
    name: `Stat Bonus: Crit. Rate+`,
    details: `<div class="skilldescription">Crit. Rate increased by 1.20%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "CritRate",
        modifierValue: 0.012,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusCritRate2`,
    name: `Stat Bonus: Crit. Rate+`,
    details: `<div class="skilldescription">Crit. Rate increased by 1.20%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "CritRate",
        modifierValue: 0.012,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusCritRate3`,
    name: `Stat Bonus: Crit. Rate+`,
    details: `<div class="skilldescription">Crit. Rate increased by 2.80%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "CritRate",
        modifierValue: 0.028,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusCritRate4`,
    name: `Stat Bonus: Crit. Rate+`,
    details: `<div class="skilldescription">Crit. Rate increased by 2.80%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "CritRate",
        modifierValue: 0.028,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusATK1`,
    name: `Stat Bonus: ATK+`,
    details: `<div class="skilldescription">ATK increased by 1.80%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.018,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusATK2`,
    name: `Stat Bonus: ATK+`,
    details: `<div class="skilldescription">ATK increased by 1.80%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.018,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusATK3`,
    name: `Stat Bonus: ATK+`,
    details: `<div class="skilldescription">ATK increased by 4.20%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.042,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `StatBonusATK4`,
    name: `Stat Bonus: ATK+`,
    details: `<div class="skilldescription">ATK increased by 4.20%.</div>`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.042,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  }
];
