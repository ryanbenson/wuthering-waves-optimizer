export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Danjin",
    rarity: 4,
    weapon: "Swords",
    avatarUrl: "test.jpg",
    gender: "female",
    element: "Havoc",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_micai_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconMicai/SP_IconMicaiD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconMicai/SP_IconMicaiD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "EmeraldSentence", label: "Alternate" },
      { key: "AzureOath", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "LaserShearer", label: "Standard" },
      { key: "SomnoireAnchor", label: "4*" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
