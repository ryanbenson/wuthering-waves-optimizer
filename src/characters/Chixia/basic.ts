export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Chixia",
    rarity: 4,
    weapon: "Pistols",
    avatarUrl: "Chixia.jpg",
    gender: "female",
    element: "Fusion",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_maxiaofang_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconMaxiaofang/SP_IconMaxiaofangD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconMaxiaofang/SP_IconMaxiaofangD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "TheLastDance", label: "Alternate" },
      { key: "PhasicHomogenizer", label: "Standard" },
      { key: "SpectralTrigger", label: "Alternate" },
      { key: "LuxUmbra", label: "Alternate" },
      { key: "StaticMist", label: "Standard" },
      { key: "RelativisticJet", label: "4*" },
      { key: "UndyingFlame", label: "4*" },
      { key: "SolarFlame", label: "BP" },
      { key: "Thunderbolt", label: "BP" },
    ],
  };
}
