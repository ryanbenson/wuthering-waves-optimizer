// The game's values for negative statuses, by level and stacks.

export function getSpectroFrazzleModifierByLevelByStacks(
  charLevel: string,
  stacks: number,
): number | null {
  // remove any + since ascension doesn't affect the data
  const characterLevel = charLevel.replace("+", "");
  const levelScalingFactors: Record<string, Record<number, number>> = {
    // TODO: Add the reset of the levels
    "60": {
      10: 10.43,
      9: 10.46,
      8: 10.49,
      7: 10.54,
      6: 10.6,
      5: 10.68,
      4: 10.8,
      3: 11.0,
      2: 11.41,
      1: 12.63,
    },
    "70": {
      10: 26.81,
      9: 26.86,
      8: 26.95,
      7: 27.06,
      6: 27.22,
      5: 27.43,
      4: 27.7,
      3: 28.21,
      2: 29.25,
      1: 32.35,
    },
    "80": {
      10: 52.04,
      9: 52.17,
      8: 52.33,
      7: 52.54,
      6: 52.82,
      5: 53.21,
      4: 53.8,
      3: 54.78,
      2: 56.74,
      1: 62.63,
    },
    "90": {
      10: 91.67,
      9: 91.91,
      8: 92.17,
      7: 92.58,
      6: 93.05,
      5: 93.75,
      4: 94.81,
      3: 96.49,
      2: 99.96,
      1: 110.38,
    },
  };
  const modifier = levelScalingFactors?.[characterLevel]?.[stacks] ?? null;
  if (!modifier) {
    return null;
  }
  return modifier / 100;
}

export function getAeroErosionModifierByLevelByStacks(
  charLevel: string,
  stacks: number,
): number | null {
  // remove any + since ascension doesn't affect the data
  const characterLevel = charLevel.replace("+", "");
  const levelScalingFactors: Record<string, Record<number, number>> = {
    "1": {
      6: 0.0103,
      5: 0.00987,
      4: 0.0093,
      3: 0.00823,
      2: 0.00625,
      1: 0.00509,
    },
    "20": {
      6: 0.0225,
      5: 0.0218,
      4: 0.02022,
      3: 0.0182,
      2: 0.0135,
      1: 0.0109,
    },
    "40": {
      6: 0.07971,
      5: 0.07653,
      4: 0.07175,
      3: 0.0635,
      2: 0.0477,
      1: 0.0382,
    },
    "50": {
      6: 0.21475,
      5: 0.2061,
      4: 0.19318,
      3: 0.1718,
      2: 0.1288,
      1: 0.10355,
    },
    "60": {
      6: 0.3562,
      5: 0.3422,
      4: 0.3207,
      3: 0.2855,
      2: 0.214,
      1: 0.171,
    },
    "70": {
      6: 0.9422,
      5: 0.90454,
      4: 0.8479,
      3: 0.7537,
      2: 0.5651,
      1: 0.4531,
    },
    "80": {
      9: 2.005,
      8: 1.97375,
      7: 1.93345,
      6: 1.8799,
      5: 1.8045,
      4: 1.691875,
      3: 1.5038,
      2: 1.1279,
      1: 0.903,
    },
    "90": {
      6: 3.4444,
      5: 3.30675,
      4: 3.1,
      3: 2.7556,
      2: 2.06695,
      1: 1.6535,
    },
  };
  const modifier = levelScalingFactors?.[characterLevel]?.[stacks] ?? null;
  if (!modifier) {
    return null;
  }
  return modifier;
}

export function getNegativeStatusLevelConstant(charLevel: number): number {
  const levelConstantMap: Record<string, number> = {
    "1": 11,
    "20": 24,
    "40": 85,
    "50": 229,
    "60": 380,
    "70": 1005,
    "80": 2005,
    "90": 3674,
    "100": 4082,
  };
  return levelConstantMap?.[charLevel] ?? levelConstantMap["90"];
}

export function getFusionBurstMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 8400,
    "2": 15229,
    "3": 22058,
    "4": 28888,
    "5": 35717,
    "6": 42546,
    "7": 49375,
    "8": 56204,
    "9": 63034,
    "10": 69863,
    "11": 93150,
    "12": 116438,
    "13": 139726,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/**
 * 1#2450 | 2#4442 | 3#6434 | 4#8426 | 5#10417 | 6#12409 | 7#14401 | 8#16393 | 9#18385 | 10#20377 | 11#27169 | 12#33961 | 13#40753
 */
export function getGlacioChafeMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 2450,
    "2": 4442,
    "3": 6434,
    "4": 8426,
    "5": 10417,
    "6": 12409,
    "7": 14401,
    "8": 16393,
    "9": 18385,
    "10": 20377,
    "11": 27169,
    "12": 33961,
    "13": 40753,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/** "1#3000 | 2#5439 | 3#7878 | 4#10317 | 5#12756 | 6#15195 | 7#17634 | 8#20073 | 9#22512 | 10#24951 | 11#33268 | 12#41585 | 13#49902" */
export function getSpectroFrazzleMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 3000,
    "2": 5439,
    "3": 7878,
    "4": 10317,
    "5": 12756,
    "6": 15195,
    "7": 17634,
    "8": 20073,
    "9": 22512,
    "10": 24951,
    "11": 33268,
    "12": 41585,
    "13": 49902,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["13"];
}

/** "1#4500 | 2#11250 | 3#22500 | 4#33750 | 5#45000 | 6#56250 | 7#67500 | 8#78750 | 9#90000 | 10#101250 | 11#112500 | 12#123750". */
export function getAeroErosionMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 4500,
    "2": 11250,
    "3": 22500,
    "4": 33750,
    "5": 45000,
    "6": 56250,
    "7": 67500,
    "8": 78750,
    "9": 90000,
    "10": 101250,
    "11": 112500,
    "12": 123750,
  };
  return motionValueByStacksMap?.[stacks] ?? motionValueByStacksMap["12"];
}

export function getElectroFlareMotionValueByStacks(stacks: number): number {
  const motionValueByStacksMap: Record<string, number> = {
    "1": 5000,
    "2": 9065,
    "3": 13130,
    "4": 17195, 
    "5": 21260,
    "6": 25325,
    "7": 29390,
    "8": 33455,
    "9": 37520,
    "10": 41585,
    "11": 55447,
    "12": 69308,
    "13": 83170,
    "14": 97032,
    "15": 110894,
    "16": 124756,
  }
  return motionValueByStacksMap?.[stacks] ?? 0;
}
