// What the formulas return. Damage numbers aren't rounded.

/** Each different hit's damage, keyed by its talent value ("51.70%"). */
export interface InstanceDamage {
  [instanceDamage: string]: number;
}

/** One hit, in the order they land. */
export interface InstanceDamageEntry {
  percentage: string;
  damage: number;
  count: number;
}

/** Totals for every hit and repeat, with the factors behind them in `totalDamageContext`. */
interface DamageTotals<Context> {
  totalDamage: number;
  critDamage: number;
  avgDamage: number;
  totalDamageContext: Context;
}

// Contexts are type aliases, not interfaces, so they can be read as a Record<string, unknown>.
type EnemyContext = {
  charLevel: string;
  enemyLevel: number;
  enemyBaseDef: number;
  enemyDef: number;
  enemyResist: number;
  resistanceReduction: number;
  resistanceIgnore: number;
  defReduction: number;
  defenseModifier: number;
  critRate: number;
  critDamage: number;
  count: number;
};

export type AttackContext = EnemyContext & {
  type: "attack";
  isFixed: false;
  talent: string;
  attack: number;
  defIgnore: number;
  resistValue: number;
  specialMultiplier: number;
  totalDamage: number;
  totalDamageEndgame: number;
  totalDamageMultiplier: number;
  totalDeepenEffect: number;
  bonusTotalSkillDmg: number;
  bonusSpecificSkillDmg: number;
  bonusElementDmg: number;
  totalDmgBonus: number;
  totalTalentValue: number;
  rawTotalTalent: number;
  talentModifierAdd: number;
  talentModifierMultiply: number;
  totalTalentModifierSpecialMultiply: number;
};

/** `calcDamage` */
export interface AttackResult extends DamageTotals<AttackContext> {
  instanceDamage: InstanceDamage;
  instanceDamageEntries: InstanceDamageEntry[];
}

export type FixedDamageContext = {
  type: "attack";
  isFixed: true;
  talent: string;
  count: number;
};

/** `calcFixedDamage` and `calcMidnightVeilDMG`: the same damage whatever the stats. */
export interface FixedDamageResult extends DamageTotals<FixedDamageContext> {
  instanceDamage: InstanceDamage | number;
}

export type TuneBreakContext = EnemyContext & {
  type: "tuneBreak";
  talent: string;
  totalTalent: number;
  enemyType: string;
  defIgnore: number;
  tuneBreakBoost: number;
  bonusDmg: number;
  levelModifier: number;
  resistModifier: number;
  enemyTypeMultiplier: number;
  talentModifierMultiply: number;
  specialMultiplier: number;
};

/** `calcTuneBreak` */
export interface TuneBreakResult extends DamageTotals<TuneBreakContext> {
  instanceDamage: InstanceDamage;
  instanceDamageEntries: InstanceDamageEntry[];
}

export type NegativeStatusContext = EnemyContext & {
  type: "fusionBurst" | "spectroFrazzle" | "aeroErosion" | "glacioChafe" | "glacioBiteForte" | "electroFlare";
  resistModifier: number;
  talentModifierMultiply: number;
  totalDeepenEffect: number;
  /** Before `count`. */
  baseDamage: number;
  finalDamage: number;
  levelConstant: number;
  motionValue: number;
  stacks: number;
  /** Electro Flare only: the value added by Electro Rage stacks. */
  motionValueRage?: number;
  /** Glacio Bite only. */
  specialMultiplier?: number;
  /** Glacio Bite only. */
  totalDamage?: number;
};

/** `getFusionBurstDamage` and the other negative statuses. */
export type NegativeStatusResult = DamageTotals<NegativeStatusContext>;

type HealingContext = {
  talentVal: number;
  /** Missing when the talent has no flat part. */
  flatBase: number | undefined;
  originalTalentVal: number;
  originalFlatBase: number | undefined;
  finalAtkDefHpVal: number;
  talentModifierAdd: number;
  talentModifierMultiply: number;
  amountPerCast: number;
  count: number;
};

export type HealContext = HealingContext & {
  type: "healing";
  totalHealBonus: number;
  talentModifierSpecialMultiply: number;
};

/** `calcHeal` */
export interface HealResult {
  healAmount: number;
  totalDamageContext: HealContext;
}

export type ShieldContext = HealingContext & {
  type: "shield";
  totalShieldBonus: number;
};

/** `calcShield` */
export interface ShieldResult {
  shieldAmount: number;
  totalDamageContext: ShieldContext;
}
