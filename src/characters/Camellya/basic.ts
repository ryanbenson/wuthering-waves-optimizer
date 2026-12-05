export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Camellya",
    rarity: 5,
    weapon: "Swords",
    signatureWeapon: "RedSpring",
    avatarUrl: "Camellya.jpg",
    gender: "female",
    element: "Havoc",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_chun_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconChun/SP_IconChunD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconChun/SP_IconChunD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "GlintOfClouds", label: "Alternate" },
      { key: "AzureOath", label: "Alternate" },
      { key: "EverbrightPolestar", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "SomnoireAnchor", label: "4*" },
      { key: "LaserShearer", label: "Standard" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
    suggestedTeams: [
      { members: ["Roccia", "Shorekeeper"], tags: ["Hypercarry"] },
      { members: ["Sanhua", "Shorekeeper"], tags: ["Hypercarry"] },
      { members: ["Sanhua", "Verina"], tags: ["Hypercarry", "Budget"] },
    ],
  };
}
