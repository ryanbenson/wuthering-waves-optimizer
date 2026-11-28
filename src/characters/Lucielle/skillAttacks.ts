export const skillAttacks = {
  name: "Resonance Skill: Duel Technique",
  description: `<div><span class="Title">Resonance Skill - Casting Technique</span></span><br>Lucielle claws forward, dealing <span style="color:#f8e56cff;">Spectro DMG</span>. She also activates the energy of the Tacetite Heart, restoring HP equal to 30% of her Max HP to herself (not affected by Healing Bonus) and restoring HP for all nearby Resonators in the team.<br>For a certain time after casting <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Casting Technique</span>, if Lucielle is in <span style="color:#ffd12f;" class="font-bold">Simulated Storm Season</span>, press <span style="color:#ffd12f;" class="font-bold">Normal Attack</span> to cast <span style="color:#ffd12f;" class="font-bold">Basic Attack - Wave Chaser Stage 1</span>.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierB1.webp",
  attacks: [
    {
      key: "ResonanceSkillCastingTechniqueDMG",
      label: "Resonance Skill - Casting Technique DMG",
      talents: {
        "1": "6.28%*6+87.83%",
        "2": "6.79%*6+95.03%",
        "3": "7.31%*6+102.23%",
        "4": "8.03%*6+112.32%",
        "5": "8.54%*6+119.52%",
        "6": "9.13%*6+127.80%",
        "7": "9.96%*6+139.32%",
        "8": "10.78%*6+150.84%",
        "9": "11.60%*6+162.37%",
        "10": "12.48%*6+174.61%",
      },
      type: "Skill",
    },
    {
      key: "ResonanceSkillCastingTechniqueHealing",
      label: "Resonance Skill - Casting Technique Healing",
      talents: {
        "1": "739+3.65%",
        "2": "828+3.79%",
        "3": "924+3.94%",
        "4": "1035+4.16%",
        "5": "1169+4.45%",
        "6": "1294+4.74%",
        "7": "1317+5.29%",
        "8": "1346+5.91%",
        "9": "1368+6.57%",
        "10": "1405+7.67%",
      },
      type: "Healing",
      attribute: "hp",
    }
  ],
};
