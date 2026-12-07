export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Xiangli Yao",
    rarity: 5,
    weapon: "Gauntlets",
    avatarUrl: "XiangliYao.jpg",
    gender: "male",
    element: "Electro",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_xiangliyao_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconXiangliyao/SP_IconXiangliyaoD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconXiangliyao/SP_IconXiangliyaoD2.webp",
    ],
    signatureWeapon: "VeritysHandle",
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "MoongazersSigil", label: "Alternate" },
      { key: "BlazingJustice", label: "Alternate" },
      { key: "SolswornCiphers", label: "Alternate" },
      { key: "PulsationBracer", label: "Standard" },
      { key: "AbyssSurges", label: "Standard" },
      { key: "Stonard", label: "BP" },
      { key: "CelestialSpiral", label: "4*" },
      { key: "AetherStrike", label: "BP" },
      { key: "HollowMirage", label: "4*" },
    ],
  };
}
