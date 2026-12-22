export const buffsByCharacter = {
  Sanhua: [
    {
      key: "Silversnow",
      name: "Outro: Silversnow",
      details: `<span class="skilldescription">The incoming Resonator has their Basic Attack DMG Amplified by 38% for 14s or until they are switched out.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Basic",
          modifierValue: 0.38,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6DaybreakRadiance",
      name: "Sequence Node 6: Daybreak Radiance",
      details: `<span class="skilldescription">After an Ice Prism or a Glacier is detonated, all team members' ATK is increased by 10% for 20s, stacking up to 2 times.</span>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 2,
      alwaysEnabled: false,
    },
  ],
  Baizhi: [
    {
      key: "RejuvinatingFlow",
      name: "Rejuvinating Flow",
      details: `<span class="skilldescription">Baizhi restores HP equal to 1.54% of her max HP to The next character (or other characters on a nearby team that activates an Outro Skill) every 3s for 30s. Resonators gaining this healing also gain <span class="Highlight">15% all-Type DMG Deepen</span> for 6s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "Euphonia",
      name: "Euphonia",
      details: `<div class="skilldescription">When Baizhi casts Resonance Skill <span class="Highlight">Emergency Plan</span>, You'tan generates a field of <span class="Highlight">Euphonia</span> that lasts for 15s.<br> <br><span class="Title">Euphonia</span><br>ATK of the Resonators who picks up Euphonia is increased by 15% for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6SeekersDevotion",
      name: "Sequence Node 6: Seeker's Devotion",
      details: `<span class="skilldescription">When <span class="Highlight">Euphonia</span> is picked up, increase the Glacio DMG Bonus of all characters nearby by 12% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Glacio",
          modifierValue: 0.12,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lingyang: [
    {
      key: "SequenceNode4ImmortalsBowinReverenceFlawed",
      name: "Sequence Node 4: Immortals Bow, in Reverence Flawed",
      details: `<span class="skilldescription">Outro Skill <span class="Highlight">Frosty Marks</span> increases the Glacio DMG Bonus of all team members by 20% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Chixia: [
    {
      key: "SequenceNode6EasterEggPerformance",
      name: "Sequence Node 6: Easter Egg Performance",
      details: `<span class="skilldescription">Resonance Skill <span class="Highlight">Boom Boom</span> increases the Basic Attack DMG Bonus of all team members by 25% for 15s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "BasicAttackDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Encore: [
    {
      key: "SequenceNode4AdventureLetsgo",
      name: "Sequence Node 4: Adventure? Let's go!",
      details: `<span class="skilldescription">Heavy Attack <span class="Highlight">Cosmos: Rupture</span> increases the Fusion DMG Bonus of all team members by 20% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Mortefi: [
    {
      key: "RageTransposition",
      name: "Outro: Rage Transposition",
      details: `<span class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Highlight">38% Heavy Attack DMG Deepen</span> for 14 seconds or until the Character is switched.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Heavy",
          modifierValue: 0.38,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6ApoplecticInstrumental",
      name: "Sequence Node 6: Apoplectic Instrumental",
      details: `<span class="skilldescription">When Resonance Liberation <span class="Highlight">Violent Finale</span> is cast, ATK of all team members is increased by 20% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Changli: [
    {
      key: "OutroSkillStrategyofDuality",
      name: "Outro Skill: Strategy of Duality",
      details: `<div class="skilldescription">The incoming Resonator has their Fusion DMG Amplified by 20% and Resonance Liberation DMG Amplified by 25% for 10s or until the Resonator is switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Liberation",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4PolishedWords",
      name: "Sequence Node 4: Polished Words",
      details: `<span class="skilldescription">Intro Skill increases the ATK of all team members by 20%, lasting for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Calcharo: [
    {
      key: "SequenceNode4DarkAlliance",
      name: "Sequence Node 4: Dark Alliance",
      details: `<span class="skilldescription">After casting Outro Skill <span class="Highlight">Shadowy Raid</span>, Electro DMG Bonus of all team members is increased by 20% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Yinlin: [
    {
      key: "Strategist",
      name: "Outro: Strategist",
      details: `<span class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Highlight">20% Electro DMG Deepen</span>, and <span class="Highlight">25% Resonance Liberation DMG Deepen</span> for 14 seconds or until the Character is switched.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Liberation",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4SteadfastConviction",
      name: "Sequence Node 4: Steadfast Conviction",
      details: `<span class="skilldescription">When Forte Circuit <span class="Highlight">Judgment Strike</span> hits a target, the ATK of all team members is increased by 20% for 12s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Yuanwu: [
    {
      key: "SequenceNode6DefenderofAllRealms",
      name: "Sequence Node 6: Defender of All Realms",
      details: `<span class="skilldescription">All team members nearby within the range of Resonance Skill <span class="Highlight">Thunder Wedge</span> will gain a 32% DEF increase, lasting 3s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DEF",
          modifierValue: 0.32,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Jinhsi: [
    {
      key: "SequenceNode4BenevolentGrace",
      name: "Sequence Node 4: Benevolent Grace",
      details: `<span class="skilldescription">When casting Resonance Liberation <span class="Highlight">Purge of Light</span> or Resonance Skill <span class="Highlight">Illuminous Epiphany</span>, all nearby Characters in the team gain DMG Bonus for all attributes by 20% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "AllElementAttributeBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Yangyang: [
    {
      key: "SequenceNode6ATributetoLifesSweetHymn",
      name: "Sequence Node 6: A Tribute to Life's Sweet Hymn",
      details: `<span class="skilldescription">After casting Mid-Air Attack <span class="Highlight">Feather Release</span>, the ATK of all team members is increased by 20% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Aalto: [
    {
      key: "GateofQuandary",
      name: "Gate of Quandary",
      details: `<div class="skilldescription">Generate a "Gate of Quandary" in front, dealing <span class="Wind">Aero DMG</span>. When bullets pass through the "Gate of Quandary", ATK is increased by 10%. "Gate of Quandary" lasts for 10s</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "DissolvingMist",
      name: "Dissolving Mist",
      details: `<div class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Hightlight">23%</span> <span class="Wind">Aero DMG</span> Deepen for 14 seconds or until the Character is switched.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Aero",
          modifierValue: 0.23,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Jiyan: [
    {
      key: "SequenceNode4Prudence",
      name: "Sequence Node 4: Prudence",
      details: `<span class="skilldescription">When casting Resonance Liberation <span class="Highlight">Emerald Storm: Prelude</span> or Resonance Liberation <span class="Highlight">Emerald Storm: Finale</span>, the Heavy Attack DMG Bonus of all team members is increased by 25% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "HeavyAttackDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Jianxin: [
    {
      key: "Transcendence",
      name: "Transcendence",
      details: `<span class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Highlight">38%</span> Resonance Liberation DMG Deepen for 14s or until the Character is switched.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Liberation",
          modifierValue: 0.38,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  RoverSpectroMale: [
    {
      key: "SequenceNode6EchoesofWanderlust",
      name: "Sequence Node 6: Echoes of Wanderlust",
      details: `<span class="skilldescription">Resonance Skill <span class="Highlight">Resonating Slashes</span> and Resonance Skill <span class="Highlight">Resonating Spin</span> reduces the target's Spectro DMG RES by 10% on hit for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistShred:Spectro",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  RoverSpectroFemale: [
    {
      key: "SequenceNode6EchoesofWanderlust",
      name: "Sequence Node 6: Echoes of Wanderlust",
      details: `<span class="skilldescription">Resonance Skill <span class="Highlight">Resonating Slashes</span> and Resonance Skill <span class="Highlight">Resonating Spin</span> reduces the target's Spectro DMG RES by 10% on hit for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistShred:Spectro",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  RoverHavocMale: [
    {
      key: "SequenceNode4AnnihilatedSilence",
      name: "Sequence Node 4: Annihilated Silence",
      details: `<span class="skilldescription">Heavy Attack <span class="Highlight">Devastation</span> and Resonance Liberation <span class="Highlight">Deadening Abyss</span> reduces enemy Havoc RES by 10% for 20s on hit.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistShred:Havoc",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  RoverHavocFemale: [
    {
      key: "SequenceNode4AnnihilatedSilence",
      name: "Sequence Node 4: Annihilated Silence",
      details: `<span class="skilldescription">Heavy Attack <span class="Highlight">Devastation</span> and Resonance Liberation <span class="Highlight">Deadening Abyss</span> reduces enemy Havoc RES by 10% for 20s on hit.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistShred:Havoc",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  XiangliYao: [
    {
      key: "SequenceNode4VesselofRebirth",
      name: "Sequence Node 4: Vessel of Rebirth",
      details: `<span class="skilldescription">After casting Resonance Liberation <span class="Highlight">Cogitation Model</span>, all team members' Resonance Liberation gains 25% DMG Bonus for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResonanceLiberationDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Verina: [
    {
      key: "InherentSkillGiftofNature",
      name: "Inherent Skill: Gift of Nature",
      details: `<div class="skilldescription">When Verina casts Heavy Attack <span class="Highlight">Starflower Blooms</span>, Mid-air Attack <span class="Highlight">Starflower Blooms</span>, Resonance Liberation <span class="Highlight">Arboreal Flourish</span> or Outro Skill <span class="Highlight">Blossom</span>, all team members' ATK are increased by 20% for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "OutroSkillBlossom",
      name: "Outro Skill: Blossom",
      details: `<div class="skilldescription">Verina heals the next character by 19% of her ATK per second for 6s. All characters on nearby teams gain 15% All-Type DMG Deepen for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4BlossomingEmbrace",
      name: "Sequence Node 4: Blossoming Embrace",
      details: `<span class="skilldescription">Heavy Attack <span class="Highlight">Starflower Blooms</span>, Mid-Air Attack <span class="Highlight">Starflower Blooms</span>, Resonance Liberation <span class="Highlight">Arboreal Flourish</span> and Outro Skill <span class="Highlight">Blossom</span> increases the Spectro DMG Bonus of all team members by 15% for 24s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Spectro",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Taoqi: [
    {
      key: "InherentSkillSteadfastProtection",
      name: "Inherent Skill: Steadfast Protection",
      details: `<div class="skilldescription">During the duration of the Resonance Skill <span class="Highlight">Rocksteady Shield</span>, the Character's DEF is increased by 15%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DEF",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "IronWill",
      name: "Iron Will",
      details: `<span class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Highlight">38%</span> Resonance Skill DMG Deepen for 14s or until the Character is switched.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.38,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Danjin: [
    {
      key: "SequenceNode6BloodiedJade",
      name: "Sequence Node 6: Bloodied Jade",
      details: `<span class="skilldescription">Heavy Attack <span class="Highlight">Chaoscleave</span> increases the ATK of all team members by 20% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "Duality",
      name: "Duality",
      details: `<div class="skilldescription">The next character (or other characters on a nearby team that activates an Outro Skill) gains <span class="Hightlight">23%</span> <span class="Dark">Havoc DMG</span> Deepen for 14 seconds or until the Character is switched.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Havoc",
          modifierValue: 0.23,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Zhezhi: [
    {
      key: "OutroSkillWhitening",
      name: "Outro Skill: Whitening",
      details: `<span class="skilldescription">The incoming Resonator has their Glacio DMG Amplified by 20% and Resonance Skill DMG Amplified by 25% for 14s or until they are switched out.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Glacio",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4HuesSpectrum",
      name: "Sequence Node 4: Hue's Spectrum",
      details: `<span class="skilldescription">When Resonance Liberation <span class="Highlight"><strong>Living Canvas</strong></span> is cast, ATK of Resonators on the team increases by 20% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Shorekeeper: [
    {
      key: "SophisticatedStellarealmCritRate",
      name: "Sophisticated Stellarealm",
      details: `<div class="skilldescription">When a party member uses <span class="Highlight">Intro Skill</span> within the <span class="Highlight">Outer Stellarealm</span>, it evolves into the <span class="Highlight">Inner Stellarealm</span>. Within the effective range of the <span class="Highlight">Inner Stellarealm</span>, for every 0.2% of Shorekeeper's Energy Regen, all party members gain a 0.01% increase of Crit. Rate, up to 12.5%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritRate",
          modifierValue: 0.0001,
          maximumValue: 0.125,
          modifierStep: 0.002,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 250,
    },
    {
      key: "ReleasedStellarealmCritDMG",
      name: "Supernal Stellarealm",
      details: `<div class="skilldescription">When a party member uses <span class="Highlight">Intro Skill</span> within the <span class="Highlight">Inner Stellarealm</span>, it evolves into the <span class="Highlight">Supernal Stellarealm</span>. Within the effective range of the <span class="Highlight">Supernal Stellarealm</span>, for every 0.1% of Shorekeeper's Energy Regen, all party members gain a 0.01% increase of Crit. DMG, up to 25%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritDMG",
          modifierValue: 0.0001,
          maximumValue: 0.25,
          modifierStep: 0.001,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 250,
    },
    {
      key: "OutroSkillBinaryButterfly",
      name: "Outro Skill: Binary Butterfly",
      details: `<div class="skilldescription">All nearby party members' DMG is Amplified by 15%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "InherentSkillSelfGravitation",
      name: "Inherent Skill: Self Gravitation",
      details: `<div class="skilldescription">When the on-field Resonator is within range of a <span class="Highlight">Stellarealm</span>, Shorekeeper's Energy Regen is increased by 10%, and Rover's Energy Regen is also increased by 10% if Rover is on the team.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "EnergyRegen",
          modifierValue: 0.1,
          specificCharacters: [
            "RoverAeroFemale",
            "RoverAeroMale",
            "RoverHavocFemale",
            "RoverHavocMale",
            "RoverSpectroFemale",
            "RoverSpectroMale",
            "RoverElectrofemale",
            "RoverElectromale",
          ],
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2NightsGiftandRefusal",
      name: "Sequence Node 2: Night's Gift and Refusal",
      details: `<span class="skilldescription">The <span class="Highlight">Outer Stellarealm</span> now increases the ATK of all team members by 40%.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Youhu: [
    {
      key: "OutroSkillTimelessClassics",
      name: "Outro Skill: Timeless Classics",
      details: `<span class="skilldescription">The incoming Resonator has their Coordinated Attack DMG Amplified by 100% for 28s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Coordinated",
          modifierValue: 1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Camellya: [
    {
      key: "SequenceNode4RootsSetDeepInEternity",
      name: "Sequence Node 4: Roots Set Deep In Eternity",
      details: `<span class="skilldescription">Casting <span class="Highlight">Everblooming</span> gives all team members 25% Basic Attack DMG Bonus for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "BasicAttackDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lumi: [
    {
      key: "OutroSkillEscorting",
      name: "Outro Skill: Escorting",
      details: `<div class="skilldescription">The incoming Resonator has their Resonance Skill DMG Amplified by 38% for 10s or until they are switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.38,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6GiveMeAFivestarRating",
      name: "Sequence Node 6: Give Me A Five-star Rating",
      details: `<span class="skilldescription">Casting Resonance Liberation <span class="Highlight">Squeakie Express</span> increases all team members' ATK by 20% for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Carlotta: [
    {
      key: "SequenceNode4WithOldRainaHymnofBitterWine",
      name: "Sequence Node 4: With Old Rain, a Hymn of Bitter Wine",
      details: `<span class="skilldescription">Casting Heavy Attack, Heavy Attack <span class="Highlight">Containment Tactics</span>, and Heavy Attack <span class="Highlight">Imminent Oblivion</span> grants all Resonators in the team 25% Resonance Skill DMG Bonus for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResonanceSkillDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Roccia: [
    {
      key: "InherentSkillSuperAttractiveMagicBox",
      name: "Inherent Skill: Super Attractive Magic Box",
      details: `<div class="skilldescription">After casting Outro Skill, the Utility of the incoming Resonator is replaced with Magic Box.<br> <br><span class="Title">Magic Box</span><br>- Upon use, pull nearby targets toward the Magic Box, dealing 100 points of <span class="Dark">Havoc DMG</span>. This skill is considered Echo Skill that deals Utility DMG.<br>- The Magic Box lasts for 14s or until the Resonator is switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "EnableAttack",
          modifierValue: ["InherentSkillSuperAttractiveMagicBox"],
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "CommediaImprovvisoATK",
      name: "Commedia Improvviso!",
      details: `For every 0.1% of Roccia's Crit. Rate over 50%, this skill increases the ATK of all Resnonators in the team by 1 point for 30s, up to 200 points.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK_FLAT",
          modifierValue: 1,
          maximumValue: 200,
          modifierStep: 0.001,
          minStatValue: 50,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Crit Rate",
      realisticBaseAttrValue: 70,
    },
    {
      key: "OutroSkillApplausePlease",
      name: "Outro Skill: Applause, Please!y",
      details: `<div class="skilldescription">The incoming Resonator has their Havoc DMG Amplified by 20% and Basic Attack DMG Amplified by 25% for 14s or until the Resonator is switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Basic",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2WhentheLuceaniteGleamsHavoc",
      name: "Sequence Node 2: When the Luceanite Gleams",
      details: `<span class="skilldescription">Casting Basic Attack <span class="Highlight">Real Fantasy</span> grants all Resonators in the team 10% Havoc DMG Bonus for 30s, stacking up to <saptag=1>3 time.</span>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "Havoc",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 3,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2WhentheLuceaniteGleamsHavocMaxed",
      name: "Sequence Node 2: When the Luceanite Gleams",
      details: `<span class="skilldescription"> Upon reaching the max stacks, it grants all Resonators in the team 10% additional Havoc DMG Bonus for 30s.</saptag=1></span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Havoc",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Phoebe: [
    {
      key: "OutroSkillAttentiveHeart",
      name: "Outro Skill: Attentive Heart",
      details: `<span class="Highlight">Confession</span> Enhancement: Grant <span class="Highlight">Silent Prayer</span> to the Resonator on the field, reducing the Spectro RES of nearby targets by 10% and granting 100% <span class="Highlight">Spectro Frazzle</span> DMG Amplification. When <span class="Highlight">Spectro Frazzle</span> inflicts DMG, extend <span class="Highlight">Spectro Frazzle's</span> damage interval by 50%. This effect lasts 30s or until Phoebe switches to <span class="Highlight">Absolution</span> status.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:SpectroFrazzle",
          modifierValue: 1,
        },
        {
          modifier: "ResistShred:Spectro",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2ABoatAdriftinTears",
      name: "Sequence Node 2: A Boat Adrift in Tears",
      details: `When in <span class="Highlight">Confession</span>, <span class="Highlight">Silent Prayer</span> grants 120% more DMG Amplification for <span class="Highlight">Spectro Frazzle.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:SpectroFrazzle",
          modifierValue: 1.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4RingingBellsonWingsAloft",
      name: "Sequence Node 4: Ringing Bells on Wings Aloft",
      details: `<span class="skilldescription">When <span class="Highlight">Basic Attack</span>, Basic Attack <span class="Highlight">Chamuel's Star</span>, <span class="Highlight">Dodge Counter</span>, or <span class="Highlight">Chamuel‘s Star: Dodge Counter</span> hits, the target's Spectro RES is reduced by 10% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistShred:Spectro",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Brant: [
    {
      key: "OutroSkillAttentiveHeart",
      name: "Outro Skill: Attentive Heart",
      details: `Ampify the incoming Resonator's Fusion DMG by 20% and Resonance Skill DMG by 25% for 14s or until the Resonator is switched out.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Cantarella: [
    {
      key: "OutroSkillGentleTentacles",
      name: "Outro Skill: Gentle Tentacles",
      details: `Amplify the incoming Resonator's Havoc DMG by 20% and Resonance Skill DMG by 25% for 14s. Switching Resonators ends this effect.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Zani: [
    {
      key: "OutroSkillBeaconFortheFuture",
      name: "Outro Skill: Beacon For the Future",
      details: `The Spectro DMG dealt by other Resonators in the team to the target marked by <span class="Highlight">Heliacal Ember</span> is Amplified by 20% for 20s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4MoreEfficiencyLessDrama",
      name: "Sequence Node 4: More Efficiency, Less Drama",
      details: ``,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Ciaccona: [
    {
      key: "OutroSkillWindcallingTune",
      name: "Outro Skill: Windcalling Tune",
      details: `<div class="skilldescription"><span class="Highlight">Aero Erosion</span> DMG dealt to targets near the active Resonator is Amplified by 100% for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:AeroErosion",
          modifierValue: 1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SoloConcert",
      name: "Solo Concert",
      details: `When Ciaccona or Ensemble Sylph performs Solo Concert, they give 24% Aero DMG Bonus to all nearby Resonators in the team. This effect is not stackable.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Aero",
          modifierValue: 0.24,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2SongoftheFourSeasons",
      name: "Sequence Node 2: Song of the Four Seasons",
      details: `<span class="skilldescription">During Resonance Liberation <span class="Highlight">Singer's Triple Cadenza</span>, Resonators in the team gain 40% Aero DMG Bonus.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Aero",
          modifierValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode5EternalIdylltoLastingSummer",
      name: "Sequence Node 5: Eternal Idyll to Lasting Summer",
      details: `>DMG taken by Resonators within and around the range of Resonance Liberation <span class="Highlight">Singer's Triple Cadenza</span> is reduced by 30%.</span>`,
      hasStacks: false,
      modifiers: [],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Cartethyia: [
    {
      key: "OutroSkillWindsDivineBlessing",
      name: "Outro Skill: Wind's Divine Blessing",
      details: `Aero DMG dealt by the active Resonator in the team other than Cartethyia/Fleurdelys to targets with Negative Statuses is Amplified by 17.5% for 20s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Aero",
          modifierValue: 0.175,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4SacrificeMadeforSalvation",
      name: "Sequence Node 4: Sacrifice Made for Salvation",
      details: `When Resonators in the team inflict Havoc Bane, Fusion Burst, Spectro Frazzle, Electro Flare, Glacio Chafe and Aero Erosion, all Resonators in the team gain 20% DMG Bonus for all Attributes for 20s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "Aero",
          modifierValue: 0.2,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lupa: [
    {
      key: `PackHunt`,
      name: `Pack Hunt`,
      details: `Resonators with <span class="Highlight">Pack Hunt</span> gain a 6% ATK increase, and 10% Fusion DMG Bonus when they attack Overlord Class or Calamity Class targets (Both are non-stackable).<br><em>These buffs may not appear in your stats in-game.</em>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.06,
        },
        {
          modifier: "Fusion",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `PackHuntFusionTeam`,
      name: `Pack Hunt Fusion Team`,
      details: `Resonators with <span class="Highlight">Pack Hunt</span>: If there are 3 Fusion Resonators in the team, the Fusion DMG Bonus against Overlord Class or Calamity Class targets additionally increases by 10%.<br><em>These buffs may not appear in your stats in-game.</em>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `PackHuntFusionEnhanced`,
      name: `Pack Hunt Enhanced`,
      details: `When the active Resonator casts <span class="Highlight">Intro Skill, Pack Hunt</span> is enhanced, granting an additional 6% ATK increase to all Resonators in the team, up to a maximum of 18%.`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.06,
        },
      ],
      minStacks: 0,
      maxStacks: 3,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillApplauseofVictory`,
      name: `Inherent Skill: Applause of Victory`,
      details: `<div class="skilldescription">Defeating a <span class="Highlight">marked</span> target resets the cooldown of Resonance Skill <span class="Highlight">Shewolf's Hunt</span>.<br><span class="Title">Resonance Liberation - Glory</span><br>Casting Resonance Liberation <span class="Highlight">Fire-Kissed Glory</span> grants <span class="Highlight">Glory</span>. Within 35s:<br>Attacks of all Resonators in the team ignore 3% of the target's Fusion RES. For each Fusion Resonator in the team other than Lupa, this effect increases by 3%, up to the maximum of 9%.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "ResistIgnore:Fusion",
          modifierValue: 0.03,
        },
      ],
      minStacks: 0,
      maxStacks: 3,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillApplauseofVictoryFullFusionTeam`,
      name: `Inherent Skill: Applause of Victory: Fusion Team`,
      details: `When there are 3 Fusion Resonators in the team, Resonators' attacks further ignore 6% Fusion RES.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistIgnore:Fusion",
          modifierValue: 0.06,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillStandbyMeWarrior`,
      name: `Outro Skill: Stand by Me, Warrior`,
      details: `The incoming Resonator will have their Fusion DMG Amplified by 20% and Basic Attack DMG Amplified by 25% for 14s or until the Resonator is switched out.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Basic",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2EveryGroundHerHuntingField",
      name: "Sequence Node 2: Every Ground, Her Hunting Field",
      details: `<span class="skilldescription">Performing <span class="Highlight">Fire-Kissed Glory</span>, <span class="Highlight">Heavy Attack - Wolf's Gnawing</span>,  <span class="Highlight">Heavy Attack - Wolf's Claw</span>, or <span class="Highlight">Mid-air Attack - Firestrike</span> gives 20% Fusion DMG Bonus to all Resonators in the team for 30s, stacking up to 2 times.</span>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 2,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode3WolflameHowlsinHerWake",
      name: "Sequence Node 3: Wolflame Howls in Her Wake",
      details: `<span class="skilldescription">The effect of Resonance Liberation <span class="Highlight">Glory</span> is now updated as follows:<br>Casting Resonance Liberation <span class="Highlight">Fire-Kissed Glory</span> grants <span class="Highlight">Glory</span>. Attacks of all Resonators in the team ignore 15% Fusion RES for 35s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResistIgnore:Fusion",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Phrolova: [
    {
      key: "OutroSkillUnfinishedPiece",
      name: "Outro Skill: Unfinished Piece",
      details: `The incoming Resonator gains 20% Havoc DMG Amplification and 25% Heavy DMG Amplification for 14s or until they are switched out.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "DMGDeepen:Heavy",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4ATorchIlluminatingthePath",
      name: "Sequence Node 4: A Torch Illuminating the Path",
      details: `Casting <span class="Highlight">Echo Skill</span> grants 20% Attribute DMG Bonus for all Resonators in the team for 30s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "Aero",
          modifierValue: 0.2,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Augusta: [
    {
      key: "OutroSkillBattlesongoftheUnyielding",
      name: "Outro Skill: Battlesong of the Unyielding",
      details: `The next Resonator switched onto the field gains the following effects for 14s, which end immediately if they are switched out:<br>
- Gain 15% DMG Amplification for all Attributes.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4AscentinSunandGlory",
      name: "Sequence Node 4: Ascent in Sun and Glory",
      details: `<div>Casting <span class="ingame-Highlight">Intro Skill - Stride of Goldenflare</span> increases the ATK of all Resonators in the team by 20% for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Iuno: [
    {
      key: "OutroSkillFromGloomtoGleam",
      name: "Outro Skill: From Gloom to Gleam",
      details: `<div>The incoming Resonator gains 50% Heavy Attack DMG Amplification for 14s. This effect ends early if they are switched off the field.<br>Casting <span class="ingame-Highlight">Outro Skill</span> won't interrupt <span class="ingame-Highlight">Heavy Attack - Absolute Fullness</span>, and the Outro Skill effect still applies.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Heavy",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "BlessingoftheWanLight",
      name: "Blessing of the Wan Light",
      details: `<div class="skilldescription">Gaining a Shield inside the <span class="Highlight">Full Moon Domain</span> domain grants 1 stack of <span class="Highlight">Blessing of the Wan Light</span>. This effect can be triggered once every 0.5s.<br><br>The receiving Resonator gains 4% all DMG Amplification for 10s, stacking up to 10 times. Gaining new stacks resets the duration. This effect ends early if the receiving Resonator is switched off the field.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.04,
        },
      ],
      minStacks: 0,
      maxStacks: 10,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2DayorNightLetThisBeEternal",
      name: "Sequence Node 2: Day or Night, Let This Be Eternal",
      details: `<div>Resonators in the team with 10 stacks of <span class="ingame-Highlight"><a onclick="showTermExplan(141002)" class="ingame-term-desc">Blessing of the Wan Light</a></span> gain an additional 40% all DMG Amplification.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Galbrena: [
    {
      key: "SequenceNode4CarryForthThisFadingSpark",
      name: "Sequence Node 4: Carry Forth This Fading Spark",
      details: `<div>When Resonators in the team cast Echo Skill, all Resonators in the team gain 20% all-Attribute DMG Bonus for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "Aero",
          modifierValue: 0.2,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Qiuyuan: [
    {
      key: "BamboosShade",
      name: `Bamboo's Shade`,
      details: `<span class="ingame-Title">Bamboo's Shade</span></span><br>When Qiuyuan reaches 400 points of <te href="141101">Swordster's Soliloquy</te>, he gains the <span class="ingame-Highlight">Bamboo's Shade</span> effect, granting all nearby active Resonators in the team 30% Echo Skill DMG Bonus for 30s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "EchoDMGBonus",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SunderingStrike",
      name: `Sundering Strike`,
      details: `For every 1% of Qiuyuan's Crit. Rate over 50%, this skill increases the Crit. DMG of all nearby active Resonators in the team by 2% for 30s, up to 30%.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritDMG",
          modifierValue: 0.02,
          maximumValue: 0.3,
          modifierStep: 0.01,
          minStatValue: 50,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Crit Rate",
      realisticBaseAttrValue: 65,
    },
    {
      key: "OutroSkillStrikeBeforeReady",
      name: `Outro Skill: Strike Before Ready`,
      details: `Grant 50% Echo Skill DMG Amplification to the incoming Resonator, lasting for 14s or until the Resonator is switched out.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Echo",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2OBladeIWhoTeachNoMore",
      name: "Sequence Node 2: O Blade, I, Who Teach No More",
      details: `<span class="skilldescription">Bamboo's Shade now grants an additional 30% Echo Skill DMG Amplification to all nearby active Resonators in the team.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Echo",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Chisa: [
    {
      key: "ThreadofBane",
      name: "Thread of Bane",
      details: `<div>When dealing damage to targets affected by <span class="Highlight">Unseen Snare</span>, ignore 18% of their DEF.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DEFIgnore",
          modifierValue: 0.18,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2IntotheWebofEndlessBonds",
      name: "Sequence Node 2: Into the Web of Endless Bonds",
      details: `<span class="skilldescription">Nearby Resonators in the team with <span class="Highlight">Thread of Bane</span> gain 50% All-Attribute DMG Bonus.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.5,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.5,
        },
        {
          modifier: "Electro",
          modifierValue: 0.5,
        },
        {
          modifier: "Aero",
          modifierValue: 0.5,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.5,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6ThusHopeisRekindledwiththeRisingDawn",
      name: "Sequence Node 6: Thus, Hope is Rekindled with the Rising Dawn",
      details: `<span class="skilldescription">Targets affected by Unseen Snare - Finality takes 30% Amplified DMG from Negative Statuses.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:SpectroFrazzle",
          modifierValue: 0.3,
        },
        {
          modifier: "DMGDeepen:AeroErosion",
          modifierValue: 0.3,
        },
        {
          modifier: "DMGDeepen:ElectroFlare",
          modifierValue: 0.3,
        },
        {
          modifier: "DMGDeepen:FusionBurst",
          modifierValue: 0.3,
        },
        {
          modifier: "DMGDeepen:GlacioChafe",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Buling: [
    {
      key: `ExorcismSpell`,
      name: `Exorcism Spell`,
      details: `<span>All nearby Resonators in the team have their DMG Amplified by 15% for 30s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `ThunderSpellYinandYang`,
      name: `Thunder Spell - Yin and Yang`,
      details: `<div><span class="Highlight">Thunder Spell - Yin and Yang</span> grants 10% <span class="Highlight">Resonance Skill</span> DMG Bonus to all active Resonators in the team.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResonanceSkillDMGBonus",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `ThunderSpellHeavenEarthMind`,
      name: `Thunder Spell - Heaven, Earth, Mind`,
      details: `<div><span class="Highlight">Thunder Spell - Heaven, Earth, Mind</span> grants 25% <span class="Highlight">Resonance Skill</span> DMG Bonus to all active Resonators in the team.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResonanceSkillDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode6AlmightyForumLordofThunderSpell",
      name: `Sequence Node 6: "Almighty Forum Lord of Thunder Spell"`,
      details: `<div>The <span class="Highlight">Thunder Spell - Heaven, Earth, Mind</span> state now grants 50% <span class="Highlight">Resonance Skill</span> DMG Bonus to the active Resonator in the team.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ResonanceSkillDMGBonus",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lynae: [
    {
      key: "TuneBreakBoost",
      name: `Tune Break Boost`,
      details: `<div><span class="Highlight">Basic Attack - Visual Impact</span> consumes 3 points of True Color and grants all nearby Resonators in the team 40 points of Tune Break Boost for 30s.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.01,
        },
      ],
      minStacks: 0,
      maxStacks: 40,
      alwaysEnabled: false,
    },
    {
      key: "LetsHittheRoad",
      name: `Outro Skill: Let's Hit the Road!`,
      details: `The next incoming Resonator gain 15% All DMG Amplification and 25% Resonance Liberation DMG Amplification for 14s or until they are switched out.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
        {
          modifier: "DMGDeepen:Liberation",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "PrismaticOverblast",
      name: `Prismatic Overblast`,
      details: `Casting this skill grants all nearby Resonators in the team 24% All DMG Bonus that lasts for 30s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.24,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2IntoLightsVanishingPoint",
      name: "Sequence Node 2: Into Lights' Vanishing Point",
      details: `<span class="skilldescription">Casting Outro Skill grants the incoming Resonator 25% All-DMG Amplification for 14s or until the Resonator is switched out.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Mornye: [
    {
      key: "InterferedMarker",
      name: `Interfered Marker`,
      details: `<div>Targets affected by <span class="Highlight">Tune Rupture - Interfered</span> or <span class="Highlight">Tune Strain - Interfered</span> take increased DMG from all nearby Resonators in the team. For every 1% of Mornye's Energy Regen exceeding 100%, their DMG is increased by 0.25%, up to 40%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.0025,
          maximumValue: 0.4,
          modifierStep: 0.01,
          minStatValue: 100,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      key: "HighSyntonyField",
      name: `High Syntony Field`,
      details: `<div><span class="Highlight">High Syntony Field</span> lasts for 25s.<br>
- Increases the DEF of all nearby Resonators in the team within the <span class="Highlight">High Syntony Field</span> by 20%.<br>
- Inherits the <span class="Highlight">Syntony Field</span>'s boost to resistance to interruption and <span class="Highlight">Off-Tune Buildup Rate</span>.<br></div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DEF",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "Recursion",
      name: `Outro Skill: Recursion`,
      details: `Resonators in the team gain 25% All DMG Amplification for 30s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2MorningStarofEntropy",
      name: `Sequence Node 2: Morning Star of Entropy`,
      details: `<div>All nearby Resonators in the team gain Crit. DMG increase against targets with <span class="Highlight">Interfered Marker</span>: Every 1% of Mornye's Energy Regen over 100% grants 0.2% Crit. DMG increase, up to 32%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritDMG",
          modifierValue: 0.002,
          maximumValue: 0.32,
          modifierStep: 0.01,
          minStatValue: 100,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
  ],
  Aemeath: [
    {
      key: "SilentProtectionTuneRupture",
      name: `Silent Protection - Tune Rupture`,
      details: `<div>- In <span class="Highlight">Resonance Mode - Tune Rupture</span>: all Resonators in the team except Aemeath gain 10% All DMG Amplification for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SilentProtectionTuneRuptureShifting",
      name: `Silent Protection - Tune Rupture Shifting`,
      details: `<div>The All DMG Amplification effect is increased to 20% for Resonators who inflict <span class="Highlight">Tune Rupture - Shifting</span>.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SilentProtectionFusionBurst",
      name: `Silent Protection - Fusion Burst`,
      details: `<div>- In <span class="Highlight">Resonance Mode - Fusion Burst</span>: all Resonators in the team except Aemeath gain 10% All DMG Amplification for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SilentProtectionFusionBurstAppliers",
      name: `Silent Protection - Fusion Burst Appliers`,
      details: `<div>The All DMG Amplification effect is increased to 20% for Resonators who inflict <span class="Highlight">Fusion Burst</span>.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4EtherealWaltzonBinaryTides",
      name: `Sequence Node 4: Ethereal Waltz on Binary Tides`,
      details: `<div>When casting Intro Skill <span class="Highlight"><strong>Songs Across the Universe</strong></span>, Intro Skill <span class="Highlight"><strong>Debut of Meteoric Radiance</strong></span>, Resonance Skill <span class="Highlight"><strong>Sync Strike</strong></span> and Resonance Skill <span class="Highlight"><strong>Seraphic Duet</strong></span>, Resonators in the team gain 20% All-Attribute DMG Bonus for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "AllElementAttributeBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  LuukHerssen: [
    {
      key: "SequenceNode4PulseThrummingUnderRime",
      name: "Sequence Node 4: Pulse Thrumming Under Rime",
      details: `<div>After a Resonator in the team deals Tune Break DMG, all Resonators in the team deal 20% more DMG for 20s. This effect is unstackable.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Sigrika: [
    {
      key: "SequenceNode4ILoseYetIGain",
      name: "Sequence Node 4: I Lose, Yet I Gain",
      details: `<span class="skilldescription">When Resonators in the team cast Echo Skill, Resonators in the team gain an 20% ATK increase for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillTrueNamesAligned`,
      name: `Inherent Skill: True Names Aligned`,
      details: `<div>When any nearby Resonators in the team cast Echo Skill, Sigrika gains a stack of <span class="Highlight">Blessing of Runes</span>, up to 6 stacks. Echoes with the same name can only trigger this effect once. <br>This effect resets upon a lineup change.<br><br><span class="Title">Blessing of Runes</span><br>Each stack of <span class="Highlight">Blessing of Runes</span> grants the active Resonator in the team 3% Aero DMG Bonus and 3% Echo Skill DMG Bonus.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "Aero",
          modifierValue: 0.03,
        },
        {
          modifier: "EchoDMGBonus",
          modifierValue: 0.03,
        },
      ],
      minStacks: 0,
      maxStacks: 6,
      alwaysEnabled: false,
    },
  ],
  Hiyuki: [
    {
      key: "OutroSkillSnowlightBlessing",
      name: "Outro Skill: Snowlight Blessing",
      details: `<span class="skilldescription">Glacio DMG dealt by nearby Resonators other than Hiyuki in the team is Amplified by 20% against targets affected by <span class="Highlight">Glacio Chafe</span> for 20s.</span>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Glacio",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4LikeReedsonTides",
      name: "Sequence Node 4: Like Reeds on Tides",
      details: `<div>Casting <span style="color:#f7ca2f"><strong>Resonance Skill: Present Self</strong></span>, <span style="color:#f7ca2f"><strong>Frostblight: Jade Cleave</strong></span>, or <span style="color:#f7ca2f"><strong>Frostblight: Petalfall</strong></span> increases the damage dealt by all nearby Resonators in the team by 20% for 30s.<br><br>Restore 18% of Max HP while casting <span style="color:#f7ca2f"><strong>Frostblight: Jade Cleave</strong></span> or <span style="color:#f7ca2f"><strong>Frostblight: Petalfall</strong></span>.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Denia: [
    {
      key: `InherentSkillEtchedColorsFusionBurst`,
      name: `Inherent Skill: Etched Colors - Fusion Burst Mode`,
      details: `<div><span style="color:#ffd12f;" class="font-bold">Resonance Mode - Fusion Burst</span>: All Resonators in the team gain 30% Fusion DMG Bonus.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillEtchedColorsTuneStrain`,
      name: `Inherent Skill: Etched Colors - Tune Strain Mode`,
      details: `<div><span style="color:#ffd12f;" class="font-bold">Resonance Mode - Tune Strain</span>: All Resonators in the team gain 10 Tune Break Boost.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.1,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillEtchedColorsOffTuneBuildupRate`,
      name: `Inherent Skill: Etched Colors - Off-Tune Buildup Rate`,
      details: `<div><span style="color:#ffd12f;" class="font-bold">Resonance Mode - Tune Strain</span>: All Resonators in the team gain 10 Tune Break Boost. When a Resonator in the team has an Off-Tune Buildup Rate over 100%, every 10% that runs over increases the Resonator's Tune Break Boost by 8, up to 40.</div>`,
      hasStacks: true,
      modifiers: [],
      minStacks: 0,
      maxStacks: 150,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillUnfinishedLiesFusionBurst`,
      name: "Outro Skill: Unfinished Lies - Resonance Mode - Fusion Burst",
      details: `<div>When in <span style="color:#f7ca2f"><strong>Resonance Mode - Fusion Burst</strong></span>, Fusion Burst DMG against targets near the active Resonator in the team is Amplified by 60% for 30s.<br>This effect ends early when Denia switches modes.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:FusionBurst",
          modifierValue: 0.6,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillUnfinishedLiesTuneStrain`,
      name: "Outro Skill: Unfinished Lies - Resonance Mode - Tune Strain",
      details: `<div>When in <span style="color:#f7ca2f"><strong>Resonance Mode - Tune Strain</strong></span>, the incoming Resonator has their All DMG Amplified by 15% for 16s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillUnfinishedLiesTuneStrain2`,
      name: "Outro Skill: Unfinished Lies - Resonance Mode - Tune Strain Inflicted",
      details: `<div>When in <span style="color:#f7ca2f"><strong>Resonance Mode - Tune Strain</strong></span>, the incoming Resonator has their All DMG Amplified by 15% for 16s.<br>After this Resonator under this effect inflicts <span style="color:#f7ca2f"><strong>Tune Strain - Shifting</strong></span>, they gain 40% DMG Amplification instead.<br>This effect ends early when this Resonator is switched out or when Denia switches modes.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2TossedintheTidesofRealityFusionBurst",
      name: "Sequence Node 2: Tossed in the Tides of Reality - Fusion Burst",
      details: `<div>When Denia is in <span style="color:#f7ca2f"><strong>Resonance Mode - Fusion Burst</strong></span>, after a Resonator in the team inflicts <span style="color:#f7ca2f"><strong><span class="Highlight">Fusion Burst</span></strong></span> on the target, they gain 50% Fusion DMG Bonus for 15s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.5,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2TossedintheTidesofRealityTuneStrain",
      name: "Sequence Node 2: Tossed in the Tides of Reality - Tune Strain",
      details: `<div>When Denia is in <span style="color:#f7ca2f"><strong>Resonance Mode - Tune Strain</strong></span>, her <span style="color:#f7ca2f"><strong>Forte Circuit</strong></span> effect is enhanced: After a Resonator in the team inflicts <span style="color:#f7ca2f"><strong><span class="Highlight">Tune Strain - Shifting</span></strong></span> on the target, their Tune Break Boost is increased by 20 for 15s, and the target's <span style="color:#f7ca2f"><strong>Off-Tune Level</strong></span> is increased by 100% of the max. This effect can only be triggered once per 300s on the same target.<br>This effect ends when Denia switches forms.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.2,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lucilla: [
    {
      key: `InherentSkillSlowMotionEcho`,
      name: `Inherent Skill: Slow Motion - Echo`,
      details: `<div>When <span style="color:#f7ca2f"><strong>Focus Ring</strong></span> is deployed, Lucilla slows targets within her shot.<br>While casting <span style="color:#f7ca2f"><strong>Resonance Skill - Spotlight</strong></span>, Lucilla grants the following enhancements based on her <span style="color:#f7ca2f"><strong>Resonance Mode</strong></span>:<br>- When in <span style="color:#f7ca2f"><strong>Resonance Mode - Echo</strong></span>, Resonators in the team gain 25% Echo Skill DMG Bonus for 30s.<br>These enhancements end when Lucilla switches the Resonance Mode.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "EchoDMGBonus",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillSlowMotionGlacioChafe`,
      name: `Inherent Skill: Slow Motion - Glacio Chafe`,
      details: `<div>When <span style="color:#f7ca2f"><strong>Focus Ring</strong></span> is deployed, Lucilla slows targets within her shot.<br>While casting <span style="color:#f7ca2f"><strong>Resonance Skill - Spotlight</strong></span>, Lucilla grants the following enhancements based on her <span style="color:#f7ca2f"><strong>Resonance Mode</strong></span>:<br>- When in <span style="color:#f7ca2f"><strong>Resonance Mode - Glacio Chafe</strong></span>, Glacio RES of targets within a certain range around the active Resonator is reduced by 8% for 30s. If an enemy falls to <span style="color:#f7ca2f"><strong><span class="Highlight">Glacio Chafe</span></strong></span> DMG during this time, it counts as caused by the nearest active Resonator.<br>These enhancements end when Lucilla switches the Resonance Mode.</div>`,
      hasStacks: false,
      stance: "Glacio Chafe",
      modifiers: [
        {
          modifier: "ResistShred:Glacio",
          modifierValue: 0.08,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "Zoom",
      name: "Zoom",
      details: `<div>Each stack of <span style="color:#f7ca2f"><strong>Zoom</strong></span> increases the Crit. DMG of the active Resonator's Echo Skill by 10%.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "CritDMG:Echo",
          modifierValue: .1,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
    },
    {
      key: "MontageGlacioChafe",
      name: "Outro Skill: Montage",
      details: `<div>When in <span style="color:#f7ca2f"><strong>Resonance Mode - Glacio Chafe</strong></span>, <span style="color:#f7ca2f"><strong><span class="Highlight">Glacio Chafe</span></strong></span> DMG against targets within a certain range around the active Resonator is Amplified by 60% for 30s.
  This effect ends when Lucilla switches Resonance Modes.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:GlacioChafe",
          modifierValue: 0.6,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "MontageEcho",
      name: "Outro Skill: Montage",
      details: `<div>When in <span style="color:#f7ca2f"><strong>Resonance Mode - Echo</strong></span>, grant 50% Echo Skill DMG Amplification to the incoming Resonator for 14s.
This effect ends when the incoming Resonator is switched off the field or when Lucilla switches Resonance Modes.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Echo",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2SlumberingMoonlightGlacioChafe",
      name: "Sequence Node 2: Slumbering Moonlight",
      details: `<div>While casting <span style="color:#f7ca2f"><strong>Resonance Liberation - Clear As Day</strong></span>, Lucilla grants the following enhancements based on her <span style="color:#f7ca2f"><strong>Resonance Mode</strong></span>:<br>- When in <span style="color:#f7ca2f"><strong>Resonance Mode - Glacio Chafe</strong></span>, <span style="color:#f7ca2f"><strong><span class="Highlight">Glacio Chafe</span></strong></span> DMG against targets within a certain range around the active Resonator is Amplified by 80%.<br>These enhancements last as long as <span style="color:#f7ca2f"><strong><span class="Highlight">Reminiscence</span></strong></span> is active and remain effective for 30s after <span style="color:#f7ca2f"><strong><span class="Highlight">Reminiscence</span></strong></span> ends.<br>These effects end when Lucilla switches Resonance Modes.</div>`,
      hasStacks: false,
      stance: "Glacio Chafe",
      modifiers: [
        {
          modifier: "DMGDeepen:GlacioChafe",
          modifierValue: 0.8,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2SlumberingMoonlightEcho",
      name: "Sequence Node 2: Slumbering Moonlight",
      details: `<div>While casting <span style="color:#f7ca2f"><strong>Resonance Liberation - Clear As Day</strong></span>, Lucilla grants the following enhancements based on her <span style="color:#f7ca2f"><strong>Resonance Mode</strong></span>:<br>- When in <span style="color:#f7ca2f"><strong>Resonance Mode - Echo</strong></span>, grant 40% Echo Skill DMG Bonus to Resonators in the team.<br>These enhancements last as long as <span style="color:#f7ca2f"><strong><span class="Highlight">Reminiscence</span></strong></span> is active and remain effective for 30s after <span style="color:#f7ca2f"><strong><span class="Highlight">Reminiscence</span></strong></span> ends.<br>These effects end when Lucilla switches Resonance Modes.</div>`,
      hasStacks: false,
      stance: "Echo",
      modifiers: [
        {
          modifier: "EchoDMGBonus",
          modifierValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Rebecca: [
    {
      key: `InherentSkillLeftanOpening`,
      name: `Inherent Skill: Left an Opening!`,
      details: `<div><span style="color:#f7ca2f"><strong>Heavy Attack - Rat-tat-tat!: Huntress</strong></span> and <span style="color:#f7ca2f"><strong>Heavy Attack - Bang-bang-bang!: Guts</strong></span> gain increased Resistance to Interruption.<br>When Rebecca casts <span style="color:#f7ca2f"><strong>Resonance Liberation - Party 'til Dawn!</strong></span>, the ATK of all nearby Resonators in the team is increased by 20% for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillTagYoureItTuneBreakBoost`,
      name: `Inherent Skill: Tag, You're It! - Tune Break Boost`,
      details: `<div>When a Resonator in the team inflicts <span style="color:#f7ca2f"><strong><a href="#WwLink151101" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="151101">Hack - Shifting</a></strong></span>, their Tune Break Boost is increased by 30 for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `PreemChoomAmplify`,
      name: `Outro Skill: Preem Choom - Amplify`,
      details: `<div>The incoming Resonator gains <span style="color:#f7ca2f"><strong>Edgerunner Bonds</strong></span>, granting 15% All DMG Amplification for 14s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `PreemChoomHeavyAmplify`,
      name: `Outro Skill: Preem Choom - Heavy`,
      details: `<div>Resonators with <span style="color:#f7ca2f"><strong>Edgerunner Bonds</strong></span> gain 1 stacks of <span style="color:#f7ca2f"><strong>Overlimit</strong></span> every 0.2s, each stack granting 0.5% Heavy Attack DMG Amplification, up to 35% (Lucy automatically receives max stacks when her <span style="color:#f7ca2f"><strong>Edgerunner Bonds</strong></span> is active). Switching to another Resonator ends <span style="color:#f7ca2f"><strong>Edgerunner Bonds</strong></span> and <span style="color:#f7ca2f"><strong>Overlimit</strong></span> early.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "DMGDeepen:Heavy",
          modifierValue: 0.005,
        },
      ],
      minStacks: 0,
      maxStacks: 70,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2OhHeyChoom",
      name: "Sequence Node 2: Oh, Hey Choom! - All-Attribute",
      details: `<div>Casting <span style="color:#f7ca2f"><strong>Intro Skill - Yo, It's Big Boomin' Time!</strong></span>, <span style="color:#f7ca2f"><strong>Intro Skill - Hey, Leadhead, Come 'n' Get Me!</strong></span>, or <span style="color:#f7ca2f"><strong>Resonance Liberation - Party 'til Dawn!</strong></span> grants 20% All-Attribute DMG Bonus for all Resonators in the team for 30s.<br><span style="color:#f7ca2f"><strong><a href="#WwLink130806" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="130806">Hot Hand</a></strong></span> regenerates twice as fast when Rebecca is out of combat.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.2,
        },
        {
          modifier: "Aero",
          modifierValue: 0.2,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2OhHeyChoomDMGDeepen",
      name: "Sequence Node 2: Oh, Hey Choom! - DMG Deepen",
      details: `<div>When Resonators in the team inflict <span style="color:#f7ca2f"><strong><a href="#WwLink151101" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="151101">Hack - Shifting</a></strong></span>, they gain 15% All DMG Amplification for 30s.<br><span style="color:#f7ca2f"><strong><a href="#WwLink130806" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="130806">Hot Hand</a></strong></span> regenerates twice as fast when Rebecca is out of combat.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Lucy: [
    {
      key: "SpoofingProgramCyberwareMalfunction",
      name: "Spoofing Program: Cyberware Malfunction",
      details: `<div>Requires 4 RAM. Marked targets take 5% more DMG for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "specialMultiplier",
          modifierValue: 0.05,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SpoofingProgramBreachProtocol",
      name: "Spoofing Program: Breach Protocol",
      details: `<div>Requires 4 RAM. Marked targets' DEF is reduced by 5% for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DefReduction",
          modifierValue: 0.05,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "OutroSkillCountermeasureProgram",
      name: "Outro Skill: Countermeasure Program - Basic",
      details: `<div>The incoming Resonator gains 25% Basic Attack DMG Amplification for 14s or until they are switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Basic",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "OutroSkillCountermeasureProgramHack",
      name: "Outro Skill: Countermeasure Program - Hack Shifting",
      details: `<div>Grants all Resonators in the team <span style="color:#f7ca2f"><strong>Countermeasure Program</strong></span> for 25s.<br>While the effect is active, when an active Resonator in the team other than Lucy inflicts <span style="color:#f7ca2f"><strong><a href="#WwLink151101" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="151101">Hack - Shifting</a></strong></span>, that Resonator gains 20% All DMG Amplification.<br>While the effect is active, when a Resonator in the team other than Lucy is attacked, Lucy grants them 30% DMG Reduction for 3s and Stagnates their attacker for 1s. This effect can only trigger up to 1 time while <span style="color:#f7ca2f"><strong>Countermeasure Program</strong></span> is active. Obtaining <span style="color:#f7ca2f"><strong>Countermeasure Program</strong></span> again resets the effective charge. <br>When the All DMG Amplification is effective, switching to another Resonator ends the <span style="color:#f7ca2f"><strong>Countermeasure Program</strong></span> early.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode4NoLivingLegendsinNightCity",
      name: "Sequence Node 4: No Living Legends in Night City",
      details: `<div>When Resonators in the team inflict <span style="color:#f7ca2f"><strong><a href="#WwLink151101" class="underline decoration-dotted underline-offset-2 hover:cursor-help hover:text-accent" data-ww-link-id="151101">Hack - Shifting</a></strong></span>, Resonators in the team gain 20% All-Attribute DMG Bonus for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Fusion",
          modifierValue: 0.2,
        },
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
        {
          modifier: "Havoc",
          modifierValue: 0.2,
        },
        {
          modifier: "Spectro",
          modifierValue: 0.2,
        },
        {
          modifier: "Aero",
          modifierValue: 0.2,
        },
        {
          modifier: "Glacio",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Suisui: [
    {
      name: `Careless Landscape`,
      key: `CarelessLandscape`,
      details: `<div>Casting the skill deploys <span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> that lasts for 30s. When <span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> is active, Suisui enters the <span style="color:#ffd12f;" class="font-bold">Roaming Transcendent</span> state when casting <span style="color:#ffd12f;" class="font-bold">Outro Skill - Rippling Waters</span>.<br><span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> grants all nearby Resonators in the team the following enhancements:<br>- Inflicting a target with <span style="color:#ffd12f;" class="font-bold">Spectro Frazzle</span>, <span style="color:#ffd12f;" class="font-bold">Fusion Burst</span>, <span style="color:#ffd12f;" class="font-bold">Glacio Chafe</span>, and <span style="color:#ffd12f;" class="font-bold">Aero Erosion</span>, or dealing the corresponding Negative Status DMG increases the max stack limit of <span style="color:#ffd12f;" class="font-bold">Negative Status</span> the target can receive by 3 for 15s. This effect does not stack.<br>- Inflicting a target with <span style="color:#ffd12f;" class="font-bold">Electro Flare</span> or dealing the corresponding Negative Status DMG increases the max stack limits of <span style="color:#ffd12f;" class="font-bold">Electro Flare</span> and <span style="color:#ffd12f;" class="font-bold">Electro Rage</span> the target can receive by 3 for 15s. This effect does not stack.<br>- Consuming <span style="color:#ffd12f;" class="font-bold">Havoc Bane</span> stacks on the target after landing a skill allows the Resonator's Havoc DMG to ignore the target's DEF by 6% and Havoc RES by 12% for 30s. This effect does not stack.<br>Can be cast in mid-air close to the ground.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DEFIgnore:Havoc",
          modifierValue: 0.06,
        },
        {
          modifier: "ResistShred:Havoc",
          modifierValue: 0.12,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      name: `Outro Skill: Rippling Waters`,
      key: `OutroSkillRipplingWaters`,
      details: `Resonators in the team gain 25% All DMG Amplification for 30s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      name: `Outro Skill: Rippling Waters - 400 Floral Epistle`,
      key: `OutroSkillRipplingWaters400FloralEpistle`,
      details: `At least 400 <span style="color:#ffd12f;" class="font-bold">Floral Epistle</span> consumed:<br>
- If there is <span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> left on the field, incoming Resonators gain the following effect: If the Resonator has <span style="color:#ffd12f;" class="font-bold">Reflecting Shadows</span>, their DMG dealt is increased: For every 1% of Suisui's Energy Regen over 200%, the Resonator's DMG dealt is increased by 0.2%, up to 12%.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.002,
          maximumValue: 0.12,
          modifierStep: 0.01,
          minStatValue: 200,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      name: `Outro Skill: Rippling Waters - 600 Floral Epistle`,
      key: `OutroSkillRipplingWaters600FloralEpistle`,
      details: `At least 600 <span style="color:#ffd12f;" class="font-bold">Floral Epistle</span> consumed:<br>
- With the first interaction, while <span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> is active, incoming Resonators gain the following effect: Casting Outro Skill grants the incoming Resonator the following effect: Depleting the target's Negative Status stacks using skills increases the Resonator's ATK: For every 0.12% of Suisui's Energy Regen over 200%, the Resonator's ATK is increased by 0.1% for 6s, up to 50%. Effect lasts for 14s or until they are switched off field.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.001,
          maximumValue: 0.5,
          modifierStep: 0.0012,
          minStatValue: 200,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      name: `S2: Clouds Pour Like Molten Gold`,
      key: `S2CloudsPourLikeMoltenGold`,
      details: `Resonators in the team within the effect of <span style="color:#ffd12f;" class="font-bold">Ceaseless Landscape</span> gain 50% increased Crit. DMG.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritDMG",
          modifierValue: 0.5,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  YangyangXuanling: [
    {
      key: "OutroSkillAsTheWindWills",
      name: "Outro Skill: As the Wind Wills",
      details: `When a Resonator in the team other than Yangyang: Xuanling applies <span style="color:#ffd12f;" class="font-bold">Havoc Bane</span> to a target, that Resonator's Havoc DMG is Amplified by 20% for 20s.`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Havoc",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `SequenceNode4AcrossTheMilesALetterAndMyLonging`,
      name: `Sequence Node 4: Across the miles, a letter and my longing`,
      details: `<div>When casting <span style="color:#ffd12f;" class="font-bold">Intro Skill - Skybound Feather</span>, <span style="color:#ffd12f;" class="font-bold">Sword Stance Switch: Azure</span>, <span style="color:#ffd12f;" class="font-bold">Sword Stance Switch: Feather</span>, <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Sword Stance Flow: Azure</span>, or <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Sword Stance Flow: Feather</span>, the ATK of Resonators in the team is increased by 20% for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Roverelectromale: [
    {
      key: `Overshock`,
      name: `Overshock`,
      details: `<div>If Resonance Skill Overshock is cast by pressing the button, clear all Electric Surge to grant Resonators in the team 10% ATK Bonus for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.1,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillRumblingThunders`,
      name: `Outro Skill: Rumbling Thunders`,
      details: `<div>The incoming Resonator gains <span style="color:#ffd12f;" class="font-bold">Electro Core</span> for 20s or until the Resonator is switched out. When Resonators with <span style="color:#ffd12f;" class="font-bold">Electro Core</span> inflict Negative Statuses, their <span style="color:#ffd12f;" class="font-bold">Electro Core</span> is consumed and they gain 25% All DMG Amplification for 14s. Switching to another Resonator ends the effect.<br>Casting Outro Skill ends the <span style="color:#ffd12f;" class="font-bold">Apex Resonance</span> state and clears all <span style="color:#ffd12f;" class="font-bold">Thunder Rage</span>.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Roverelectrofemale: [
    {
      key: `Overshock`,
      name: `Overshock`,
      details: `<div>If Resonance Skill Overshock is cast by pressing the button, clear all Electric Surge to grant Resonators in the team 10% ATK Bonus for 20s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.1,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillRumblingThunders`,
      name: `Outro Skill: Rumbling Thunders`,
      details: `<div>The incoming Resonator gains <span style="color:#ffd12f;" class="font-bold">Electro Core</span> for 20s or until the Resonator is switched out. When Resonators with <span style="color:#ffd12f;" class="font-bold">Electro Core</span> inflict Negative Statuses, their <span style="color:#ffd12f;" class="font-bold">Electro Core</span> is consumed and they gain 25% All DMG Amplification for 14s. Switching to another Resonator ends the effect.<br>Casting Outro Skill ends the <span style="color:#ffd12f;" class="font-bold">Apex Resonance</span> state and clears all <span style="color:#ffd12f;" class="font-bold">Thunder Rage</span>.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Qingxiao: [
    {
      key: `SequenceNode4WhereverTheRoadLeadsSideBySide`,
      name: `Sequence Node 4: Wherever the Road Leads, Side by Side`,
      details: `<div>When Resonators in the team apply <span style="color:#ffd12f;" class="font-bold">Tune Strain - Shifting</span>, ATK is increased by 20%, lasting 8s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.2,
        }
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Jingran: [
    {
      key: `SequenceNode4WhereRealityMeetsIllusionWhereLivingMeetDead`,
      name: `Sequence Node 4: Where Reality Meets Illusion, Where Living Meet Dead`,
      details: `<div>When a Resonator in the team gains a Shield, all Resonators in the team gain 20% All-Attribute DMG Bonus for 30s.</div>`,
      icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_JingranM4_UI.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "AllElementAttributeBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Hsin: [
    {
      key: `InherentSkillTidesOfSuccessionElectroFlareERover`,
      name: `Inherent Skill: Tides of Succession`,
      details: `<div>While in <span style="color:#ffd12f;" class="font-bold">Resonance Mode - Electro Flare</span>, after Resonators in the team inflict <span style="color:#ffd12f;" class="font-bold">Electro Flare</span>. In addition, if Rover: Electro is in the same team, when Rover: Electro casts <span style="color:#ffd12f;" class="font-bold">Intro Skill - Thunderous Fury</span>, both Hsin and Rover: Electro gain 20% Electro DMG Bonus for 7s.<br>This effect resets when a Resonator is added to the team or when Hsin switches Resonance Mode.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Electro",
          modifierValue: 0.2,
          specificCharacters: [
            "Roverelectrofemale",
            "Roverelectromale",
          ],
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `InherentSkillGleaningSimpleJoysUnison`,
      name: `Inherent Skill: Gleaning Simple Joys`,
      stance: "Unison",
      details: `<div>While in <span style="color:#ffd12f;" class="font-bold">Resonance Mode - Unison</span>, the maximum stacks of the <span style="color:#ffd12f;" class="font-bold">Unison Boon</span> effect on Resonators in the team are increased by 1. When a Resonator in the team triggers <span style="color:#ffd12f;" class="font-bold">Unison Response</span>, all Resonators in the team gain 1 stacks of <span style="color:#ffd12f;" class="font-bold">Unison Boon</span> for 30s. This effect can only grant up to 1 stacks of <span style="color:#ffd12f;" class="font-bold">Unison Boon</span>.</div>`,
      hasStacks: false,
      modifiers: [],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillHerselfaThousandLanterns`,
      name: `Outro Skill: Herself a Thousand Lanterns`,
      stance: "Unison",
      details: `<div>While in Resonance Mode - Unison, Resonators in the team other than Hsin gain Shared Light when they gain Unison. After Hsin casts Outro Skill, Resonators with Shared Light gain 20% All DMG Amplification for 30s.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconXin/SP_IconXinT.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillHerselfaThousandLanternsElectroFlare`,
      name: `Outro Skill: Herself a Thousand Lanterns (Electro Flare)`,
      stance: "Electro Flare",
      details: `<div>While in Resonance Mode - Electro Flare, Electro DMG dealt by Resonators in the team other than Hsin is Amplified by 20% for 20s.
The above effects end early when Hsin switches Resonance Mode.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconXin/SP_IconXinT.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Electro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `SequenceNode4ARiverOfLanternsARiverOfWishes`,
      name: `Sequence Node 4: A River of Lanterns, a River of Wishes`,
      details: `<div>When Resonators in the team inflict <span style="color:#ffd12f;" class="font-bold">Electro Flare</span> or <span style="color:#ffd12f;" class="font-bold">Electro Rage</span> to a target, or when Resonators in the team gain <span style="color:#ffd12f;" class="font-bold">Unison</span> or trigger <span style="color:#ffd12f;" class="font-bold">Unison Response</span>, all Resonators in the team gain 20% All-Attribute DMG Bonus for 30s.</div>`,
      icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_XinM4_UI.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "AllElementAttributeBonus",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `SequenceNode6TheMoonOwesItsLightToTheLiving`,
      name: `Sequence Node 6: The Moon Owes Its Light to the Living`,
      details: `<div>When a Resonator in the team triggers <span style="color:#ffd12f;" class="font-bold">Unison Response</span>, all Resonators in the team gain 1 stack of <span style="color:#ffd12f;" class="font-bold">Unison Boon</span> for 30s. This effect does not stack.</div>`,
      icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_XinM6_UI.webp`,
      hasStacks: false,
      modifiers: [],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
  Suoming: [
    {
      key: `SunkenSealForgedLock`,
      name: `Sunken Seal, Forged Lock`,
      details: `<div>When Suoming has Unison and is switched out, she gains the Aligned Seals effect for 30s.
While this effect is active, Suoming's Outro Skill grants the incoming Resonator 30% Electro DMG Bonus. This effect lasts for 8s or until the Resonator is switched out.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconSuoming/SP_IconSuomingD2.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "Electro",
          modifierValue: 0.3,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `SunkenSealForgedLockUnison`,
      name: `Sunken Seal, Forged Lock. (Unison)`,
      details: `<div>When Suoming has Unison and is switched out, she gains the Aligned Seals effect for 30s.
While this effect is active, Suoming's Outro Skill grants the incoming Resonator an additional 20% for each stack of Unison Boon they have, up to 40%. This effect lasts for 8s or until the Resonator is switched out.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconSuoming/SP_IconSuomingD2.webp`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "Electro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 2,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillCanopyRumble`,
      name: `Outro Skill: Canopy Rumble`,
      details: `<div>The incoming Resonator gains 20% Electro DMG Amplification</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconSuoming/SP_IconSuomingY.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Electro",
          modifierValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `OutroSkillCanopyRumbleUnison`,
      name: `Outro Skill: Canopy Rumble (Unison)`,
      details: `<div>The incoming Resonator, while having Unison Boon, they gain 25% Resonance Skill DMG Amplification for 8s or until the Resonator is switched out.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconSuoming/SP_IconSuomingY.webp`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen:Skill",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: `S2BreakingThunderSlayingEvil`,
      name: `S2: Breaking Thunder, Slaying Evil`,
      details: `<div>Casting Outro Skill increases the incoming Resonator's Crit. DMG by 10%, plus an additional 6% for each stack of Unison Boon they have, up to 24%. This effect lasts for 30s or until the Resonator is switched out.</div>`,
      icon: `https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconXin/SP_IconXinY.webp`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "CritDMG",
          modifierValue: 0.06,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
    },
    {
      key: `SequenceNode6NineShadowsAtHerSide`,
      name: `Sequence Node 6: Nine Shadows at Her Side`,
      details: `<div>The effect of each stack of <span style="color:#ffd12f;" class="font-bold">Unison Boon</span> is increased by 50%, up to 4 stacks of <span style="color:#ffd12f;" class="font-bold">Unison Boon</span>.</div>`,
      icon: `https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconDevice/T_IconDevice_SuomingM6_UI.webp`,
      hasStacks: true,
      // +50% to each Unison Boon stack's 3% Total DMG = 1.5% per stack. Like
      // S2BreakingThunderSlayingEvil above, `stacks` is the receiver's Unison
      // Boon stack count.
      modifiers: [
        {
          modifier: "TotalDamage",
          modifierValue: 0.015,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
    },
  ],
  Lily: [
    {
      key: "DreamAroma",
      name: `Dream Aroma`,
      details: `<div>While <span class="Highlight">Cradle Lullaby</span> is active, each Intro Skill cast by a Resonator in the team other than Lily grants 1 stack of <span class="Highlight">Dream Aroma</span>. Stacks up to 4 times. Each stack increases the ATK of all Resonators on the team by 0.1% for every 1% of Lily's Energy Regen above 190%, up to 7%. Removed when Lily is the incoming Resonator or when Cradle Lullaby ends.</div>`,
      hasStacks: true,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.001,
          modifierStep: 0.01,
          minStatValue: 190,
          perStackMaximumValue: 0.07,
          maximumValue: 0.28,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      key: "SilveredDreamATK",
      name: `Silvered Dream - ATK`,
      details: `<div>Granted by Lily's Outro Skill after Heavy Attack - Fairytale's Finale or Phantasm's End. When the Resonator with this effect is the Active Resonator and can trigger Unison Response, each stack of Unison Boon on the team increases their ATK by 0.1% for every 1% of Lily's Energy Regen above 190%, up to 7%, counting up to 4 stacks of Unison Boon.</div>`,
      // `stacks` is the team's Unison Boon stack count
      hasStacks: true,
      modifiers: [
        {
          modifier: "ATK",
          modifierValue: 0.001,
          modifierStep: 0.01,
          minStatValue: 190,
          perStackMaximumValue: 0.07,
          maximumValue: 0.28,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      key: "SilveredDreamEchoCrit",
      name: `Silvered Dream - Echo Skill Crit`,
      details: `<div>The active Resonator's Echo Skill Crit. Rate and Echo Skill Crit. DMG are increased. Every 0.7% of Lily's Energy Regen above 190% increases Echo Skill Crit. Rate by 0.1%, up to 10%, and Echo Skill Crit. DMG by 0.2%, up to 20%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "CritRate:Echo",
          modifierValue: 0.001,
          modifierStep: 0.007,
          minStatValue: 190,
          maximumValue: 0.1,
        },
        {
          modifier: "CritDMG:Echo",
          modifierValue: 0.002,
          modifierStep: 0.007,
          minStatValue: 190,
          maximumValue: 0.2,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Energy Regen",
      realisticBaseAttrValue: 260,
    },
    {
      key: "OutroSkillBloomingFragrance",
      name: `Outro Skill: Blooming Fragrance`,
      details: `<div>Resonators in the team gain 25% All DMG Amplification for 30s.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2ListenARequiemFromTheDreamCradle",
      name: `Sequence Node 2: Listen, a Requiem from the Dream Cradle`,
      details: `<div>While <span class="Highlight">Cradle Lullaby</span> is active, when a Resonator in the team other than Lily casts an Intro Skill, each stack of <span class="Highlight">Dream Aroma</span> additionally increases Crit. Rate by 2% and Crit. DMG by 6%.</div>`,
      // `stacks` is the Dream Aroma stack count
      hasStacks: true,
      modifiers: [
        {
          modifier: "CritRate",
          modifierValue: 0.02,
        },
        {
          modifier: "CritDMG",
          modifierValue: 0.06,
        },
      ],
      minStacks: 0,
      maxStacks: 4,
      alwaysEnabled: false,
    },
  ],
  // Lucielle: [
  //   {
  //     key: "OutroSkillJusticeCalls",
  //     name: `Outro Skill: Justice Calls`,
  //     details: `<div>Casting Outro Skill grants all Resonators in the team 25% All DMG Amplification for 30s.</div>`,
  //     hasStacks: false,
  //     modifiers: [
  //       {
  //         modifier: "DMGDeepen",
  //         modifierValue: 0.25,
  //       },
  //     ],
  //     minStacks: 0,
  //     maxStacks: 0,
  //     alwaysEnabled: false,
  //   },
  //   {
  //     key: "HeartforgeSynchrony",
  //     name: `Heartforge - Synchrony`,
  //     details: `<div>Granted to the Resonator who inflicts Tune Rupture - Shifting or Tune Concord - Shifting (Tune Concord - Shifting also grants it to the whole team), or to the whole team by Lucielle's Resonance Liberation at Sequence Node 1. With both <span class="Highlight">Heartforge - Synchrony</span> and <span class="Highlight">Reel-In Ready</span>, the Resonator's ATK is increased: every 0.8% of Lucielle's Energy Regen above 100% counts as 0.1% ATK, up to 20%.</div>`,
  //     hasStacks: false,
  //     modifiers: [
  //       {
  //         modifier: "ATK",
  //         modifierValue: 0.001,
  //         modifierStep: 0.008,
  //         minStatValue: 100,
  //         maximumValue: 0.2,
  //       },
  //     ],
  //     minStacks: 0,
  //     maxStacks: 0,
  //     alwaysEnabled: false,
  //     inputBase: true,
  //     modifierBasedOn: "Energy Regen",
  //     realisticBaseAttrValue: 260,
  //   },
  //   {
  //     key: "HeartforgePursuit",
  //     name: `Heartforge - Pursuit`,
  //     details: `<div>Granted to the Resonator who inflicts Tune Rupture - Shifting or Tune Concord - Shifting, or to the whole team by Lucielle's Resonance Liberation at Sequence Node 1. With both <span class="Highlight">Heartforge - Pursuit</span> and <span class="Highlight">Reel-In Ready</span>, the Resonator's ATK is increased: every 0.8% of Lucielle's Energy Regen above 100% counts as 0.1% ATK, up to 20%.</div>`,
  //     hasStacks: false,
  //     modifiers: [
  //       {
  //         modifier: "ATK",
  //         modifierValue: 0.001,
  //         modifierStep: 0.008,
  //         minStatValue: 100,
  //         maximumValue: 0.2,
  //       },
  //     ],
  //     minStacks: 0,
  //     maxStacks: 0,
  //     alwaysEnabled: false,
  //     inputBase: true,
  //     modifierBasedOn: "Energy Regen",
  //     realisticBaseAttrValue: 260,
  //   },
  //   {
  //     key: "SequenceNode2MindAndHeart",
  //     name: `Sequence Node 2: Mind and Heart`,
  //     details: `<div>A Resonator who inflicts Tune Concord - Shifting or Tune Rupture - Shifting gains <span class="Highlight">Heartforge - Ambush</span>. With both <span class="Highlight">Reel-In Ready</span> and <span class="Highlight">Heartforge - Ambush</span>, every 1% of Lucielle's Energy Regen above 100% increases their Crit. DMG by 0.25%, up to 40%, and their Off-Tune Buildup Rate by 20%.</div>`,
  //     hasStacks: false,
  //     modifiers: [
  //       {
  //         modifier: "CritDMG",
  //         modifierValue: 0.0025,
  //         modifierStep: 0.01,
  //         minStatValue: 100,
  //         maximumValue: 0.4,
  //       },
  //     ],
  //     minStacks: 0,
  //     maxStacks: 0,
  //     alwaysEnabled: false,
  //     inputBase: true,
  //     modifierBasedOn: "Energy Regen",
  //     realisticBaseAttrValue: 260,
  //   },
  // ],
  Anna: [
    {
      key: "OutroSkillLingeringScentTuneConcord",
      name: `Outro Skill: Lingering Scent (Tune Concord)`,
      details: `<div>While Anna is in <span class="Highlight">Resonance Mode - Tune Concord</span>, the incoming Resonator gains 15% All DMG Amplification and 25% Basic Attack DMG Amplification for 16s. Ends early if the Resonator is switched out or Anna switches Resonance Mode.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
        {
          modifier: "DMGDeepen:Basic",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "OutroSkillLingeringScentTuneRupture",
      name: `Outro Skill: Lingering Scent (Tune Rupture)`,
      details: `<div>While Anna is in <span class="Highlight">Resonance Mode - Tune Rupture</span>, the incoming Resonator gains 15% All DMG Amplification for 16s. Ends early if the Resonator is switched out or Anna switches Resonance Mode.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.15,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "OutroSkillLingeringScentTuneRuptureShifting",
      name: `Outro Skill: Lingering Scent (Tune Rupture - Shifting)`,
      details: `<div>While the Tune Rupture Outro effect is active, after that Resonator inflicts <span class="Highlight">Tune Rupture - Shifting</span>, the All DMG Amplification gained is increased to 40%. Enable together with the Tune Rupture Outro: this adds the extra 25%.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
    {
      key: "Bloodbathed",
      name: `Bloodbathed`,
      details: `<div>Basic Attack - Crescent Moon Waltz Stage 4 consumes <span class="Highlight">Bloodthirst</span>; Anna's next Outro Skill grants the incoming Resonator <span class="Highlight">Bloodbathed</span>, which gives 1% DMG Bonus for each stack of Bloodthirst consumed, up to 40%, for 16s. Stacks are the Bloodthirst consumed.</div>`,
      // `stacks` is the Bloodthirst consumed by Crescent Moon Waltz Stage 4
      hasStacks: true,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.01,
        },
      ],
      minStacks: 0,
      maxStacks: 40,
      alwaysEnabled: false,
    },
    {
      key: "SequenceNode2NewMoonEclipsed",
      name: `Sequence Node 2: New Moon Eclipsed`,
      details: `<div>While Anna is in <span class="Highlight">Resonance Mode - Tune Rupture</span>, Resonators with <span class="Highlight">Bloodbathed</span> gain an additional 1% DMG Bonus for every stack of Bloodthirst consumed by Basic Attack - Crescent Moon Waltz Stage 4, up to 40%. Stacks are the Bloodthirst consumed.</div>`,
      // `stacks` is the Bloodthirst consumed by Crescent Moon Waltz Stage 4
      hasStacks: true,
      modifiers: [
        {
          modifier: "DMGBonus",
          modifierValue: 0.01,
        },
      ],
      minStacks: 0,
      maxStacks: 40,
      alwaysEnabled: false,
    },
    {
      key: "BloodbathedTuneBreakBoost",
      name: `Bloodbathed (Tune Break Boost)`,
      details: `<div>After a Resonator with <span class="Highlight">Bloodbathed</span> inflicts <span class="Highlight">Tune Concord - Shifting</span> or <span class="Highlight">Tune Rupture - Shifting</span> (matching Anna's Resonance Mode) for the first time during Bloodbathed, their Tune Break Boost is increased by 8 points for every 10% of their Off-Tune Buildup Rate exceeding 100%, up to 40 points, for 30s. Enter that Resonator's Off-Tune Buildup Rate.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.08,
          modifierStep: 0.1,
          minStatValue: 100,
          maximumValue: 0.4,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Off-Tune Buildup Rate",
      realisticBaseAttrValue: 150,
    },
    {
      key: "SequenceNode2NewMoonEclipsedTuneConcord",
      name: `Sequence Node 2: New Moon Eclipsed`,
      details: `<div>While Anna is in <span class="Highlight">Resonance Mode - Tune Concord</span>, after a Resonator with <span class="Highlight">Bloodbathed</span> inflicts <span class="Highlight">Tune Concord - Shifting</span> for the first time during Bloodbathed, their Tune Break Boost is increased by an additional 12 points for every 10% of their Off-Tune Buildup Rate exceeding 100%, up to 60 points, for 30s. Enter that Resonator's Off-Tune Buildup Rate.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "tuneBreakBoost",
          modifierValue: 0.12,
          modifierStep: 0.1,
          minStatValue: 100,
          maximumValue: 0.6,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
      inputBase: true,
      modifierBasedOn: "Off-Tune Buildup Rate",
      realisticBaseAttrValue: 150,
    },
    {
      key: "SequenceNode6EvernightRevelry",
      name: `Sequence Node 6: Evernight Revelry`,
      details: `<div>When Anna casts Outro Skill and grants <span class="Highlight">Bloodbathed</span> to the incoming Resonator, that Resonator gains 25% All DMG Amplification for 16s. This effect ends immediately if the Resonator is switched out.</div>`,
      hasStacks: false,
      modifiers: [
        {
          modifier: "DMGDeepen",
          modifierValue: 0.25,
        },
      ],
      minStacks: 0,
      maxStacks: 0,
      alwaysEnabled: false,
    },
  ],
};

export const allEchoBuffs = [
  {
    key: "ImpermanenceHeron",
    name: "Impermanence Heron",
    details: `<span class="skilldescription">If the current character uses their Outro Skill within the next <span class="Highlight">15s</span>, the next character’s damage dealt will be boosted by <span class="Highlight">12%</span> for 15s.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ImpermanenceHeron.png",
    hasStacks: false,
    modifiers: [
      {
        modifier: "DMGBonus",
        modifierValue: 0.12,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "BellBorneGeochelone",
    name: "Bell-Borne Geochelone",
    details: `<span class="description">Activate the protection of Bell-Borne Geochelone. Obtain a Bell-Borne Shield that lasts for <span class="param">15</span>s

The Bell-Borne Shield provides <span class="param">50.00%</span> DMG Reduction and <span class="param">10.00%</span> DMG Boost for the current team members, and disappears after the current character is hit for <span class="param">3</span> times.

CD: <span class="param">20</span>s</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/BellBorneGeochelone.png",
    hasStacks: false,
    modifiers: [
      {
        modifier: "DMGBonus",
        modifierValue: 0.1,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "FallacyOfNoReturn",
    name: "Fallacy of No Return",
    details: `<span class="description">Increases attack of all team characters by <span class="Highlight">10%</span>, lasting for 20 seconds.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/FallacyOfNoReturn.png",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.1,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "Hyvatia",
    name: "Hyvatia",
    details: `<span class="description">Casting Outro Skill within 15s after summoning Hyvatia grants 10.00% All-Attribute DMG Bonus to the next Resonator using Intro Skill for 15s.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Hyvatia.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "AllElementAttributeBonus",
        modifierValue: 0.1,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "Glommoth",
    name: "Glommoth",
    details: `Casting Outro Skill within 15s after summoning Glommoth grants 12.00% Glacio DMG Bonus to the incoming Resonator for 15s.
CD: 20s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/Glommoth.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.12,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "Polemos",
    name: "Polemos",
    details: `Casting Outro Skill within 15s after summoning Polemos increases the incoming Resonator's ATK by 10.00% for 15s.
CD: 20s.`,
    imageUrl:
      "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_34035_UI.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.1,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "VoidwingMoth",
    name: "Voidwing Moth",
    details: `Within 15s after using this Echo skill, casting Outro Skill increases the incoming Resonator's ATK by 12.00% for 15s.</br>CD: 25s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/VoidwingMoth.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.12,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "ReminiscenceDenia",
    name: "Reminiscence: Denia",
    details: `Within the next 15s, casting Outro Skill grants the incoming Resonator 12.00% Fusion DMG Bonus for 15s.<br>
CD: 20s`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/ReminiscenseDenia.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.12,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "Soulfrayer",
    name: "Soulfrayer",
    details: `Casting Outro Skill within 15s after summoning Soulfrayer grants 12.00% Electro DMG Bonus to the incoming Resonator for 15s.`,
    imageUrl: "https://static.nanoka.cc/assets/ww/UIResources/Common/Image/IconMonsterHead/T_IconMonsterHead_32071_UI.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.12,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "RejuvenatingGlow",
    name: "Rejuvenating Glow",
    details: `<span class="skilldescription">Upon healing allies, increase ATK of the entire team by <span class="Highlight">15%</span> , lasting <span class="Highlight">30s</span>.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/RejuvenatingGlow.webp",
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.15,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "MoonlitClouds",
    name: "Moonlit Clouds",
    details: `<span class="skilldescription">Upon using Outro Skill, ATK of the next Resonator increases by <span class="Highlight">22.5%</span> , for <span class="Highlight">15s</span>.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/MoonlitClouds.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.225,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "MidnightVeil",
    name: "Midnight Veil",
    details: `<span class="description">Increases the next character's <span class="Dark">Havoc</span> DMG by <span class="Highlight">15%</span> for <span class="Highlight">15</span> seconds</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/MidnightVeil.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Havoc",
        modifierValue: 0.15,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "EmpyreanAnthem",
    name: "Empyrean Anthem",
    details: `<span class="description">Upon a critical hit of Coordinated Attack, increase the active Resonator's ATK by 20% for 4s.</span>`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/EmpyreanAnthem.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.2,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "GustsofWelkin",
    name: "Gusts of Welkin",
    details: `Inflicting Aero Erosion upon enemies increases <span class="Wind">Aero</span> DMG for all Resonators in the team by 15%.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/GustsofWelkin.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Aero",
        modifierValue: 0.15,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "FlamingClawprint",
    name: "Flaming Clawprint",
    details: `Casting Resonance Liberation increases Fusion DMG of Resonators in the team by 15%, lasting for 35s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/FlamingClawprint.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.15,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
  {
    key: "LawofHarmony",
    name: "Law of Harmony",
    details: `Casting Echo Skill grants 30% Heavy Attack DMG Bonus to the caster for 4s.</br>Additionally, all Resonators in the team gain 4% Echo Skill DMG Bonus for 30s, stacking up to 4 times. Echoes of the same name can only trigger this effect once. The record of Echo triggering this effect is cleared along with this effect. At 4 stacks, casting Echo Skill again resets the duration of this effect.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/LawofHarmony.webp",
    hasStacks: true,
    modifiers: [
      {
        modifier: "EchoDMGBonus",
        modifierValue: 0.04,
      },
    ],
    minStacks: 0,
    maxStacks: 4,
    alwaysEnabled: false,
  },
  {
    key: "PactofNeonlightLeap",
    name: "Pact of Neonlight Leap",
    details: `Casting Outro Skill increases the ATK of the incoming Resonator by 15%, with each point of Tune Break Boost additionally increasing ATK by 0.3%, up to 15%. This effect lasts for 15s, or until the Resonator is switched out.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/PactofNeonlightLeap.webp",
    hasStacks: true,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.003,
      },
    ],
    minStacks: 0,
    maxStacks: 50,
    alwaysEnabled: false,
  },
  {
    key: "HaloofStarryRadiance",
    name: "Halo of Starry Radiance",
    details: `When healing a Resonator in the team, every 1% of Off-Tune Buildup Rate grants a 0.2% ATK increase to all Resonators in the team for 4s, up to 25%. Effects of the same name cannot be stacked.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/HaloofStarryRadiance.webp",
    hasStacks: true,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.002,
      },
    ],
    minStacks: 0,
    maxStacks: 125,
    alwaysEnabled: false,
  },
  {
    key: "ChromaticFoam",
    name: "Chromatic Foam",
    details: `When the Resonator inflicts Fusion Burst on the enemies, they gain the following effects: Gain 10% Fusion DMG Bonus for 15 s. While this effect is active, casting an Outro Skill grants the incoming Resonator 25% Fusion DMG Bonus for 15s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/ChromaticFoam.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Fusion",
        modifierValue: 0.25,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "WishesofQuietSnowfall",
    name: "Wishes of Quiet Snowfall",
    details: `Casting Outro Skill removes Snowfall and grants 25% Glacio DMG Bonus to the incoming Resonator for 15s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/WishesofQuietSnowfall.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Glacio",
        modifierValue: 0.25,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "ReelofSplicedMemories",
    name: "Reel of Spliced Memories",
    details: `Inflicting Tune Rupture - Shifting or Tune Strain - Shifting on enemies increases the Tune Break Boost of Resonators in the team by 20 for 30s. Effects of the same name do not stack.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/ReelofSplicedMemories.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "tuneBreakBoost",
        modifierValue: 0.2,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "SongofFeatheredTrace",
    name: "Song of Feathered Trace",
    details: `Upon inflicting Glacio Chafe, gain Chongming's Feather, which grants a 0.1% increase in ATK to Resonators in the team for every 1% of the Resonator's Energy Regen, up to 25%, lasting 10s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/SongofFeatheredTrace.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.001,
        maximumValue: 0.25,
        modifierStep: 0.01,
        minStatValue: 0,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
    inputBase: true,
    modifierBasedOn: "Energy Regen",
    realisticBaseAttrValue: 250,
  },
  {
    key: "FlashofElectricReflection",
    name: "Flash of Electric Reflection",
    details: `When the Resonator inflicts Electro Flare on enemies, they gain the following effects: Gain 10% Electro DMG Bonus for 15s. While this effect is active, casting Outro Skill grants the incoming Resonator 25% Electro DMG Bonus for 15s.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/FlashofElectricReflection.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "Electro",
        modifierValue: 0.25,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "FlowerofTingedYearning",
    name: "Flower of Tinged Yearning",
    details: `Healing a Resonator in the team increases the ATK of all Resonators in the team by 10% for 30s. Effects of the same name cannot be stacked.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/FlowerofTingedYearning.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.1,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "FlowerofTingedYearningUnison",
    name: "Flower of Tinged Yearning (Unison)",
    details: `While the effect is active, if the Resonator gains Unison or triggers Unison Response, their ATK is further increased by 15%.`,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/sets/FlowerofTingedYearning.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.15,
      },
    ],
    alwaysEnabled: false,
  },
  {
    key: "VowforTomorrow",
    name: "Vow for Tomorrow",
    details: `When the Resonator heals Resonators in the team, they gain Dusk for 3s. Each time they deduct their HP, they gain Dawn for 3s. When they have both Dusk and Dawn, both are removed, and all the nearby Resonators in the team gain 0.01% All-Attribute DMG Bonus for every 0.1% Energy Regen the Resonator has, up to 25%. This effect lasts for 30s.`,
    imageUrl: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconElementAttri/T_IconElementAttriCureA1.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "AllElementAttributeBonus",
        modifierValue: 0.001,
        maximumValue: 0.25,
        modifierStep: 0.01,
        minStatValue: 0,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
    inputBase: true,
    modifierBasedOn: "Energy Regen",
    realisticBaseAttrValue: 250,
  },
  {
    key: "ThornsofAmbition",
    name: "Thorns of Ambition",
    details: `The Resonator gains Truce for 10s when they heal themselves. Inflicting Tune Concord - Shifting on an enemy grants the Resonator Compulsion for 10s. When the Resonator has both Truce and Compulsion, casting Outro Skill removes both Truce and Compulsion and increases the ATK of the incoming Resonator switched in with an Intro Skill by 40% for 15s or until they are switched out.`,
    imageUrl: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconElementAttri/T_IconElementAttriFireA3.webp",
    hasStacks: false,
    modifiers: [
      {
        modifier: "ATK",
        modifierValue: 0.4,
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    alwaysEnabled: false,
  },
];

export const allWeaponTeamBuffs = [
  {
    name: "Static Mist",
    key: "StaticMistATK",
    weaponType: "Pistol",
    hasStacks: true,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/StaticMist.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.1,
          "2": 0.125,
          "3": 0.15,
          "4": 0.175,
          "5": 0.2,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 1,
    details:
      "When Outro Skill is released, increases the switched-in Resonator's ATK by 10%/12.5%/15%/17.5%/20%, stacking up to 1 time(s). This effect lasts for 14s.",
    alwaysEnabled: false,
  },
  {
    name: "Stellar Symphony",
    key: "StellarSymphonyATK",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/StellarSymphony.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.14,
          "2": 0.175,
          "3": 0.21,
          "4": 0.245,
          "5": 0.28,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `<span class="skilldescription">Restore <span class="param">8/10/12/14/16</span> Concerto Energy when casting Resonance Liberation. This effect can be triggered <span class="param">1</span> time(s) every <span class="param">20</span>s. When casting Resonance Skill that heals, increase nearby party members' ATK by <span class="param">14%/17.5%/21%/24.5%/28%</span> for <span class="param">30</span>s. Effects of the same name cannot be stacked.</span>`,
    alwaysEnabled: false,
  },
  {
    name: "Luminous Hymn Spectro Frazzle Amplify",
    key: "LuminousHymnSpectroFrazzle",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/LuminousHymn.png",
    modifiers: [
      {
        modifier: "DMGDeepen:SpectroFrazzle",
        modifierByRefinement: {
          "1": 0.3,
          "2": 0.375,
          "3": 0.45,
          "4": 0.525,
          "5": 0.6,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Casing Outro Skill Amplifies the DMG from Spectro Frazzle on enemies around the active resonator by <span class="param">30%/37.5%/45%/52.5%/60%</span> for 30s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Bloodpact's Pledge Aero Amplify",
    key: "BloodpactsPledgeAeroDeepen",
    weaponType: "Sword",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/BloodpactsPledge.webp",
    modifiers: [
      {
        modifier: "DMGDeepen:Aero",
        modifierByRefinement: {
          "1": 0.1,
          "2": 0.14,
          "3": 0.18,
          "4": 0.22,
          "5": 0.26,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `When Rover: Aero casts Resonance Skill Unbound Flow, Aero DMG dealt by nearby Resonators on the field is Amplified by <span class="param">10%/14%/18%/22%/26%</span> for <span class="param">30</span>s.</span>`,
    alwaysEnabled: false,
  },
  {
    name: "Woodland Aria Aero RES Reduction",
    key: "WoodlandAriaAeroShred",
    weaponType: "Pistol",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/WoodlandAria.webp",
    modifiers: [
      {
        modifier: "ResistShred:Aero",
        modifierByRefinement: {
          "1": 0.1,
          "2": 0.115,
          "3": 0.13,
          "4": 0.145,
          "5": 0.16,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Hitting targets with Aero Erosion reduces their Aero RES by <span class="param">10%/11.5%/13%/14.5%/16%</span> for <span class="param">20</span>s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Wildfire Mark",
    key: "WildfireMarkDMGBonus",
    weaponType: "Broadblade",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/WildfireMark.png",
    modifiers: [
      {
        modifier: "Fusion",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Each successful extension gives <span class="param">24%/30%/36%/42%/48%</span> Fusion DMG Bonus to all Resonators in the team for <span class="param">30</span>s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Emerald Sentence",
    key: "EmeraldSentenceEchoDMGBonus",
    weaponType: "Sword",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/EmeraldSentence.png",
    modifiers: [
      {
        modifier: "EchoDMGBonus",
        modifierByRefinement: {
          "1": 0.2,
          "2": 0.25,
          "3": 0.3,
          "4": 0.35,
          "5": 0.4,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Casting Intro Skill grants <span class="param">20%/25%/30%/35%/40%</span> Echo Skill DMG Bonus to all Resonators in the team for 30s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Kumokiri",
    key: "ThreadofFateAllAttribute",
    weaponType: "Broadblade",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/Kumokiri.png",
    modifiers: [
      {
        modifier: "AllElementAttributeBonus",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `At max stacks, when Resonators in the team inflict Negative Status, grants <span class="Highlight">24%/30%/36%/42%/48%</span> All-Attribute DMG Bonus for 15s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Spectrum Blaster",
    key: "SpectrumBlasterAllDMG",
    weaponType: "Pistol",
    hasStacks: true,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/SpectrumBlaster.png",
    modifiers: [
      {
        modifier: "AllElementAttributeBonus",
        modifierByRefinement: {
          "1": 0.08,
          "2": 0.1,
          "3": 0.12,
          "4": 0.14,
          "5": 0.16,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 3,
    details: `Each time the wielder inflicts <span class="highlight">Tune Rupture - Shifting</span> or <span class="highlight">Tune Strain - Shifting</span> during Basic Attacks, all DMG dealt by Resonators in the team is increased by <span class="highlight">8%/10%/12%/14%/16%</span> for 30s, up to 3 stacks. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Starfield Calibrator",
    key: "StarfieldCalibratorCritDMG",
    weaponType: "Broadblade",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/StarfieldCalibrator.png",
    modifiers: [
      {
        modifier: "CritDMG",
        modifierByRefinement: {
          "1": 0.2,
          "2": 0.25,
          "3": 0.3,
          "4": 0.35,
          "5": 0.4,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `When the wielder heals Resonators, increases Crit. DMG of all nearby Resonators in the team by <span class="Param">20%/25%/30%/35%/40%</span> for 4s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Forged Dwarf Star",
    key: "ForgedDwarfStarATKBonus",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/ForgedDwarfStar.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `After the wielder inflicts Fusion Burst or Tune Strain - Shifting on the target, their Resonance Liberation DMG Bonus is increased by <span class="param">36%/45%/54%/63%/72%</span> for 5s. While this effect lasts, after Resonators in the team inflict Fusion Burst or Tune Strain - Shifting, their ATK is increased by <span class="param">24%/30%/36%/42%/48%</span> for 15s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Skull Thrasher",
    key: "SkullThrasherHackShiftingATKBonus",
    weaponType: "Pistol",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/SkullThrasher.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Inflicting Hack - Shifting increases the ATK of Resonators in the team by <span class="param">24%/30%/36%/42%/48%</span> for 30s. Effects of the same name do not stack.`,
    alwaysEnabled: false,
  },
  {
    name: "Freeze Frame",
    key: "FreezeFrameResonatorsATKBonus",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/FreezeFrame.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Inflicting Glacio Chafe on the target increases the ATK of all Resonators in the team by <span class="param">24%/30%/36%/42%/48%</span> for 30s. Effects of the same name cannot be stacked.`,
    alwaysEnabled: false,
  },
  {
    name: "Firstlight's Herald",
    key: "DewImbiberATKBonus",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/FirstlightsHerald.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.2,
          "2": 0.25,
          "3": 0.3,
          "4": 0.35,
          "5": 0.4,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Inflicting Glacio Chafe grants Snow Taint for 6s. Applying healing grants Ripples for 6s. If the wielder has done both while on the field, the next Outro Skill grants both effects for 6s. When the wielder has both Snow Taint and Ripples, the ATK of all nearby Resonators in the team is increased by 20%/25%/30%/35%/40%. Effects of the same name do not stack.`,
    alwaysEnabled: false,
  },
  {
    name: "Unspoken Rue",
    key: "UnspokenRue",
    weaponType: "Sword",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/UnspokenRue.png",
    modifiers: [
      {
        modifier: "Electro",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `Upon obtaining Unison, grants the Binding Mind effect and removes Yearning Mind: Resonators in the team gain 24%/30%/36%/42%/48% Electro DMG Bonus for 30/30/30/30/30s. Effects of the same name cannot stack.`,
    alwaysEnabled: false,
  },
  {
    name: "Lullaby",
    key: "LullabyATK",
    weaponType: "Pistol",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/Lullaby.png",
    modifiers: [
      {
        modifier: "ATK",
        modifierByRefinement: {
          "1": 0.16,
          "2": 0.2,
          "3": 0.24,
          "4": 0.28,
          "5": 0.32,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `All Resonators in the team gain Soothed Soul for 30s when the wielder provides healing with Heavy Attack. When Soothed Soul is active, if a Resonator in the team gains Unison or triggers Unison Response, that Resonator gains 16%/20%/24%/28%/32% ATK increase for 30s. This effect is removed when Soothed Soul ends.`,
    alwaysEnabled: false,
  },
  {
    name: "Lullaby",
    key: "LullabyEchoDMG",
    weaponType: "Pistol",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/Lullaby.png",
    modifiers: [
      {
        modifier: "EchoDMGBonus",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `When the wielder provides healing with Heavy Attack, the active Resonator gains 24%/30%/36%/42%/48% Echo Skill DMG Bonus for 30s. Effects of the same name do not stack.`,
    alwaysEnabled: false,
  },
  // Meow (Lucielle's signature) is held back from 4.0. Uncomment when she's released.
  // {
  //   name: "Meow",
  //   key: "MeowATK",
  //   weaponType: "Pistol",
  //   hasStacks: false,
  //   imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/Meow.png",
  //   modifiers: [
  //     {
  //       modifier: "ATK",
  //       modifierByRefinement: {
  //         "1": 0.2,
  //         "2": 0.25,
  //         "3": 0.3,
  //         "4": 0.35,
  //         "5": 0.4,
  //       },
  //     },
  //   ],
  //   minStacks: 0,
  //   maxStacks: 0,
  //   details: `When the wielder gains 3 stacks of Final Blaze by consuming HP through their own skills or effects, the ATK of all nearby Resonators in the team is increased by 20%/25%/30%/35%/40% for 30s. Effects of the same name do not stack.`,
  //   alwaysEnabled: false,
  // },
  {
    name: "Nightmare's Desire",
    key: "NightmaresDesireTeamDMG",
    weaponType: "Rectifier",
    hasStacks: false,
    imageUrl: "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons/NightmaresDesire.png",
    modifiers: [
      {
        modifier: "DMGBonus",
        modifierByRefinement: {
          "1": 0.24,
          "2": 0.3,
          "3": 0.36,
          "4": 0.42,
          "5": 0.48,
        },
      },
    ],
    minStacks: 0,
    maxStacks: 0,
    details: `When the wielder inflicts Tune Concord - Shifting or Tune Rupture - Shifting on a target, Resonators in the team deal 24%/30%/36%/42%/48% more DMG for 30s. Effects of the same name do not stack.`,
    alwaysEnabled: false,
  },
];

export const allCharacters: string[] = [
  "Sanhua",
  "Baizhi",
  "Lingyang",
  "Lupa",
  "Chixia",
  "Encore",
  "Mortefi",
  "Changli",
  "Calcharo",
  "Carlotta",
  "Yinlin",
  "Yuanwu",
  "Jinhsi",
  "Yangyang",
  "Aalto",
  "Jiyan",
  "Jianxin",
  "Roccia",
  "Rover-Spectro",
  "Rover-Havoc",
  "Verina",
  "Taoqi",
  "Danjin",
  "Zani",
  "Zhezhi",
];

type UtilityAttack = {
  key: string;
  label: string;
  talent: string;
  type: string;
  element: string;
};
export const utilityAttacks: UtilityAttack[] = [
  {
    key: "InherentSkillSuperAttractiveMagicBox",
    label: "Endless Gravity: Precious Box",
    talent: "20%*5",
    type: "Utility",
    element: "Havoc",
  },
];
