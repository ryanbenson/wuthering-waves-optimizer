export const tuneBreakAttacks = {
  name: "Tune Break: Chambered Round",
  description: `<div>Lucielle can respond to <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span> and <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>.<br><br>Respond to <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span>: When a Resonator in the team deals <span style="color:#ffd12f;" class="font-bold">Tune Break</span> DMG to a target and puts it into the <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span> state, Lucielle casts <span style="color:#ffd12f;" class="font-bold">Tune Rupture Response - Chambered Round</span>. The same target can take this DMG only once every 8s.<br><br>Respond to <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>: When a Resonator in the team who can respond to <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> deals DMG to a target in the <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> state, Lucielle casts <span style="color:#ffd12f;" class="font-bold">Tune Concord Response - Chambered Round</span> and removes 1 stack of <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>. The same target can take this DMG only once every 1s.<br><br>In addition, when the target's <span style="color:#ffd12f;" class="font-bold">Off-Tune Level</span> is full, Lucielle can cast <span style="color:#ffd12f;" class="font-bold">Tune Break</span> on it.</div>`,
  icon: "https://api-v2.encore.moe/resource/Data/Game/Aki/UI/UIResources/Common/Atlas/SkillIcon/SkillIconNor/SP_IconWeakPointBreakGun.webp",
  attacks: [
    {
      key: "TuneBreakDMG",
      label: "Tune Break DMG",
      talent: "1600.00%",
      type: "TuneBreak",
    }
  ],
};
