export const tuneBreakAttacks = {
  name: "Tune Break: Chambered Round",
  description: `<div>Lucielle can respond to <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span> and <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>.<br><br>Respond to <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span>: When a Resonator in the team deals <span style="color:#ffd12f;" class="font-bold">Tune Break</span> DMG to a target and inflicts <span style="color:#ffd12f;" class="font-bold">Tune Rupture - Interfered</span> on them, Lucielle casts <span style="color:#ffd12f;" class="font-bold">Tune Rupture Response - Chambered Round</span>. Each target can be damaged by this skill up to once every 8s.<br><br>Respond to <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>: When a Resonator who can respond to <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> deals DMG to a target in the <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> state, 1 stack of <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> is removed, triggered up to once per second on the same target.<br>When a nearby Resonator in the team removes <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> in this way, Lucielle casts <span style="color:#ffd12f;" class="font-bold">Tune Concord Response - Chambered Round</span>, dealing <span style="color:#ffd12f;" class="font-bold">Tune Concord DMG</span>. DMG dealt when responding to <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span> cannot remove <span style="color:#ffd12f;" class="font-bold">Tune Concord - Interfered</span>.<br><br>In addition, when the target's <span style="color:#ffd12f;" class="font-bold">Off-Tune Level</span> is full, Lucielle can cast <span style="color:#ffd12f;" class="font-bold">Tune Break</span> on it. Casting the skill sends Lucielle into the <span style="color:#ffd12f;" class="font-bold">Rod Technique</span> form.</div>`,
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
