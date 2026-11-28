export const resonanceChains = [
  {
    key: `SequenceNode1QuickDrawDuel`,
    name: `Sequence Node 1: Quick-Draw Duel`,
    details: `<div>Each time Lucielle exits combat or recovers consciousness, after she remains out of combat for 4s, her next <span style="color:#ffd12f;" class="font-bold">Quick Draw - Perfect</span> gains the following effect: When the final hit lands on a target, it additionally deals 61803 fixed <span style="color:#f8e56cff;">Spectro DMG</span>. This DMG is considered Heavy Attack DMG and is not affected by DMG Bonus.<br>Each time <span style="color:#ffd12f;" class="font-bold">Heartforge</span> is restored, Lucielle gains 1 stack of <span style="color:#ffd12f;" class="font-bold">Remnant Ward</span>.<br>When Lucielle casts Resonance Liberation, she grants <span style="color:#ffd12f;" class="font-bold">Heartforge - Synchrony</span> and <span style="color:#ffd12f;" class="font-bold">Heartforge - Pursuit</span> to all nearby Resonators in the team.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM1_UI.webp`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "EnableAttack",
        modifierValue: ["SequenceNode1QuickDrawDuel"],
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `SequenceNode2MindAndHeart`,
    name: `Sequence Node 2: Mind and Heart`,
    details: `<div>Each time a nearby Resonator in the team inflicts <span style="color:#ffd12f;" class="font-bold">Tune Concord - Shifting</span> or <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Shifting</span> on a target, Lucielle grants that Resonator <span style="color:#ffd12f;" class="font-bold">Heartforge - Ambush</span>. When a Resonator has both <span style="color:#ffd12f;" class="font-bold">Reel-In Ready</span> and <span style="color:#ffd12f;" class="font-bold">Heartforge - Ambush</span>, their Crit. DMG is increased: When Lucielle's Energy Regen exceeds 100%, every 1% Energy Regen above 100% increases their Crit. DMG dealt by 0.25%, up to 40%, and their <span style="color:#ffd12f;" class="font-bold">Off-Tune Buildup Rate</span> by 20%.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM2_UI.webp`,
    hasStacks: false,
    modifiers: [
      // Heartforge - Ambush, with Reel-In Ready
      {
        modifier: "CritDMG:AdditionalBase",
        modifierValue: 0.0025,
        maximumValue: 0.4,
        modifierStep: 1,
        modifierBasedOn: "EnergyRegen",
        modifierTargetAttr: "CritDMG",
        minStatValue: 1,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `SequenceNode3AWatchAtStormsEnd`,
    name: `Sequence Node 3: A Watch at Storm's End`,
    details: `<div>Each time Lucielle exits combat or recovers consciousness, after she remains out of combat for 4s, her next Resonance Liberation gains the following effects:<br>- Restore 55 points of Concerto Energy to herself.<br>- Restore <span style="color:#ffd12f;" class="font-bold">Moby Jr.'s Watch</span> to its limit.<br>- Before Resonance Liberation consumes <span style="color:#ffd12f;" class="font-bold">Heartforge</span>, restore <span style="color:#ffd12f;" class="font-bold">Heartforge</span> to its limit and record the number of points restored this time. Afterward, every 0.5s, Lucielle loses HP equal to 15% of her Max HP (retaining at least 1 HP). The number of triggers equals the number of points restored this time.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM3_UI.webp`,
    hasStacks: false,
    modifiers: [],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `SequenceNode4BeyondTheSunset`,
    name: `Sequence Node 4: Beyond the Sunset`,
    details: `<div>When <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Casting Technique</span> restores HP to all nearby Resonators in the team, the healing of this effect is increased by 30%.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM4_UI.webp`,
    hasStacks: false,
    modifiers: [
      {
        // Same wording as Lily's Sequence Node 4: the heal's multiplier is
        // scaled by 1.3x rather than adding Healing Bonus.
        modifier: "talentModifierMultiply",
        modifySpecificTalents: ["ResonanceSkillCastingTechniqueHealing"],
        modifierValue: 0.3,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `SequenceNode5UnspokenUnderstanding`,
    name: `Sequence Node 5: Unspoken Understanding`,
    details: `<div>The DMG Multiplier of <span style="color:#ffd12f;" class="font-bold">Basic Attack - Wave Chaser</span> is increased by 100%.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM5_UI.webp`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "talentModifierMultiply",
        modifySpecificTalents: [
          "BasicAttackWaveChaserStage1DMG",
          "BasicAttackWaveChaserStage2DMG",
          "BasicAttackWaveChaserStage3DMG",
        ],
        modifierValue: 1,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: `SequenceNode6WhatIBelieveIn`,
    name: `Sequence Node 6: What I Believe In`,
    details: `<div>The Crit. DMG of <span style="color:#ffd12f;" class="font-bold">Resonance Liberation</span> is increased by 40%.<br>Each time Lucielle exits combat or recovers consciousness, after she remains out of combat for 4s, she restores Resonance Energy equal to 10% of the maximum Resonance Energy every 0.2s. This effect becomes invalid when Lucielle enters combat.</div>`,
    icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_LuxierM6_UI.webp`,
    hasStacks: false,
    modifiers: [
      {
        modifier: "CritDMG",
        modifySpecificTalents: ["ReelInTheBigOneDMG"],
        modifierValue: 0.4,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  }
];
