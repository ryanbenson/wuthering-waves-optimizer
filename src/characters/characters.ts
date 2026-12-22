interface CharacterList {
  [rating: string]: CharacterListItem[];
}
interface CharacterListItem {
  key: string;
  name: string;
}

/** Single roster source for character pickers and the character browser. */
export const characterPickerRoster: CharacterList = {
  five: [
    { key: "Aemeath", name: "Aemeath" },
    { key: "Anna", name: "Anna" },
    { key: "Augusta", name: "Augusta" },
    { key: "Brant", name: "Brant" },
    { key: "Calcharo", name: "Calcharo" },
    { key: "Camellya", name: "Camellya" },
    { key: "Cantarella", name: "Cantarella" },
    { key: "Carlotta", name: "Carlotta" },
    { key: "Cartethyia", name: "Cartethyia" },
    { key: "Changli", name: "Changli" },
    { key: "Chisa", name: "Chisa" },
    { key: "Ciaccona", name: "Ciaccona" },
    { key: "Denia", name: "Denia" },
    { key: "Encore", name: "Encore" },
    { key: "Galbrena", name: "Galbrena" },
    { key: "Hiyuki", name: "Hiyuki" },
    { key: "Hsin", name: "Hsin" },
    { key: "Iuno", name: "Iuno" },
    { key: "Jianxin", name: "Jianxin" },
    { key: "Jingran", name: "Jingran" },
    { key: "Jinhsi", name: "Jinhsi" },
    { key: "Jiyan", name: "Jiyan" },
    { key: "Lily", name: "Lily" },
    { key: "Lingyang", name: "Lingyang" },
    // { key: "Lucielle", name: "Lucielle" },
    { key: "Lucilla", name: "Lucilla" },
    { key: "Lucy", name: "Lucy" },
    { key: "Lupa", name: "Lupa" },
    { key: "LuukHerssen", name: "Luuk Herssen" },
    { key: "Lynae", name: "Lynae" },
    { key: "Mornye", name: "Mornye" },
    { key: "Phoebe", name: "Phoebe" },
    { key: "Phrolova", name: "Phrolova" },
    { key: "Qingxiao", name: "Qingxiao" },
    { key: "Qiuyuan", name: "Qiuyuan" },
    { key: "Rebecca", name: "Rebecca" },
    { key: "Roccia", name: "Roccia" },
    { key: "RoverAeroFemale", name: "Rover Aero (Female)" },
    { key: "RoverAeroMale", name: "Rover Aero (Male)" },
    { key: "Roverelectrofemale", name: "RoverElectroFemale" },
    { key: "Roverelectromale", name: "RoverElectroMale" },
    { key: "RoverHavocFemale", name: "Rover Havoc (Female)" },
    { key: "RoverHavocMale", name: "Rover Havoc (Male)" },
    { key: "RoverSpectroFemale", name: "Rover Spectro (Female)" },
    { key: "RoverSpectroMale", name: "Rover Spectro (Male)" },
    { key: "Shorekeeper", name: "Shorekeeper" },
    { key: "Sigrika", name: "Sigrika" },
    { key: "Suisui", name: "Suisui" },
    { key: "Suoming", name: "Suoming" },
    { key: "Verina", name: "Verina" },
    { key: "XiangliYao", name: "Xiangli Yao" },
    { key: "YangyangXuanling", name: "Yangyang: Xuanling" },
    { key: "Yinlin", name: "Yinlin" },
    { key: "Zani", name: "Zani" },
    { key: "Zhezhi", name: "Zhezhi" },
  ],
  four: [
    { key: "Aalto", name: "Aalto" },
    { key: "Baizhi", name: "Baizhi" },
    { key: "Buling", name: "Buling" },
    { key: "Chixia", name: "Chixia" },
    { key: "Danjin", name: "Danjin" },
    { key: "Lumi", name: "Lumi" },
    { key: "Mortefi", name: "Mortefi" },
    { key: "Sanhua", name: "Sanhua" },
    { key: "Taoqi", name: "Taoqi" },
    { key: "Yangyang", name: "Yangyang" },
    { key: "Youhu", name: "Youhu" },
    { key: "Yuanwu", name: "Yuanwu" },
  ],
};

export function getCharactersAvailable(): CharacterList {
  return characterPickerRoster;
}

