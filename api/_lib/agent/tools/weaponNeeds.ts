/**
 * What a weapon's passive needs that only some kits have (#773). The
 * calculator's "passive fully active" figure turns every effect on; this
 * says which of those effects hang on a mechanic, and whether the
 * character's own kit text mentions it, so the assistant can say "its bonus
 * needs Tune Strain - Shifting, which Cartethyia's kit doesn't apply".
 *
 * Text matching only: no hand-kept per-character tags. Actions every
 * character has (Liberation, Heavy Attack, Echo Skill, Outro) aren't listed,
 * and neither is Off-Tune, which nearly every kit builds up.
 */

export type PassiveNeed = { mechanic: string; kitMentions: boolean };

const NEGATIVE_STATUSES = ["Aero Erosion", "Spectro Frazzle", "Havoc Bane", "Fusion Burst", "Glacio Chafe", "Electro Flare"];

/** Fixed mechanics: a label, the pattern in a passive, and the pattern in a kit. */
const MECHANICS: Array<{ mechanic: string; passive: RegExp; kit: RegExp }> = [
  ...NEGATIVE_STATUSES.map((name) => ({ mechanic: name, passive: new RegExp(name, "i"), kit: new RegExp(name, "i") })),
  { mechanic: "Healing", passive: /\bheal/i, kit: /\bheal/i },
  { mechanic: "Shields", passive: /\bshield/i, kit: /\bshield/i },
  // "inflicting a Negative Status" in general: any of the six counts.
  { mechanic: "Negative Statuses", passive: /Negative Status/i, kit: new RegExp(NEGATIVE_STATUSES.join("|"), "i") },
];

// "Tune Strain - Shifting", "Tune Rupture - Interfered", …: each named as written.
const TUNE = /Tune (?:Strain|Rupture) - [A-Z][a-z]+/g;

export function passiveNeeds(passiveText: string, kitText: string): PassiveNeed[] {
  if (!passiveText) return [];
  const needs: PassiveNeed[] = [];
  const kit = kitText.toLowerCase();
  for (const tune of new Set(passiveText.match(TUNE) ?? [])) {
    needs.push({ mechanic: tune, kitMentions: kit.includes(tune.toLowerCase()) });
  }
  for (const { mechanic, passive, kit: kitPattern } of MECHANICS) {
    if (passive.test(passiveText)) needs.push({ mechanic, kitMentions: kitPattern.test(kitText) });
  }
  return needs;
}

/** All of a character's kit as one text, for kitMentions. */
export function kitText(kit: unknown): string {
  return kit ? JSON.stringify(kit) : "";
}
