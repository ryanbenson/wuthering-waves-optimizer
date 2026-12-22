export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Anna",
    rarity: 5,
    weapon: "Rectifiers",
    avatarUrl: "Anna.png",
    gender: "female",
    element: "Fusion",
    tuneBreakBoost: 0.1,
    image: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_Anna_UI.webp",
    inherentSkillIcons: ["https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconAnna/SP_IconAnnaD1.webp","https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconAnna/SP_IconAnnaD2.webp"],
    signatureWeapon: "NightmaresDesire",
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "RimeDrapedSprouts", label: "Alternate" },
      { key: "Stringmaster", label: "Alternate" },
      { key: "LetheanElegy", label: "Alternate" },
      { key: "CosmicRipples", label: "Standard" },
      { key: "RadiantDawn", label: "BP" },
      { key: "JinzhouKeeper", label: "4*" },
    ],
    suggestedTeams: [
      { members: ["Aemeath", "Mornye"], tags: ["Hypercarry", "Tune Break"] },
    ],
  };
}
