import { describe, expect, it } from "vitest";
import type { ApiCharacterDetail, ApiEchoListItem, ApiMonsterListItem } from "../../cli/lib/api";
import {
  applyKitOverrides,
  buildCharacterKitText,
  characterNames,
  enemyNames,
  isSafeHtml,
  matchParagraphs,
  mergeText,
  paragraphs,
  namesById,
  setNames,
  stableJson,
  type CharacterLocalKeys,
} from "../../cli/lib/contentText";

// #783: another language's text is matched to the app's keys by the API's ids.
function detail(lang: "en" | "de"): ApiCharacterDetail {
  const de = lang === "de";
  return {
    Id: 1107,
    Name: de ? "Carlotta" : "Carlotta",
    QualityId: 5,
    ElementName: "Glacio",
    WeaponTypeName: "Pistols",
    Properties: [],
    Skills: [
      {
        SkillId: 1,
        SkillType: de ? "Resonanzskill" : "Resonance Skill",
        SkillName: de ? "Kunst der Gewalt" : "Art of Violence",
        SkillDescribe: de ? "Verursacht Eis-SCH." : "Deal Glacio DMG.",
        SkillAttributes: [
          { attributeId: 11, attributeName: de ? "Skill-SCH" : "Skill DMG", values: ["72.49%"] },
          { attributeId: 12, attributeName: de ? "SCH der Pracht" : "Chromatic Splendor DMG", values: ["56.70%"] },
          { attributeId: 13, attributeName: de ? "Abklingzeit" : "Cooldown", values: ["12s"] },
        ],
      },
      {
        SkillId: 2,
        SkillType: de ? "Inhärente Fähigkeit" : "Inherent Skill",
        SkillName: de ? "Makellose Reinheit" : "Flawless Purity",
        SkillDescribe: de ? "Erhöht den SCH." : "Increases DMG.",
        SkillAttributes: [],
      },
      {
        SkillId: 3,
        SkillType: de ? "Harmoniebruch" : "Tune Break",
        SkillName: de ? "Harmoniebruch: Pistolen" : "Tune Break: Pistols",
        SkillDescribe: "",
        SkillAttributes: [],
      },
    ] as ApiCharacterDetail["Skills"],
    ResonantChain: [
      { GroupIndex: 1, NodeName: de ? "Die Schönheit\nerstrahlt" : "Beauty Blazes", AttributesDescription: de ? "Krit. +12,5 %." : "Crit +12.5%." },
      { GroupIndex: 2, NodeName: de ? "Gefallene Blätter" : "Fallen Petals Give Life to New Blooms", AttributesDescription: "x" },
    ],
  };
}

function local(overrides: Partial<CharacterLocalKeys> = {}): CharacterLocalKeys {
  return {
    skills: new Set(["skillAttacks", "tuneBreakAttacks"]),
    attacks: [
      // Renamed by hand from the API's "Skill DMG": says more than a translation would.
      { group: "skillAttacks", key: "ArtofViolenceDMG", label: "Art of Violence DMG", talent1: "72.49%" },
      // Still the API's name: translated.
      { group: "skillAttacks", key: "ChromaticSplendorDMG", label: "Chromatic Splendor DMG", talent1: "56.70%" },
    ],
    // Older characters capitalised differently ("Lifeto"): matched by number.
    chains: new Set(["SequenceNode1BeautyBlazes", "SequenceNode2FallenPetalsGiveLifetoNewBlooms"]),
    buffs: new Set(["InherentSkillFlawlessPurity", "Deconstruction"]),
    ...overrides,
  };
}

