export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "RoverAeroFemale",
    rarity: 5,
    weapon: "Swords",
    signatureWeapon: "BloodpactsPledge",
    avatarUrl: "RoverAeroFemale.png",
    gender: "female",
    element: "Aero",
    spectroFrazzle: false,
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_zhujue_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconFengzhu/SP_IconFengzhuD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconFengzhu/SP_IconFengzhuD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "BlazingBrilliance", label: "Alternate" },
      { key: "EmeraldSentence", label: "Alternate" },
      { key: "Frostburn", label: "Alternate" },
      { key: "EmeraldOfGenesis", label: "Standard" },
      { key: "SomnoireAnchor", label: "4*" },
      { key: "FablesofWisdom", label: "4*" },
      { key: "LaserShearer", label: "Standard" },
      { key: "FeatherEdge", label: "BP" },
      { key: "Lumingloss", label: "BP" },
    ],
  };
}
