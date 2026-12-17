import { describe, expect, it } from "vitest";
import type { ApiCharacterDetail, ApiEchoListItem } from "../../cli/lib/api";
import { buildCharacterKitText, buildSetsText, buildWeaponText, teamBuffName, type CharacterLocalKeys } from "../../cli/lib/contentText";

const P = (value: string) => `<span class="Param">${value}</span>`;

function detail(ja: boolean): ApiCharacterDetail {
  return {
    Id: 1,
    Name: "Sanhua",
    QualityId: 4,
    ElementName: "Glacio",
    WeaponTypeName: "Sword",
    Properties: [],
    Skills: [
      {
        SkillId: 7,
        SkillType: ja ? "終奏スキル" : "Outro Skill",
        SkillName: ja ? "霜の祈り" : "Silversnow",
        SkillDescribe: ja
          ? `次に登場するキャラの通常攻撃ダメージが${P("38%")}深化する。効果は14秒間持続する。`
          : `The incoming Resonator has their Basic Attack DMG Amplified by ${P("38%")} for 14s or until they are switched out.`,
        SkillAttributes: [],
      },
    ] as ApiCharacterDetail["Skills"],
    ResonantChain: [
      {
        GroupIndex: 6,
        NodeName: ja ? "暁の輝き" : "Daybreak Radiance",
        AttributesDescription: ja ? `チーム全員の攻撃力が${P("10%")}アップ、最大2重。` : `All team members' ATK is increased by ${P("10%")}, stacking up to 2 times.`,
      },
    ],
  };
}

function local(teamBuffs: Array<[string, string, string]>): CharacterLocalKeys {
  return {
    skills: new Set(),
    attacks: [],
    chains: new Set(),
    buffs: new Set(),
    teamBuffTexts: new Map(teamBuffs.map(([key, name, details]) => [key, { name, details }])),
  };
}

describe("team buff text (#783 PR 3e)", () => {
  it("matches a character's team buffs by value, and names them after their skill or node", () => {
    const { text, unmatched } = buildCharacterKitText(
      detail(false),
      detail(true),
      local([
        ["Silversnow", "Outro: Silversnow", "The incoming Resonator has their Basic Attack DMG Amplified by 38% for 14s."],
        ["SequenceNode6DaybreakRadiance", "Sequence Node 6: Daybreak Radiance", "All team members' ATK is increased by 10%, stacking up to 2 times."],
        ["HandWritten", "Hand Written", "Something the game doesn't say: 99%."],
      ]),
    );
    expect(text.teamBuffs?.Silversnow).toEqual({ name: "Outro: 霜の祈り", details: expect.stringContaining("通常攻撃ダメージ") });
    expect(text.teamBuffs?.SequenceNode6DaybreakRadiance?.name).toBe("Sequence Node 6: 暁の輝き");
    expect(text.teamBuffs?.HandWritten).toBeUndefined();
    expect(unmatched).toContain("team buff HandWritten");
  });

  it("keeps the English name when it isn't the game's", () => {
    expect(teamBuffName("Rejuvinating Flow", detail(false), detail(true))).toBeUndefined();
    expect(teamBuffName("Sequence Node 6: Renamed", detail(false), detail(true))).toBeUndefined();
    expect(teamBuffName("Silversnow", detail(false), detail(true))).toBe("霜の祈り");
  });

  it("matches a weapon's team buff against its passive", () => {
    const en = `Increases ATK by ${P("10%/12.5%/15%/17.5%/20%")}. Lasts 14s.`;
    const ja = `攻撃力が${P("10%/12.5%/15%/17.5%/20%")}アップ。14秒間持続。`;
    const built = buildWeaponText(
      { key: "StaticMist", passives: [], teamBuffs: [{ key: "StaticMistATK", details: "Increases the switched-in Resonator's ATK by 10%/12.5%/15%/17.5%/20%." }] },
      { Desc: en },
      { Desc: ja },
    );
    expect(built.teamBuffs.StaticMistATK).toContain("攻撃力");
  });

  it("matches a set's team buff against that set's effects only", () => {
    const list = (name: string, five: string): ApiEchoListItem[] => [
      { Id: 1, Name: "Echo", Rarity: 1, FetterGroups: [{ Id: 10, Name: name, Fetters: [{ Id: 105, Key: 5, Name: name, EffectDescription: five }] }] },
    ];
    const built = buildSetsText(
      [{ label: "Moonlit Clouds 5 Set", details: "ATK by 22.5%.", passives: [] }],
      list("Moonlit Clouds", "The next Resonator's ATK by {0}."),
      list("月光の雲", "次のキャラの攻撃力{0}アップ。"),
      [
        { key: "MoonlitClouds", name: "Moonlit Clouds", details: "The next Resonator's ATK is increased by 22.5%." },
        { key: "OtherSet", name: "Other Set", details: "ATK by 22.5%." },
      ],
    );
    expect(built.teamBuffs).toEqual({ MoonlitClouds: expect.stringContaining("攻撃力") });
    expect(built.unmatched).toContain("team buff OtherSet");
  });
});
