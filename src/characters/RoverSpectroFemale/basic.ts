export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Rover Spectro",
    rarity: 5,
    weapon: "Swords",
    avatarUrl: "RoverSpectroFemale.jpg",
    gender: "female",
    element: "Spectro",
    spectroFrazzle: true,
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_zhujue_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconZhujue/SP_IconZhujueD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconZhujue/SP_IconZhujueD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "RedSpring", label: "Alternate" },
      { key: "GlintOfClouds", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "LaserShearer", label: "Standard" },
      { key: "FablesofWisdom", label: "4*" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
