export const skillAttacks = {
  name: "Resonance Skill: Duel Technique",
  description: `<div><span class="Title">Resonance Skill - Rod Technique</span></span><br>Lucielle claws forward, dealing <span style="color:#f8e56cff;">Spectro DMG</span>. She also activates the energy of the Tacetite heart, restoring HP equal to 30% of her Max HP (not affected by Healing Bonus) and healing all nearby Resonators in the team.<br>For a certain period after casting <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Rod Technique</span>, if Lucielle's <span style="color:#ffd12f;" class="font-bold">Simulated Storm Season</span> is active, press or hold <span style="color:#ffd12f;" class="font-bold">Normal Attack</span> to cast <span style="color:#ffd12f;" class="font-bold">Basic Attack - Wave Chaser Stage 1</span>.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierB1.webp",
  attacks: [
    {
      key: "ResonanceSkillRodTechniqueDMG",
      label: "Resonance Skill - Rod Technique DMG",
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
      key: "ResonanceSkillRodTechniqueHealing",
      label: "Resonance Skill - Rod Technique Healing",
      talents: {
        "1": "605+2.98%",
        "2": "677+3.10%",
        "3": "756+3.22%",
        "4": "847+3.40%",
        "5": "956+3.64%",
        "6": "1059+3.88%",
        "7": "1077+4.33%",
        "8": "1101+4.83%",
        "9": "1119+5.37%",
        "10": "1149+6.27%",
      },
      type: "Healing",
      attribute: "hp",
    }
  ],
};
