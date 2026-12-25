// The text shown when hovering over a damage number, such as "2 x 1,234 * 3 + 5,678".
// Built from the numbers in a formulas package result, which has no display text (ADR 0036, #846).
import { calcAvgDamage, calcCritDamage } from "@wutheringtools/formulas";
import { formatDamage, formatExact } from "../i18n/formatNumber";

export type DamageVariant = "normal" | "average" | "crit";

type HitEntry = { damage: number };

type FormulaResult = {
  instanceDamageEntries?: HitEntry[];
  totalDamageContext?: Record<string, any>;
};

const bold = (text: string) => `<strong>${text}</strong>`;

/** Splits "51.70%*2+15.91%" into its parts: "51.70%" hitting twice, then "15.91%" once (`times` is null). */
function talentParts(talent: string): { value: string; times: number | null }[] {
  return talent.split("+").map((part) => {
    const [value, times] = part.split("*").map((text) => text.trim());
    return { value, times: times === undefined ? null : parseInt(times) };
  });
}

function hitsText(talent: string, entries: HitEntry[], shown: (damage: number) => string): string {
  let next = 0;
  return talentParts(talent)
    .map(({ times }) => {
      const hits = entries.slice(next, (next += times ?? 1));
      if (!hits.length) return "";
      // Hits written as one part can differ when a buff only adds to some of them, so show their average.
      const damage = hits.reduce((sum, hit) => sum + hit.damage, 0) / hits.length;
      return times === null ? bold(shown(damage)) : `${bold(shown(damage))} * ${formatExact(times)}`;
    })
    .filter(Boolean)
    .join(" + ");
}

/** The hover text (HTML) for one of a result's numbers, in the language showing. Empty when there's nothing to explain. */
export function damageFormulaText(result: unknown, variant: DamageVariant = "normal"): string {
  const { instanceDamageEntries, totalDamageContext: context } = (result ?? {}) as FormulaResult;
  if (!context) return "";

  const shown = (damage: number) => {
    if (variant === "crit") return formatDamage(calcCritDamage(damage, context.critDamage));
    if (variant === "average") return formatDamage(calcAvgDamage(damage, context.critRate, context.critDamage));
    return formatDamage(damage);
  };

  let text: string;
  if (context.amountPerCast !== undefined) {
    text = bold(formatDamage(context.amountPerCast)); // healing and shields
  } else if (context.isFixed) {
    text = talentParts(String(context.talent))
      .map(({ value, times }) => bold(formatExact(value)) + (times === null ? "" : ` * ${formatExact(times)}`))
      .join(" + ");
  } else if (instanceDamageEntries) {
    text = hitsText(String(context.talent), instanceDamageEntries, shown);
  } else {
    text = shown(context.baseDamage); // negative statuses
  }
  return context.count > 1 ? `${formatExact(context.count)} x ${text}` : text;
}

/**
 * `v-tooltip` options for one of a result's numbers. No tooltip without a result to explain.
 * The content is text, not a function: floating-vue calls a function once and keeps its answer after the
 * first hover, so the hover would go stale when the damage or language changes.
 */
export function damageFormulaTooltip(result: unknown, variant: DamageVariant = "normal") {
  return { content: damageFormulaText(result, variant) || null, html: true };
}
