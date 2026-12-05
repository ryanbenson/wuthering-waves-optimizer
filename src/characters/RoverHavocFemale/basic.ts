export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Rover Havoc",
    rarity: 5,
    weapon: "Swords",
    avatarUrl: "RoverHavocFemale.jpg",
    gender: "female",
    element: "Havoc",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_zhujue_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconZhujueDark/SP_IconZhujueDarkD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconZhujueDark/SP_IconZhujueDarkD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "EmeraldSentence", label: "Alternate" },
      { key: "RedSpring", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "LaserShearer", label: "Standard" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "SomnoireAnchor", label: "4*" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
