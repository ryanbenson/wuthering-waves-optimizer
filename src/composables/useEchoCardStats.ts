import { computed } from "vue";
import {
  statsTable,
  flatBonusesByRankByType,
  getReadableSubStatLabel,
  getSubStatIconByType,
  getRollValue,
  getSubstatRollValue,
} from "../echoes/stats";
import { getEchoData } from "../echoes/index.ts";
import { echoDisplayName } from "../i18n/displayNames";

export interface EchoCardStatsProps {
  rank: number | string;
  type: string;
  echo: string;
  echoSet?: string;
  stat: string;
  echoSubStatsType1: string;
  echoSubStatsValue1: number | string;
  echoSubStatsType2: string;
  echoSubStatsValue2: number | string;
  echoSubStatsType3: string;
  echoSubStatsValue3: number | string;
  echoSubStatsType4: string;
  echoSubStatsValue4: number | string;
  echoSubStatsType5: string;
  echoSubStatsValue5: number | string;
}

function formatSubStatValue(type: string, value: string | number) {
  if (!value) return null;
  if (type?.includes("FLAT")) return value;
  return `${value}%`;
}

// Colorizes a single rolled substat by how good that roll was, mirroring
// wuwaflex's convention (green = low roll, blue = mid-low, purple =
// mid-high, yellow = high) — reuses the same 30-100 roll-quality score
// `getBadgeClass` already sums across all 5 substats for the CV/RV badges,
// just bucketed per-substat instead of on the total.
export type SubstatRollTier = "low" | "mid" | "high" | "top";

// The 30-100 roll-quality score for one rolled substat, bucketed into the
// four tiers every roll-quality color in the app uses. Null for an empty
// substat.
export function getSubstatRollTier(
  type: string | null | undefined,
  value: number | string | null | undefined,
): { tier: SubstatRollTier; score: number } | null {
  if (!type || type === "none" || !value) return null;
  const score = getSubstatRollValue(type, String(Number(value)));
  if (score <= 40) return { tier: "low", score };
  if (score <= 60) return { tier: "mid", score };
  if (score <= 80) return { tier: "high", score };
  return { tier: "top", score };
}

const ROLL_TIER_TEXT_CLASSES: Record<SubstatRollTier, string> = {
  low: "text-emerald-500",
  mid: "text-blue-500",
  high: "text-purple-500",
  top: "text-yellow-500",
};

function getSubStatValueColorClass(type: string, value: string | number) {
  const rolled = getSubstatRollTier(type, value);
  return rolled ? ROLL_TIER_TEXT_CLASSES[rolled.tier] : "";
}

export function getBadgeClass(value: number, max: number, mode: "cv" | "rv") {
  const percentage = Math.min(Math.max(value, 0), max);
  let bgColor = "bg-emerald-800";
  let color = "text-white";
  let borderColor = "border-emerald-800";
  let boxShadow = "";
  if (mode === "cv") {
    if (percentage > 7 && percentage <= 14) {
      bgColor = "bg-green-500";
      borderColor = "border-green-500";
    } else if (percentage <= 21) {
      bgColor = "bg-blue-600";
      borderColor = "border-blue-600";
      color = "text-black";
    } else if (percentage <= 28) {
      bgColor = "bg-purple-600";
      borderColor = "border-purple-600";
      color = "text-black";
    } else if (percentage <= 35) {
      bgColor = "bg-purple-400";
      borderColor = "border-purple-400";
      color = "text-black";
    } else if (percentage > 35) {
      bgColor = "bg-yellow-500";
      borderColor = "border-yellow-500";
      color = "text-black";
    }
    if (percentage >= 40) boxShadow = "shadow-md shadow-yellow-500/50";
  } else {
    if (percentage > 180 && percentage <= 220) {
      bgColor = "bg-green-500";
      borderColor = "border-green-500";
    } else if (percentage <= 300) {
      bgColor = "bg-blue-600";
      borderColor = "border-blue-600";
      color = "text-black";
    } else if (percentage < 400) {
      bgColor = "bg-purple-600";
      borderColor = "border-purple-600";
      color = "text-black";
    } else {
      bgColor = "bg-yellow-500";
      borderColor = "border-yellow-500";
      color = "text-black";
    }
    if (percentage >= 450) boxShadow = "shadow-md shadow-yellow-500/50";
  }
  return [bgColor, color, borderColor, boxShadow];
}

