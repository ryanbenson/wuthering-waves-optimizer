// Shared by the package's own files. Not exported from index.ts: keep it that way.

/**
 * Coerces to a finite number, defaulting to 0 otherwise (including numeric
 * *strings* that survived upstream from form inputs, persisted save data,
 * or buff definitions without being converted). This is the last common
 * gate before any arithmetic in this package: "+" silently does string
 * concatenation instead of addition when either operand is a string (e.g.
 * `1 + "0.3"` becomes `"10.3"`, not `1.3`), so every numeric input is
 * normalized here rather than trusting each of the many upstream callers
 * (across attacks.ts, stats.ts, buffs/, characters/) to have done it
 * correctly — a new caller can never reintroduce this bug class.
 */
export function toNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

// Helper function to parse the talent string
export function parseTalentString(talent: string): number[] {
  let talents: number[] = [];
  let talentParts = talent.split("+").map((part) => part.trim());

  talentParts.forEach((part: string) => {
    if (part.includes("*")) {
      //@ts-ignore: this is fine, it's just not understanding what's going on
      let [percentage, times] = part.split("*").map((str) => str.trim());
      let percentVal: number = parseFloat(percentage.replace("%", "")) / 100;
      let timesNum: number = parseInt(times);

      for (let i = 0; i < timesNum; i++) {
        talents.push(percentVal);
      }
    } else {
      let percentage = parseFloat(part.replace("%", "")) / 100;
      talents.push(percentage);
    }
  });
  return talents;
}
