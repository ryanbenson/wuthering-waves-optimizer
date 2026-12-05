export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Yaunwu",
    rarity: 4,
    weapon: "Gauntlets",
    avatarUrl: "Yaunwu.jpg",
    gender: "male",
    element: "Electro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_yuanwu_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconYuanwu/SP_IconYuanwuD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconYuanwu/SP_IconYuanwuD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "VeritysHandle", label: "Alternate" },
      { key: "MoongazersSigil", label: "Alternate" },
      { key: "AmityAccord", label: "4*" },
      { key: "SolswornCiphers", label: "Alternate" },
      { key: "PulsationBracer", label: "Standard" },
      { key: "Stonard", label: "BP" },
      { key: "AetherStrike", label: "BP" },
      { key: "HollowMirage", label: "4*" },
      { key: "AbyssSurges", label: "Standard" },
    ],
  };
}
