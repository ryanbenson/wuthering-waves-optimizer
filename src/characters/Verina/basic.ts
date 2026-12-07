export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Verina",
    rarity: 5,
    weapon: "Rectifiers",
    avatarUrl: "Verina.jpg",
    gender: "female",
    element: "Spectro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_jueyuan_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJueyuan/SP_IconJueyuanD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJueyuan/SP_IconJueyuanD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "Stringmaster", label: "Alternate" },
      { key: "LetheanElegy", label: "Alternate" },
      { key: "BloomingJadehaven", label: "Alternate" },
      { key: "CosmicRipples", label: "Standard" },
      { key: "BosonAstrolabe", label: "Standard" },
      { key: "Augment", label: "BP" },
      { key: "FusionAccretion", label: "4*" },
      { key: "JinzhouKeeper", label: "4*" },
      { key: "RadiantDawn", label: "BP" },
    ],
  };
}
