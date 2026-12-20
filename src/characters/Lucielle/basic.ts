export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Lucielle",
    rarity: 5,
    weapon: "Pistols",
    avatarUrl: "Lucielle.png",
    gender: "female",
    element: "Spectro",
    tuneBreakBoost: 0.1,
    image: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_LuXiEr_UI.webp",
    inherentSkillIcons: ["https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierD1.webp","https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierD2.webp"],
    signatureWeapon: "Meow",
    liveResultBarStats: ["totalHp", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "Lullaby", label: "Alternate" },
      { key: "StaticMist", label: "Standard" },
      { key: "Cadenza", label: "4*" },
    ],
    suggestedTeams: [],
  };
}
