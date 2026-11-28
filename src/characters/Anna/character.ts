interface CharacterData {
  [level: string]: LevelData;
}

interface LevelData {
  hp: number;
  attack: number;
  defense: number;
}

const characterData: CharacterData = {
  "1": {
    hp: 979,
    attack: 30,
    defense: 98,
  },
  "20": {
    hp: 2546.4769,
    attack: 78.033,
    defense: 251.419,
  },
  "20+": {
    hp: 3198,
    attack: 100,
    defense: 314,
  },
  "40": {
    hp: 4849.0849,
    attack: 151.095,
    defense: 476.4368,
  },
  "40+": {
    hp: 5502,
    attack: 173,
    defense: 540,
  },
  "50": {
    hp: 6326.7875,
    attack: 198.876,
    defense: 620.7026,
  },
  "50+": {
    hp: 6979,
    attack: 220,
    defense: 683,
  },
  "60": {
    hp: 7804.4901,
    attack: 246.657,
    defense: 764.9684,
  },
  "60+": {
    hp: 8457,
    attack: 269,
    defense: 828,
  },
  "70": {
    hp: 9282.0948,
    attack: 294.438,
    defense: 909.2342,
  },
  "70+": {
    hp: 9935,
    attack: 309,
    defense: 973,
  },
  "80": {
    hp: 10759.7974,
    attack: 334.719,
    defense: 1053.5098,
  },
  "80+": {
    hp: 11412,
    attack: 349,
    defense: 1117,
  },
  "90": {
    hp: 12237.5,
    attack: 375,
    defense: 1197.7756,
  },
};

export const character = { ...characterData };

export function getCharacterStatsByLevel(level: string): LevelData {
  return characterData[level];
}
