import { uiText } from "../i18n/ui";

export type ChartDamageMetric = "normal" | "average" | "crit";
export type ChartGroupBy = "damageType" | "forte";

export const CHART_DAMAGE_METRIC_OPTIONS: Array<{
  value: ChartDamageMetric;
  label: string;
}> = [
  { value: "normal", get label() { return uiText("common.damage.normal"); } },
  { value: "average", get label() { return uiText("common.damage.average"); } },
  { value: "crit", get label() { return uiText("common.damage.crit"); } },
];

export const CHART_GROUP_BY_OPTIONS: Array<{
  value: ChartGroupBy;
  label: string;
}> = [
  { value: "damageType", get label() { return uiText("settings.chartGroupBy.damageType"); } },
  { value: "forte", get label() { return uiText("settings.chartGroupBy.forte"); } },
];

export function resolveChartDamageMetric(
  value: unknown,
): ChartDamageMetric {
  if (value === "normal" || value === "average" || value === "crit") {
    return value;
  }
  return "average";
}

export function resolveChartGroupBy(value: unknown): ChartGroupBy {
  if (value === "damageType" || value === "forte") {
    return value;
  }
  return "damageType";
}
