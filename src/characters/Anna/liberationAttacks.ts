export const liberationAttacks = {
  name: "Resonance Liberation: Moonlit Kiss",
  description: `<div>Press and release <span style="color:#ffd12f;" class="font-bold">Resonance Liberation</span> to cast this skill, attacking targets within range and dealing <span style="color:#fbcaad;">Fusion DMG</span>.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconAnna/SP_IconAnnaC1.webp",
  attacks: [
    {
      key: "MoonlitKissDMG",
      label: "Moonlit Kiss DMG",
      talents: {
        "1": "480.00%",
        "2": "519.36%",
        "3": "558.72%",
        "4": "613.83%",
        "5": "653.19%",
        "6": "698.45%",
        "7": "761.43%",
        "8": "824.40%",
        "9": "887.38%",
        "10": "954.29%",
      },
      type: "Liberation",
    }
  ],
};
