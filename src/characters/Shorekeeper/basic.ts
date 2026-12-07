export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Shorekeeper",
    rarity: 5,
    weapon: "Rectifiers",
    avatarUrl: "Shorekeeper.jpg",
    gender: "female",
    element: "Spectro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_Shouanren_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconShouanren/SP_IconShouanrenD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconShouanren/SP_IconShouanrenD2.webp",
    ],
    signatureWeapon: "StellarSymphony",
    liveResultBarStats: ["totalHp", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "FirstlightsHerald", label: "Alternate" },
      { key: "BosonAstrolabe", label: "Standard" },
      { key: "Variation", label: "4*" },
      { key: "CalloftheAbyss", label: "4*" },
      { key: "CosmicRipples", label: "Standard" },
      { key: "WhispersofSirens", label: "Alternate" },
      { key: "RimeDrapedSprouts", label: "Alternate" },
      { key: "RadiantDawn", label: "BP" },
      { key: "Augment", label: "BP" },
    ],
  };
}