export const allCharactersList = [
  // rarity 5
  {
    key: "Aemeath",
    name: "Aemeath",
    element: "Fusion",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Anna",
    name: "Anna",
    element: "Fusion",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Augusta",
    name: "Augusta",
    element: "Electro",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Brant",
    name: "Brant",
    element: "Fusion",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Calcharo",
    name: "Calcharo",
    element: "Electro",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Camellya",
    name: "Camellya",
    element: "Havoc",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Cantarella",
    name: "Cantarella",
    element: "Havoc",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Carlotta",
    name: "Carlotta",
    element: "Glacio",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Cartethyia",
    name: "Cartethyia",
    element: "Aero",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Changli",
    name: "Changli",
    element: "Fusion",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Chisa",
    name: "Chisa",
    element: "Havoc",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Ciaccona",
    name: "Ciaccona",
    element: "Aero",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Denia",
    name: "Denia",
    element: "Fusion",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Encore",
    name: "Encore",
    element: "Fusion",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Galbrena",
    name: "Galbrena",
    element: "Fusion",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Hiyuki",
    name: "Hiyuki",
    element: "Glacio",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Hsin",
    name: "Hsin",
    element: "Electro",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Iuno",
    name: "Iuno",
    element: "Aero",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "Jianxin",
    name: "Jianxin",
    element: "Aero",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "Jingran",
    name: "Jingran",
    element: "Fusion",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Jinhsi",
    name: "Jinhsi",
    element: "Spectro",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Jiyan",
    name: "Jiyan",
    element: "Aero",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Lily",
    name: "Lily",
    element: "Spectro",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Lingyang",
    name: "Lingyang",
    element: "Glacio",
    rarity: 5,
    weapon: "Gauntlet",
  },
  // {
  //   key: "Lucielle",
  //   name: "Lucielle",
  //   element: "Spectro",
  //   rarity: 5,
  //   weapon: "Pistol",
  // },
  {
    key: "Lucilla",
    name: "Lucilla",
    element: "Glacio",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Lucy",
    name: "Lucy",
    element: "Spectro",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Lupa",
    name: "Lupa",
    element: "Fusion",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "LuukHerssen",
    name: "Luuk Herssen",
    element: "Spectro",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "Lynae",
    name: "Lynae",
    element: "Spectro",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Mornye",
    name: "Mornye",
    element: "Fusion",
    rarity: 5,
    weapon: "Broadblade",
  },
  {
    key: "Phoebe",
    name: "Phoebe",
    element: "Spectro",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Phrolova",
    name: "Phrolova",
    element: "Havoc",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Qingxiao",
    name: "Qingxiao",
    element: "Aero",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Qiuyuan",
    name: "Qiuyuan",
    element: "Aero",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Rebecca",
    name: "Rebecca",
    element: "Electro",
    rarity: 5,
    weapon: "Pistol",
  },
  {
    key: "Roccia",
    name: "Roccia",
    element: "Havoc",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "RoverAeroFemale",
    name: "Rover Aero",
    element: "Aero",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "RoverAeroMale",
    name: "Rover Aero",
    element: "Aero",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Roverelectrofemale",
    name: "RoverElectroFemale",
    element: "Electro",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Roverelectromale",
    name: "RoverElectroMale",
    element: "Electro",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "RoverHavocFemale",
    name: "Rover Havoc",
    element: "Havoc",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "RoverHavocMale",
    name: "Rover Havoc",
    element: "Havoc",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "RoverSpectroFemale",
    name: "Rover Spectro",
    element: "Spectro",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "RoverSpectroMale",
    name: "Rover Spectro",
    element: "Spectro",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Shorekeeper",
    name: "Shorekeeper",
    element: "Spectro",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Sigrika",
    name: "Sigrika",
    element: "Aero",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "Suisui",
    name: "Suisui",
    element: "Glacio",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Suoming",
    name: "Suoming",
    element: "Electro",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Verina",
    name: "Verina",
    element: "Spectro",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "XiangliYao",
    name: "Xiangli Yao",
    element: "Electro",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "YangyangXuanling",
    name: "Yangyang: Xuanling",
    element: "Havoc",
    rarity: 5,
    weapon: "Sword",
  },
  {
    key: "Yinlin",
    name: "Yinlin",
    element: "Electro",
    rarity: 5,
    weapon: "Rectifier",
  },
  {
    key: "Zani",
    name: "Zani",
    element: "Spectro",
    rarity: 5,
    weapon: "Gauntlet",
  },
  {
    key: "Zhezhi",
    name: "Zhezhi",
    element: "Glacio",
    rarity: 5,
    weapon: "Rectifier",
  },
  // rarity 4
  {
    key: "Aalto",
    name: "Aalto",
    element: "Aero",
    rarity: 4,
    weapon: "Pistol",
  },
  {
    key: "Baizhi",
    name: "Baizhi",
    element: "Glacio",
    rarity: 4,
    weapon: "Rectifier",
  },
  {
    key: "Buling",
    name: "Buling",
    element: "Electro",
    rarity: 4,
    weapon: "Rectifier",
  },
  {
    key: "Chixia",
    name: "Chixia",
    element: "Fusion",
    rarity: 4,
    weapon: "Pistol",
  },
  {
    key: "Danjin",
    name: "Danjin",
    element: "Havoc",
    rarity: 4,
    weapon: "Sword",
  },
  {
    key: "Lumi",
    name: "Lumi",
    element: "Electro",
    rarity: 4,
    weapon: "Broadblade",
  },
  {
    key: "Mortefi",
    name: "Mortefi",
    element: "Fusion",
    rarity: 4,
    weapon: "Pistol",
  },
  {
    key: "Sanhua",
    name: "Sanhua",
    element: "Glacio",
    rarity: 4,
    weapon: "Sword",
  },
  {
    key: "Taoqi",
    name: "Taoqi",
    element: "Havoc",
    rarity: 4,
    weapon: "Broadblade",
  },
  {
    key: "Yangyang",
    name: "Yangyang",
    element: "Aero",
    rarity: 4,
    weapon: "Sword",
  },
  {
    key: "Youhu",
    name: "Youhu",
    element: "Glacio",
    rarity: 4,
    weapon: "Gauntlet",
  },
  {
    key: "Yuanwu",
    name: "Yuanwu",
    element: "Electro",
    rarity: 4,
    weapon: "Gauntlet",
  },
];

