/**
 * Tuning odds, roll values and echo resources as the screens show them, in the
 * language showing (#784). The English formatters live in src/echoes, which
 * the build assistant also reads, so they stay English there.
 */
import { formatResourceAmount } from "../../echoes/levelingCost";
import { formatRollGain, formatRollSize, topRollChanceParts } from "../../echoes/substatRollValue";
import { formatSubstatRoll, formatTuningChance, type TuningVerdict } from "../../echoes/tuningOdds";
import { formatNumber } from "../formatNumber";
import { uiText } from "./index";

/** "12.8%", "<0.01%". */
export function chanceText(chance: number): string {
  return formatTuningChance(chance, formatNumber);
}

/** A roll value with its unit: "8.1%" or "430". */
export function substatRollText(stat: string, value: number): string {
  return formatSubstatRoll(stat, value, formatNumber);
}

/** "+1,234", "+1.23M". */
export function rollGainText(delta: number): string {
  return formatRollGain(delta, formatNumber);
}

/** "7.5%" for percent stats, "44" for flat ones. */
export function rollSizeText(key: string, value: number): string {
  return formatRollSize(key, value, formatNumber);
}

/** "3 in 100", or "" when it never drops. */
export function topRollChanceText(chance: number): string {
  const parts = topRollChanceParts(chance);
  return parts
    ? uiText("echoes.insights.chanceIn", { count: formatNumber(parts.count), outOf: formatNumber(parts.outOf) })
    : "";
}

/** EXP, tuners or Shell Credits: "1,600", "15.5K". */
export function resourceAmountText(amount: number): string {
  return formatResourceAmount(amount, formatNumber);
}

/** "Likely", "Very rare"… */
export function tuningVerdictText(verdict: TuningVerdict): string {
  return uiText(`echoes.tuneOdds.verdict.${VERDICT_KEYS[verdict]}`);
}

const VERDICT_KEYS: Record<TuningVerdict, string> = {
  likely: "likely",
  "worth-a-shot": "worthAShot",
  "long-grind": "longGrind",
  "very-rare": "veryRare",
};

const GOAL_PRESET_KEYS: Record<string, string> = {
  "double-crit": "doubleCrit",
  "good-double-crit": "goodDoubleCrit",
};

/** A built-in tuning goal's name ("Double crit"); any other preset keeps its own label. */
export function tuningGoalPresetText(key: string, label: string): string {
  return GOAL_PRESET_KEYS[key] ? uiText(`echoes.goal.preset.${GOAL_PRESET_KEYS[key]}`) : label;
}

/** "about 1 in 2,500" style counts. */
export function oneInText(chance: number): string {
  return formatNumber(Math.round(1 / chance));
}
