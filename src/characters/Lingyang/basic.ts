export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Lingyang",
    rarity: 5,
    weapon: "Gauntlets",
    avatarUrl: "Lingyang.jpg",
    gender: "male",
    element: "Glacio",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_lingyang_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLingyang/SP_IconLingyangD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLingyang/SP_IconLingyangD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "MoongazersSigil", label: "Alternate" },
      { key: "BlazingJustice", label: "Alternate" },
      { key: "SolswornCiphers", label: "Alternate" },
      { key: "PulsationBracer", label: "Standard" },
      { key: "AbyssSurges", label: "Standard" },
      { key: "AetherStrike", label: "BP" },
      { key: "CelestialSpiral", label: "4*" },
      { key: "HollowMirage", label: "4*" },
      { key: "Stonard", label: "BP" },
    ],
  };
}
