export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "RoverElectroFemale",
    rarity: 5,
    weapon: "Swords",
    avatarUrl: "Roverelectrofemale.png",
    gender: "unknown",
    element: "Electro",
    electroFlare: true,
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_zhujue_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconThunderzhu/SP_IconThunderzhuD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconThunderzhu/SP_IconThunderzhuD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "UnspokenRue", label: "Alternate" },
      { key: "RedSpring", label: "Alternate" },
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "FablesofWisdom", label: "4*" },
      { key: "CommandoOfConviction", label: "4*" },
      { key: "LaserShearer", label: "Standard" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