/** Display label: prefers picker roster names, then `allCharactersList`, then the key. */
export function getCharacterRosterDisplayName(characterKey: string): string {
  const rosterEntry = [
    ...characterPickerRoster.five,
    ...characterPickerRoster.four,
  ].find((c) => c.key === characterKey);
  if (rosterEntry) {
    return rosterEntry.name;
  }
  const meta = allCharactersList.find((c) => c.key === characterKey);
  if (meta) {
    return meta.name;
  }
  return characterKey;
}

/** Portrait image URL for a character key. */
export function characterPortraitUrl(characterKey: string): string {
  return `https://ryanbenson.github.io/wuthering-waves-assets/images/${characterKey}.png`;
}

export const characterElementsSetImageMap: Record<string, string> = {
  Glacio:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/FreezingFrost.webp",
  Fusion:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/MoltenRift.webp",
  Electro:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/VoidThunder.webp",
  Aero: "https://ryanbenson.github.io/wuthering-waves-assets/images/SierraGale.webp",
  Spectro:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/CelestialLight.webp",
  Havoc:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/SunSinkingEclipse.webp",
};

export const weaponTypesImageMap: Record<string, string> = {
  Broadblade:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/broadblade.webp",
  Sword:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/sword.webp",
  Pistol:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/pistol.webp",
  Gauntlet:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/gauntlet.webp",
  Rectifier:
    "https://ryanbenson.github.io/wuthering-waves-assets/images/rectifier.webp",
};

async function loadModule(charName: string) {
  try {
    const module = await import(`@/characters/${charName}/index.ts`);
    return module;
  } catch (error) {
    console.error("Error loading module:", error);
  }
}

export async function getCharByName(charName: string) {
  const charModule = await loadModule(charName);
  const data = charModule.getData();
  return data;
}

export function getAttackData(
  charData: any,
  forteType: string,
  attackKey: string,
): any {
  const charAttacks = charData?.[forteType]?.attacks ?? [];
  return charAttacks.find((attack: any) => attack.key === attackKey);
}

export function getOriginalForteFromAttackKey(
  charData: any,
  attackKey: string,
): string | undefined {
  let originalForte;
  const forteTypes = [
    "basicAttacks",
    "skillAttacks",
    "liberationAttacks",
    "forteCircuitAttacks",
    "introAttacks",
    "outroAttacks",
    "tuneBreakAttacks",
  ];
  forteTypes.forEach((forte) => {
    const result = getAttackData(charData, forte, attackKey);
    if (result) {
      originalForte = forte;
    }
  });
  const forteMap = {
    basicAttacks: "Basic",
    skillAttacks: "Skill",
    liberationAttacks: "Liberation",
    forteCircuitAttacks: "ForteCircuit",
    introAttacks: "Intro",
    outroAttacks: "Outro",
    tuneBreakAttacks: "TuneBreak",
  };
  // @ts-ignore
  return forteMap && forteMap[originalForte];
}
