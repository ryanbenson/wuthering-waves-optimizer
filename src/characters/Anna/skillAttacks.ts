export const skillAttacks = {
  name: "Resonance Skill: Rosette Voracity",
  description: `<div>While in the <span style="color:#ffd12f;" class="font-bold">Rosed Silverthorn</span> form, attack targets within range with Thornrose, dealing <span style="color:#fbcaad;">Fusion DMG</span> and stagnating them. Casting this skill sends Anna into <span style="color:#ffd12f;" class="font-bold">Bud of Desire</span>. Then press or hold <span style="color:#ffd12f;" class="font-bold">Normal Attack</span> to cast <span style="color:#ffd12f;" class="font-bold">Basic Attack - Thornrose Prelude: Efflorescent</span>.</span><br><br><span class="Title">Resonance Skill - Voracity: Thorncage</span></span><br>While in the <span style="color:#ffd12f;" class="font-bold">Eclipse Phantom</span> form, <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Rosette Voracity</span> is replaced with <span style="color:#ffd12f;" class="font-bold">Resonance Skill - Voracity: Thorncage</span>:<br>Attack targets within range with the Crescent Moon, dealing <span style="color:#fbcaad;">Fusion DMG</span>, and stagnating and pulling them in. Press or hold <span style="color:#ffd12f;" class="font-bold">Normal Attack</span> shortly after casting this skill to cast <span style="color:#ffd12f;" class="font-bold">Basic Attack - Crescent Moon Waltz Stage 2</span>.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconAnna/SP_IconAnnaB1.webp",
  attacks: [
    {
      key: "ResonanceSkillRosetteVoracityDMG",
      label: "Resonance Skill - Rosette Voracity DMG",
      talents: {
        "1": "23.42%+35.13%",
        "2": "25.34%+38.01%",
        "3": "27.26%+40.89%",
        "4": "29.95%+44.92%",
        "5": "31.87%+47.80%",
        "6": "34.08%+51.11%",
        "7": "37.15%+55.72%",
        "8": "40.22%+60.33%",
        "9": "43.29%+64.93%",
        "10": "46.56%+69.83%",
      },
      type: "Skill",
    },
    {
      key: "ResonanceSkillVoracityThorncageDMG",
      label: "Resonance Skill - Voracity: Thorncage DMG",
      talents: {
        "1": "7.32%*3+32.91%",
        "2": "7.92%*3+35.61%",
        "3": "8.52%*3+38.31%",
        "4": "9.36%*3+42.08%",
        "5": "9.96%*3+44.78%",
        "6": "10.64%*3+47.88%",
        "7": "11.60%*3+52.20%",
        "8": "12.56%*3+56.52%",
        "9": "13.52%*3+60.83%",
        "10": "14.54%*3+65.42%",
      },
      type: "Skill",
    }
  ],
};
