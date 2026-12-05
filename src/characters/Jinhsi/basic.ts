export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Jinhsi",
    rarity: 5,
    weapon: "Broadblades",
    signatureWeapon: "AgesOfHarvest",
    avatarUrl: "test.jpg",
    gender: "female",
    element: "Spectro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_jinxi_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJinxi/SP_IconJinxiD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJinxi/SP_IconJinxiD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "WildfireMark", label: "Alternate" },
      { key: "Kumokiri", label: "Alternate" },
      { key: "VerdantSummit", label: "Alternate" },
      { key: "RadianceCleaver", label: "Standard" },
      { key: "LustrousRazor", label: "Standard" },
      { key: "WaningRedshift", label: "4*" },
      { key: "AureateZenith", label: "BP" },
      { key: "Autumntrace", label: "BP" },
      { key: "HeliosCleaver", label: "4*" },
    ],
    suggestedTeams: [
      { members: ["Zhezhi", "Shorekeeper"], tags: ["Hypercarry"] },
      { members: ["Zhezhi", "Verina"], tags: ["Hypercarry"] },
      { members: ["Yuanwu", "Verina"], tags: ["Budget"] },
    ],
  };
}
