export const introAttacks = {
  name: "Intro Skill: High Noon",
  description: `<div>Lucielle makes a heroic entrance, dealing <span style="color:#f8e56cff;">Spectro DMG</span>. Upon casting this skill, she enters the <span style="color:#ffd12f;" class="font-bold">Rod Technique</span> form and recovers HP equal to 30% of her Max HP for herself (not affected by Healing Bonus).</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierQTE.webp",
  attacks: [
    {
      key: "HighNoonDMG",
      label: "High Noon DMG",
      talents: {
        "1": "26.08%+13.04%*2",
        "2": "28.22%+14.11%*2",
        "3": "30.36%+15.18%*2",
        "4": "33.35%+16.68%*2",
        "5": "35.49%+17.75%*2",
        "6": "37.95%+18.98%*2",
        "7": "41.37%+20.69%*2",
        "8": "44.79%+22.40%*2",
        "9": "48.21%+24.11%*2",
        "10": "51.84%+25.92%*2",
      },
      type: "Intro",
    },
  ],
};