// [bg, text, border] for a single rolled substat, bucketed by the exact
// same roll-quality score and emerald/blue/purple/yellow thresholds as
// `getSubStatValueColorClass` above (also used by the build card's
// buildCard/BuildCardEcho.vue) — an earlier version of this file colored
// substats by *family* (crit/dmg/util/flat) instead, using amber for
// "utility" stats. That collided with this app's own established
// convention where amber/gold already means "high roll" everywhere else
// (the CV/RV/rating badges), so a genuinely low-rolled Energy Regen still
// showed gold and read as a good roll. Reusing this one scale instead of a
// second, unrelated one keeps "what does this color mean" consistent
// across the whole app.
// `border-l-{color}` (not the plain `border-{color}`) so this only ever
// sets the left edge's color — the plain form sets border-color on all
// four sides, which bled into daisyUI's own zebra-table row separators.
// `border` is toned down to /50 opacity and paired with `wash`, a subtle
// left-to-right gradient fill — see docs/adr/0030-echoes-tab-v3-redesign.md
// decision #2. A full-saturation solid border-l-4 read as an oversaturated
// "blue line" once the strip's tiles had breathing room (decision #1); the
// gradient wash keeps the roll-quality signal readable without dominating
// the row the way a hard-edged line did.
export function getSubstatRollQualityClasses(
  type: string | null | undefined,
  value: number | string | null | undefined,
): { bg: string; text: string; border: string; wash: string } | null {
  if (!type || type === "none" || !value) return null;
  const score = getSubstatRollValue(type, String(Number(value)));
  if (score <= 40) {
    return {
      bg: "bg-emerald-500/15",
      text: "text-emerald-600 dark:text-emerald-400",
      border: "border-l-emerald-500/50",
      wash: "bg-gradient-to-r from-emerald-500/10 to-transparent",
    };
  }
  if (score <= 60) {
    return {
      bg: "bg-blue-500/15",
      text: "text-blue-600 dark:text-blue-400",
      border: "border-l-blue-500/50",
      wash: "bg-gradient-to-r from-blue-500/10 to-transparent",
    };
  }
  if (score <= 80) {
    return {
      bg: "bg-purple-500/15",
      text: "text-purple-600 dark:text-purple-400",
      border: "border-l-purple-500/50",
      wash: "bg-gradient-to-r from-purple-500/10 to-transparent",
    };
  }
  return {
    bg: "bg-yellow-500/15",
    text: "text-yellow-600 dark:text-yellow-500",
    border: "border-l-yellow-500/50",
    wash: "bg-gradient-to-r from-yellow-500/10 to-transparent",
  };
}

const echoElementsList = [
  "Glacio",
  "Fusion",
  "Electro",
  "Aero",
  "Spectro",
  "Havoc",
];

// Crit Value of one echo's substats (2 x Crit Rate + Crit DMG). The main
// stat isn't counted, matching the CV badges everywhere else.
export function getEchoCritValue(
  echo: object | null | undefined,
): number {
  if (!echo) return 0;
  let cv = 0;
  for (let i = 1; i <= 5; i++) {
    const source = echo as Record<string, unknown>;
    const type = source[`echoSubStatsType${i}`];
    const value = Number(source[`echoSubStatsValue${i}`] ?? 0);
    if (type === "CritRate") cv += value * 2;
    if (type === "CritDMG") cv += value;
  }
  return cv;
}

