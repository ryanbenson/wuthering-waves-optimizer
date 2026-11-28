export const liberationAttacks = {
  name: "Resonance Liberation: Reel in the Big One",
  description: `<div>Lucielle summons a rock dragon to tear through the air and bite the target, dealing <span style="color:#f8e56cff;">Spectro DMG</span>. When cast, if <span style="color:#ffd12f;" class="font-bold">Heartforge</span> has 4 points, all <span style="color:#ffd12f;" class="font-bold">Heartforge</span> points are consumed to grant <span style="color:#ffd12f;" class="font-bold">Reel-In Ready</span> to all nearby Resonators in the team for 30s. Resonators with <span style="color:#ffd12f;" class="font-bold">Reel-In Ready</span> gain 50% increased <span style="color:#ffd12f;" class="font-bold">Off-Tune Buildup Rate</span>.<br>When Lucielle's Energy Regen exceeds 100%, every 1% of Energy Regen above this value increases this skill's Crit. Rate by 0.5%, up to 80%, and its Spectro DMG dealt by 0.75%, up to 120%.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconLuxier/SP_IconLuxierC1.webp",
  attacks: [
    {
      key: "ReelInTheBigOneDMG",
      label: "Reel in the Big One DMG",
      talents: {
        "1": "2.74%*4+10.94%",
        "2": "2.96%*4+11.84%",
        "3": "3.19%*4+12.74%",
        "4": "3.50%*4+13.99%",
        "5": "3.73%*4+14.89%",
        "6": "3.98%*4+15.92%",
        "7": "4.34%*4+17.36%",
        "8": "4.70%*4+18.79%",
        "9": "5.06%*4+20.23%",
        "10": "5.44%*4+21.75%",
      },
      type: "Liberation",
      attribute: "hp",
    }
  ],
};
