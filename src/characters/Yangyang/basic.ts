export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Yangyang",
    rarity: 4,
    weapon: "Swords",
    avatarUrl: "Yangyang.jpg",
    gender: "female",
    element: "Aero",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_yangyang_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconYangyang/SP_IconYangyangD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconYangyang/SP_IconYangyangD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "EmeraldSentence", label: "Alternate" },
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "RedSpring", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "LaserShearer", label: "Standard" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "LunarCutter", label: "4*" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