export function useEchoCardStats(props: EchoCardStatsProps) {
  const echoFreeSubStatType = computed(() =>
    props.type && props.rank
      ? String(props.type) === "1"
        ? "HP_FLAT"
        : "ATK_FLAT"
      : "",
  );
  const echoFreeSubStatIcon = computed(() =>
    echoFreeSubStatType.value
      ? getSubStatIconByType(echoFreeSubStatType.value)
      : undefined,
  );
  const mainStatValue = computed(() => {
    if (props.type && props.stat && props.stat !== "none" && props.rank) {
      return (statsTable as any)?.[props.type]?.[props.stat]?.[
        props.rank as any
      ];
    }
    return null;
  });
  const echoFreeSubStatValue = computed(() =>
    props.type && props.rank
      ? ((flatBonusesByRankByType as any)[props.type]?.[props.rank as any] ??
        null)
      : null,
  );
  // English: build cards use it (#783 keeps them English).
  const echoName = computed(() => getEchoData(props.echo)?.name ?? null);
  /** The name in the chosen language, for the app's own cards and tiles (#783). */
  const echoShownName = computed(() =>
    echoName.value ? echoDisplayName(props.echo, echoName.value) : null,
  );
  const echoImage = computed(() => {
    const defaultImageUrl =
      "https://ryanbenson.github.io/wuthering-waves-assets/images/echoes/monsters.png";
    if (!props.echo) return defaultImageUrl;
    return getEchoData(props.echo)?.image ?? defaultImageUrl;
  });
  const filledSubStatCount = computed(() => {
    const types = [
      props.echoSubStatsType1,
      props.echoSubStatsType2,
      props.echoSubStatsType3,
      props.echoSubStatsType4,
      props.echoSubStatsType5,
    ];
    return types.filter((t) => t && t !== "none").length;
  });

  const hasSubStats = computed(() => filledSubStatCount.value > 0);

  const isEchoIncomplete = computed(() => {
    if (!props.echo) return true;
    if (!props.echoSet) return true;
    if (!props.stat || props.stat === "none") return true;
    return filledSubStatCount.value < 5;
  });

  const echoSubStatsValue1Display = computed(() =>
    formatSubStatValue(props.echoSubStatsType1, props.echoSubStatsValue1),
  );
  const echoSubStatsValue2Display = computed(() =>
    formatSubStatValue(props.echoSubStatsType2, props.echoSubStatsValue2),
  );
  const echoSubStatsValue3Display = computed(() =>
    formatSubStatValue(props.echoSubStatsType3, props.echoSubStatsValue3),
  );
  const echoSubStatsValue4Display = computed(() =>
    formatSubStatValue(props.echoSubStatsType4, props.echoSubStatsValue4),
  );
  const echoSubStatsValue5Display = computed(() =>
    formatSubStatValue(props.echoSubStatsType5, props.echoSubStatsValue5),
  );

  const echoSubStatsValue1Color = computed(() =>
    getSubStatValueColorClass(props.echoSubStatsType1, props.echoSubStatsValue1),
  );
  const echoSubStatsValue2Color = computed(() =>
    getSubStatValueColorClass(props.echoSubStatsType2, props.echoSubStatsValue2),
  );
  const echoSubStatsValue3Color = computed(() =>
    getSubStatValueColorClass(props.echoSubStatsType3, props.echoSubStatsValue3),
  );
  const echoSubStatsValue4Color = computed(() =>
    getSubStatValueColorClass(props.echoSubStatsType4, props.echoSubStatsValue4),
  );
  const echoSubStatsValue5Color = computed(() =>
    getSubStatValueColorClass(props.echoSubStatsType5, props.echoSubStatsValue5),
  );

  const echoSubStat1Icon = computed(() =>
    getSubStatIconByType(props.echoSubStatsType1),
  );
  const echoSubStat2Icon = computed(() =>
    getSubStatIconByType(props.echoSubStatsType2),
  );
  const echoSubStat3Icon = computed(() =>
    getSubStatIconByType(props.echoSubStatsType3),
  );
  const echoSubStat4Icon = computed(() =>
    getSubStatIconByType(props.echoSubStatsType4),
  );
  const echoSubStat5Icon = computed(() =>
    getSubStatIconByType(props.echoSubStatsType5),
  );

  const echoStatsFormatted = computed(() => {
    const echoData: Record<string, number> = {};
    const entries: Array<[string, number | string]> = [
      [props.echoSubStatsType1, props.echoSubStatsValue1],
      [props.echoSubStatsType2, props.echoSubStatsValue2],
      [props.echoSubStatsType3, props.echoSubStatsValue3],
      [props.echoSubStatsType4, props.echoSubStatsValue4],
      [props.echoSubStatsType5, props.echoSubStatsValue5],
    ];
    for (const [key, value] of entries) {
      if (key && key !== "none") echoData[key] = Number(value ?? 0);
    }
    return echoData;
  });

  const critValue = computed(() => getEchoCritValue(props));

  const formattedCritValue = computed(() => {
    const num = critValue.value;
    if (Number.isInteger(num)) return num;
    const rounded = num.toFixed(1);
    return rounded.endsWith(".0") ? parseInt(rounded, 10) : parseFloat(rounded);
  });

  const critValueBadgeClass = computed(() =>
    getBadgeClass(critValue.value, 42, "cv"),
  );
  const echoRollValue = computed(() =>
    getRollValue(echoStatsFormatted.value as any),
  );
  const rollValueBadgeClass = computed(() =>
    getBadgeClass(Number(echoRollValue.value ?? 0), 600, "rv"),
  );

  const getMainStatColorClass = computed(() => {
    if (!echoElementsList.includes(props.stat)) {
      return null;
    }
    return `${props.stat.toLowerCase()}--active`;
  });

  return {
    echoFreeSubStatType,
    echoFreeSubStatIcon,
    mainStatValue,
    echoFreeSubStatValue,
    echoName,
    echoShownName,
    echoImage,
    hasSubStats,
    isEchoIncomplete,
    echoSubStatsValue1Display,
    echoSubStatsValue2Display,
    echoSubStatsValue3Display,
    echoSubStatsValue4Display,
    echoSubStatsValue5Display,
    echoSubStatsValue1Color,
    echoSubStatsValue2Color,
    echoSubStatsValue3Color,
    echoSubStatsValue4Color,
    echoSubStatsValue5Color,
    echoSubStat1Icon,
    echoSubStat2Icon,
    echoSubStat3Icon,
    echoSubStat4Icon,
    echoSubStat5Icon,
    critValue,
    formattedCritValue,
    critValueBadgeClass,
    echoRollValue,
    rollValueBadgeClass,
    getMainStatColorClass,
    getReadableSubStatLabel,
    getSubStatIconByType,
    getSubstatRollQualityClasses,
  };
}
