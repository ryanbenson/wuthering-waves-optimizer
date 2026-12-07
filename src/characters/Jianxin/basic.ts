export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Jianxin",
    rarity: 5,
    weapon: "Gauntlets",
    avatarUrl: "Jianxin.jpg",
    gender: "female",
    element: "Aero",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_jiexin_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJianxin/SP_IconJianxinD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconJianxin/SP_IconJianxinD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "Tragicomedy", label: "Alternate" },
      { key: "VeritysHandle", label: "Alternate" },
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