describe("buildCharacterKitText (#783)", () => {
  it("translates what matches by id and leaves hand-renamed labels in English", () => {
    const { text, unmatched } = buildCharacterKitText(detail("en"), detail("de"), local(), { name: "Carlotta" });
    expect(text.name).toBe("Carlotta");
    expect(text.skills?.skillAttacks).toEqual({
      name: "Resonanzskill: Kunst der Gewalt",
      description: "<div>Verursacht Eis-SCH.</div>",
    });
    expect(text.attacks).toEqual({ ChromaticSplendorDMG: "SCH der Pracht" });
    expect(unmatched).toContain("attack ArtofViolenceDMG");
    expect(text.chains).toEqual({
      SequenceNode1BeautyBlazes: { name: "Die Schönheit erstrahlt", details: "<div>Krit. +12,5 %.</div>" },
      SequenceNode2FallenPetalsGiveLifetoNewBlooms: { name: "Gefallene Blätter", details: "<div>x</div>" },
    });
    expect(text.buffs).toEqual({
      InherentSkillFlawlessPurity: { name: "Inhärente Fähigkeit: Makellose Reinheit", details: "<div>Erhöht den SCH.</div>" },
    });
  });

  it("doesn't repeat a type the skill name already starts with", () => {
    const { text } = buildCharacterKitText(detail("en"), detail("de"), local());
    expect(text.skills?.tuneBreakAttacks?.name).toBe("Harmoniebruch: Pistolen");
  });

  it("matches an attack by its level 1 value when its key differs, but not when two attributes share it", () => {
    const attacks = [{ group: "skillAttacks", key: "SplendorHitDMG", label: "Chromatic Splendor DMG", talent1: "56.70%" }];
    expect(buildCharacterKitText(detail("en"), detail("de"), local({ attacks })).text.attacks).toEqual({
      SplendorHitDMG: "SCH der Pracht",
    });
    const en = detail("en");
    en.Skills[0]!.SkillAttributes[0]!.values = ["56.70%"];
    expect(buildCharacterKitText(en, detail("de"), local({ attacks })).text.attacks).toBeUndefined();
  });

  it("leaves an attack key English when it has two English names in two groups (#783 PR 2b)", () => {
    const attacks = [
      { group: "skillAttacks", key: "ChromaticSplendorDMG", label: "Chromatic Splendor DMG", talent1: "56.70%" },
      { group: "forteCircuitAttacks", key: "ChromaticSplendorDMG", label: "Empowered Chromatic Splendor DMG", talent1: "90%" },
    ];
    const { text, unmatched } = buildCharacterKitText(detail("en"), detail("de"), local({ attacks }));
    expect(text.attacks).toBeUndefined();
    expect(unmatched).toContain("attack ChromaticSplendorDMG (two English names)");
  });

  it("skips what the app doesn't have and text the other language lacks", () => {
    const de = detail("de");
    de.Skills[1]!.SkillName = "";
    const { text, unmatched } = buildCharacterKitText(detail("en"), de, local({ chains: new Set(), attacks: [] }));
    expect(text.chains).toBeUndefined();
    expect(text.buffs).toBeUndefined();
    expect(unmatched).toEqual(["buff InherentSkillFlawlessPurity"]);
  });
});

describe("hand-written text (#860, #858)", () => {
  const overrides = { characters: { Carlotta: { attacks: { ArtofViolenceDMG: "Gewalt-SCH" }, buffs: { Deconstruction: { name: "Zerlegung" } } } } };

  it("goes on top of regenerated text, and leaves other characters alone", () => {
    const { text } = buildCharacterKitText(detail("en"), detail("de"), local());
    const merged = applyKitOverrides(text, "Carlotta", [], overrides);
    expect(merged.attacks).toEqual({ ChromaticSplendorDMG: "SCH der Pracht", ArtofViolenceDMG: "Gewalt-SCH" });
    expect(merged.buffs).toEqual({ ...text.buffs, Deconstruction: { name: "Zerlegung" } });
    expect(merged.skills).toEqual(text.skills);
    expect(applyKitOverrides(text, "Aemeath", [], overrides)).toBe(text);
  });

  it("keeps the fields it doesn't mention, and changes neither input", () => {
    const generated = { a: { name: "x", details: "y" } };
    expect(mergeText(generated, { a: { name: "z" }, b: "new" })).toEqual({ a: { name: "z", details: "y" }, b: "new" });
    expect(generated).toEqual({ a: { name: "x", details: "y" } });
    expect(mergeText(generated, undefined)).toBe(generated);
  });

  it("fills shared attack names by English label, only where there's a gap and one English name", () => {
    const shared = { attackNames: { "Tune Break DMG": "Bruch-SCH" } };
    const attack = (key: string, label: string) => ({ group: "g", key, label });
    const attacks = [attack("A", "Tune Break DMG"), attack("B", "Tune Break DMG"), attack("C", "Tune Break DMG"), attack("C", "Other")];
    expect(applyKitOverrides({ attacks: { B: "Eigen" } }, "X", attacks, shared).attacks).toEqual({ A: "Bruch-SCH", B: "Eigen" });
    const text = {};
    expect(applyKitOverrides(text, "X", [attack("D", "Other")], shared)).toBe(text);
  });
});

describe("sequence nodes and HTML (#783 PR 2)", () => {
  it("leaves a node split by hand into several toggles in English", () => {
    const chains = new Set(["SequenceNode1BeautyBlazesCritRate", "SequenceNode1BeautyBlazesSubstance", "SequenceNode2FallenPetalsGiveLifetoNewBlooms"]);
    const { text, unmatched } = buildCharacterKitText(detail("en"), detail("de"), local({ chains }));
    expect(Object.keys(text.chains ?? {})).toEqual(["SequenceNode2FallenPetalsGiveLifetoNewBlooms"]);
    expect(unmatched).toEqual(expect.arrayContaining(["sequence SequenceNode1BeautyBlazesCritRate", "sequence SequenceNode1BeautyBlazesSubstance"]));
  });

  it("drops text whose HTML could run script, so the English shows", () => {
    const de = detail("de");
    de.Skills[0]!.SkillDescribe = '<img src=x onerror="alert(1)">';
    de.ResonantChain![0]!.AttributesDescription = "<script>alert(1)</script>";
    const { text, unmatched } = buildCharacterKitText(detail("en"), de, local());
    expect(text.skills?.skillAttacks).toBeUndefined();
    expect(text.chains?.SequenceNode1BeautyBlazes).toBeUndefined();
    expect(unmatched).toEqual(expect.arrayContaining(["skill skillAttacks (unsafe HTML)", "sequence SequenceNode1BeautyBlazes (unsafe HTML)"]));
  });

  it.each([
    ['<span style="color:#ffd12f;" class="font-bold">Dispersion</span><br>', true],
    ['<div class="Title">Ice</div>', true],
    ["<script>x</script>", false],
    ['<a href="javascript:alert(1)">x</a>', false],
    ['<div onclick="x">', false],
    ["<iframe src=x>", false],
  ])("isSafeHtml(%s) is %s", (html, safe) => {
    expect(isSafeHtml(html)).toBe(safe);
  });
});

