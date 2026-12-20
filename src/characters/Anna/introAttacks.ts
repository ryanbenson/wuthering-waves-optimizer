export const introAttacks = {
  name: "Intro Skill: Thornrose Bloodrite",
  description: `<div>Attack targets within range, dealing <span style="color:#fbcaad;">Fusion DMG</span>.<br>Casting this skill ends the <span style="color:#ffd12f;" class="font-bold">Eclipse Phantom</span> form, clearing both <span style="color:#ffd12f;" class="font-bold">Gluttony</span> and <span style="color:#ffd12f;" class="font-bold">Blood Frenzy</span>.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconAnna/SP_IconAnnaQTE.webp",
  attacks: [
    {
      key: "ThornroseBloodriteDMG",
      label: "Thornrose Bloodrite DMG",
      talents: {
        "1": "5.05%*4+47.09%",
        "2": "5.46%*4+50.95%",
        "3": "5.88%*4+54.81%",
        "4": "6.46%*4+60.21%",
        "5": "6.87%*4+64.07%",
        "6": "7.35%*4+68.51%",
        "7": "8.01%*4+74.69%",
        "8": "8.67%*4+80.87%",
        "9": "9.33%*4+87.05%",
        "10": "10.03%*4+93.61%",
      },
      type: "Intro",
    }
  ],
};
