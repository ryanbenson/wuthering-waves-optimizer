export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Changli",
    rarity: 5,
    weapon: "Swords",
    avatarUrl: "test.jpg",
    gender: "female",
    element: "Fusion",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_changli_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconChangli/SP_IconChangliD2.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconChangli/SP_IconChangliD1.webp",
    ],
    signatureWeapon: "BlazingBrilliance",
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "EmeraldSentence", label: "Alternate" },
      { key: "GlintOfClouds", label: "Alternate" },
      { key: "AzureOath", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "SomnoireAnchor", label: "4*" },
      { key: "LaserShearer", label: "Standard" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
    suggestedTeams: [
      { members: ["Brant", "Lupa"], tags: ["Mono Fusion", "No healer"] },
      { members: ["Lupa", "Shorekeeper"], tags: ["Dual DPS"] },
    ],
  };
}
