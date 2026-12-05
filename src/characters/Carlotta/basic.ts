export function getCharacterBasicInfo(): CharacterBasicInfo {
  return {
    name: "Carlotta",
    rarity: 5,
    weapon: "Pistols",
    signatureWeapon: "TheLastDance",
    avatarUrl: "Carlotta.jpg",
    gender: "female",
    element: "Glacio",
    image:
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Image/IconRolePile/T_IconRole_Pile_kelaita_UI.webp",
    inherentSkillIcons: [
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconKelaita/SP_IconKelaitaD1.webp",
      "https://api.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconKelaita/SP_IconKelaitaD2.webp",
    ],
    liveResultBarStats: ["totalAtk", "totalCritRate", "totalCritDMG", "energyRegen"],
    suggestedWeapons: [
      { key: "PhasicHomogenizer", label: "Standard" },
      { key: "WoodlandAria", label: "Alternate" },
      { key: "SpectrumBlaster", label: "Alternate" },
      { key: "SpectralTrigger", label: "Alternate" },
      { key: "StaticMist", label: "Standard" },
      { key: "UndyingFlame", label: "4*" },
      { key: "RelativisticJet", label: "4*" },
      { key: "SolarFlame", label: "BP" },
      { key: "Thunderbolt", label: "BP" },
    ],
    suggestedTeams: [
      { members: ["Zhezhi", "Shorekeeper"], tags: ["Hypercarry"] },
      { members: ["Zhezhi", "Verina"], tags: ["Hypercarry"] },
    ],
  };
}
