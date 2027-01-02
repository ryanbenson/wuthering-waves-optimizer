/**
 * Enemy damage-taken bonuses (#827, #828): some enemies "take X% more total"
 * damage of one kind, such as Tune Concord DMG. The bonuses come from the picked
 * enemy and always apply, like the game; they're never saved in a build.
 */
export type DamageTakenKind =
  | "TuneConcord"
  | "TuneRupture"
  | "Hack"
  | "EchoSkill"
  | "NegativeStatus";

/** The `subType` of a negative status hit. Glacio Bite counts as Glacio Chafe. */
export type NegativeStatusName =
  | "GlacioChafe"
  | "FusionBurst"
  | "ElectroFlare"
  | "AeroErosion"
  | "SpectroFrazzle";

/**
 * Which part of the damage formula a bonus raises. Most lines ("takes X% more total
 * ... DMG") raise the hit's DMG Multiplier and add up with other DMG Multiplier
 * buffs; checked in game with Hyvatia (#828). "Vulnerability" is for the lines
 * without "total" ("takes X% more DMG").
 */
export type DamageTakenZone = "dmgMultiplier" | "vulnerability";

export interface EnemyDamageTaken {
  kind: DamageTakenKind;
  /** Percent, e.g. 60 for "takes 60% more". */
  value: number;
  /** "dmgMultiplier" when missing. */
  zone?: DamageTakenZone;
  /** For NegativeStatus: the one status the enemy is immune to, which gets no bonus. */
  except?: NegativeStatusName;
}

interface AttackShape {
  /** The damage type the hit counts as, after any override from the kit. */
  type?: string;
  subType?: string;
}

/** Tune Rupture DMG: a Tune Break attack with no subType (Tune Concord and Hack have one). */
export function isTuneRupture(attack: AttackShape): boolean {
  return attack.type === "TuneBreak" && !attack.subType;
}

/** Tune Concord DMG. */
export function isTuneConcord(attack: AttackShape): boolean {
  return attack.type === "TuneBreak" && attack.subType === "TuneConcord";
}

/** Whether the enemy's bonus is for this kind of hit. */
function appliesTo(attack: AttackShape, bonus: EnemyDamageTaken): boolean {
  switch (bonus.kind) {
    case "TuneConcord":
      return isTuneConcord(attack);
    case "TuneRupture":
      return isTuneRupture(attack);
    case "Hack":
      return attack.type === "TuneBreak" && attack.subType === "Hack";
    case "EchoSkill":
      return attack.type === "Echo";
    case "NegativeStatus":
      // The status damage itself. Other hits can carry a status subType (Zani's
      // Heavy Attacks are "SpectroFrazzle") without being negative status damage.
      return attack.type === "ElementalEffect" && attack.subType !== bonus.except;
    default:
      return false;
  }
}

/** The enemy's bonuses that apply to this hit. */
export function enemyDamageTakenFor(
  attack: AttackShape,
  damageTaken: EnemyDamageTaken[] | null | undefined,
): EnemyDamageTaken[] {
  if (!damageTaken?.length) return [];
  return damageTaken.filter((entry) => Number(entry.value) > 0 && appliesTo(attack, entry));
}

/** What those bonuses add to one part of the formula, as a fraction (0.6 for 60%). */
export function sumDamageTaken(damageTaken: EnemyDamageTaken[], zone: DamageTakenZone): number {
  return damageTaken.reduce(
    (sum, entry) => ((entry.zone ?? "dmgMultiplier") === zone ? sum + Number(entry.value) / 100 : sum),
    0,
  );
}
