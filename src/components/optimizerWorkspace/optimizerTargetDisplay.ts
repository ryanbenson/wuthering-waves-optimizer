import { displayDamage } from "../../utils/numbers";
import { formatInt, formatPercent, formatPlain } from "../../i18n/formatNumber";
import { uiText } from "../../i18n/ui";
import { statDisplayName } from "../../i18n/ui/labels";
import { kitAttack } from "../../i18n/kitText";

const STAT_LABELS: Record<string, string> = {
  totalHp: "HP",
  totalAtk: "ATK",
  totalDef: "DEF",
  totalCritRate: "Crit Rate",
  totalCritDMG: "Crit DMG",
  energyRegen: "Energy Regen",
};

const PERCENT_STATS = new Set(["totalCritRate", "totalCritDMG", "energyRegen"]);

/** Human label for the optimization target — a stat name, rotation name, or attack label. */
export function getTargetLabel(
  targetType: string,
  targetValue: string,
  context: Record<string, unknown> | undefined,
  /** For an attack's name in the chosen language (#783). */
  characterKey?: string | null,
): string {
  if (targetType === "Stat") {
    const english = STAT_LABELS[targetValue];
    return english ? statDisplayName(english) : targetValue;
  }
  const ctx = context ?? {};
  if (targetType === "Rotation") {
    return (ctx.rotation as { name?: string } | undefined)?.name ?? uiText("optimizer.target.rotationDamage");
  }
  const attacks = ctx.attacks as Array<{ key?: string; label?: string }> | undefined;
  const label = attacks?.[0]?.label;
  return label ? kitAttack(characterKey, attacks?.[0]?.key, label) : uiText("optimizer.target.attackDamage");
}

/** Formats a raw targetValue number the way its target type expects. */
export function formatTargetValue(
  targetType: string,
  targetValue: string,
  rawValue: number,
): string {
  if (targetType === "Stat") {
    if (PERCENT_STATS.has(targetValue)) return formatPercent(rawValue * 100);
    return formatInt(rawValue);
  }
  return formatPlain(displayDamage(rawValue));
}