describe("names (#783)", () => {
  it("joins by id, compares keys without case, and keeps only the app's keys", () => {
    const en = [
      { Id: 1, Name: "Bloodpact's Pledge" },
      { Id: 2, Name: "Not In The App" },
    ];
    const ja = [
      { Id: 1, Name: "血誓の盟約" },
      { Id: 2, Name: "x" },
    ];
    const toKey = (entry: { Name: string }) => entry.Name.replace(/[^a-z0-9]/gi, "");
    expect(namesById(en, ja, toKey, new Set(["BloodpactsPledge"]))).toEqual({ BloodpactsPledge: "血誓の盟約" });
  });

  it("marks Rover's gender with a symbol, since \"(Female)\" is the app's own text", () => {
    const list = [{ Id: 1501, Name: "漂泊者・回折", QualityId: 5, Element: { Name: "" }, WeaponType: { Name: "" } }];
    expect(
      characterNames(
        [
          { key: "RoverSpectroFemale", id: 1501 },
          { key: "Roverelectromale", id: 1501 },
          { key: "Carlotta", id: 9 },
        ],
        list,
      ),
    ).toEqual({ RoverSpectroFemale: "漂泊者・回折 ♀", Roverelectromale: "漂泊者・回折 ♂" });
  });

  it("reads set names from the echoes that belong to them", () => {
    const echo = (name: string): ApiEchoListItem => ({ Id: 1, Name: "e", Rarity: 1, FetterGroups: [{ Id: 7, Name: name }] });
    expect(setNames([echo("Frosty Resolve")], [echo("霜の決意")], new Set(["FrostyResolve"]))).toEqual({ FrostyResolve: "霜の決意" });
  });

  it("matches enemies by English name, so repeated keys get the same name", () => {
    const monster = (Id: number, Name: string) => ({ Id, Name }) as ApiMonsterListItem;
    const local = new Map([
      ["hecate", "Hecate"],
      ["hecate2", "Hecate"],
    ]);
    expect(enemyNames([monster(1, "Hecate")], [monster(1, "ヘカテー")], local)).toEqual({ hecate: "ヘカテー", hecate2: "ヘカテー" });
  });

  it("writes JSON with sorted keys, so unchanged text gives no diff", () => {
    expect(stableJson({ b: 1, a: { d: 2, c: 3 } })).toBe('{\n  "a": {\n    "c": 3,\n    "d": 2\n  },\n  "b": 1\n}\n');
  });
});

describe("whole-paragraph matching for hand-written buffs and split sequences (#783 PR 2)", () => {
  const pair = {
    en: "<div>Bated Breath<br>If active, gain <span>Bated Breath</span> for 15s.<br>It can be gained once every 25s.</div>",
    other: "<div>息を潜める<br>登場中、15秒間<span>息を潜める</span>を獲得。<br>25秒ごとに1回獲得できる。</div>",
  };

  it("takes the same paragraphs, and the name when it's a title line", () => {
    expect(
      matchParagraphs({ name: "Bated Breath", details: "<div>If active, gain <span>Bated Breath</span> for 15s.</div>" }, [pair]),
    ).toEqual({ name: "息を潜める", details: "<div>登場中、15秒間<span>息を潜める</span>を獲得。</div>" });
  });

  it("keeps the English name when it isn't a title line", () => {
    expect(matchParagraphs({ name: "Breath Cooldown", details: "It can be gained once every 25s." }, [pair])).toEqual({
      details: "<div>25秒ごとに1回獲得できる。</div>",
    });
  });

  it("stays English for reworded text, a part paragraph, or different paragraph counts", () => {
    expect(matchParagraphs({ name: "x", details: "When casting a skill, gain Bated Breath for 15s." }, [pair])).toBeNull();
    expect(matchParagraphs({ name: "x", details: "If active, gain Bated Breath." }, [pair])).toBeNull();
    const uneven = { en: pair.en, other: "<div>息を潜める<br>登場中、15秒間獲得。</div>" };
    expect(matchParagraphs({ name: "x", details: "It can be gained once every 25s." }, [uneven])).toBeNull();
  });

  it("stays English when two descriptions match differently", () => {
    const other = { en: pair.en, other: pair.other.replace("25秒", "30秒") };
    expect(matchParagraphs({ name: "x", details: "It can be gained once every 25s." }, [pair, other])).toBeNull();
  });

  it("splits paragraphs at line breaks and drops empty ones", () => {
    expect(paragraphs("<div>One<br><br/>Two</div>").map((p) => p.text)).toEqual(["one", "two"]);
  });
});
