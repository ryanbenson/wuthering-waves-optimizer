export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Calcharo",
    rarity: 5,
    weapon: "Broadblades",
    avatarUrl: "test.jpg",
    gender: "male",
    element: "Electro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_kakaluo_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconKakaluo/SP_IconKakaluoD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconKakaluo/SP_IconKakaluoD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "AgesOfHarvest", label: "Alternate" },
      { key: "WildfireMark", label: "Alternate" },
      { key: "Kumokiri", label: "Alternate" },
      { key: "RadianceCleaver", label: "Standard" },
      { key: "LustrousRazor", label: "Standard" },
      { key: "WaningRedshift", label: "4*" },
      { key: "AureateZenith", label: "BP" },
      { key: "Autumntrace", label: "BP" },
      { key: "HeliosCleaver", label: "4*" },
    ],
    suggestedTeams: [
      { members: ["Lynae", "Mornye"], tags: ["Tune Break"] },
      { members: ["Yinlin", "Shorekeeper"] },
    ],
  };
}
