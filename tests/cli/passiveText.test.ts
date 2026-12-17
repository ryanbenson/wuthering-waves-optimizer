import { describe, expect, it } from "vitest";
import type { ApiEchoListItem } from "../../cli/lib/api";
import {
  buildSetsText,
  buildWeaponText,
  fillSetTemplate,
  formatWeaponDescription,
  matchToggleText,
  numberTokens,
  sentences,
  setTemplateValues,
} from "../../cli/lib/contentText";

const P = (v: string) => `<span style="color:#ffd12f;" class="font-bold">${v}</span>`;
const EN_DESC = `Increases Energy Regen by ${P("12.8%/16%/19.2%/22.4%/25.6%")}. Incoming Resonator's ATK is increased by ${P("10%/12.5%/15%/17.5%/20%")} for ${P("14/14/14/14/14")}s, stackable for up to ${P("1/1/1/1/1")} times after the wielder casts Outro Skill.`;
const JA_DESC = `共鳴効率${P("12.8%/16%/19.2%/22.4%/25.6%")}アップ。終奏スキル後に登場するキャラの攻撃力が${P("10%/12.5%/15%/17.5%/20%")}アップ、最大${P("1/1/1/1/1")}スタック、${P("14/14/14/14/14")}秒間持続。`;

describe("numbers and sentences (#783 PR 3c)", () => {
  it("reads values the same way in every language", () => {
    expect(numberTokens("22.50% and 14/14/14/14/14 s")).toEqual(["14", "22.5%"]);
    expect(numberTokens("22,5 % für 15 Sek.")).toEqual(["15", "22.5%"]);
    expect(numberTokens("12.8%/16%/19.2%")).toEqual(["12.8%/16%/19.2%"]);
  });

  it("splits sentences in English and CJK, not inside decimals or tags", () => {
    expect(sentences(`A by ${P("12.8%")}. B for 14s.`)).toHaveLength(2);
    expect(sentences("共鳴効率アップ。攻撃力アップ。")).toEqual(["共鳴効率アップ。", "攻撃力アップ。"]);
  });

  it("formats weapon values as the app does, with a repeated rank list shown once", () => {
    expect(formatWeaponDescription(`For ${P("14/14/14/14/14")}s by ${P("10%/20%")}`)).toBe(
      'For <span class="param">14</span>s by <span class="param">10%/20%</span>',
    );
  });
});

describe("matchToggleText (#783 PR 3c)", () => {
  const en = formatWeaponDescription(EN_DESC);
  const ja = formatWeaponDescription(JA_DESC);

  it("takes the one run of sentences with the toggle's values", () => {
    expect(matchToggleText('Increases Energy Regen by <span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>.', en, ja)).toBe(
      '共鳴効率<span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>アップ。',
    );
    expect(
      matchToggleText(
        'Incoming Resonator’s ATK is increased by <span class="param">10%/12.5%/15%/17.5%/20%</span> for <span class="param">14</span>s, stackable for up to <span class="param">1</span> times.',
        en,
        ja,
      ),
    ).toContain("攻撃力");
  });

  it("refuses toggles without values, or whose values aren't one run in both languages", () => {
    expect(matchToggleText("Immune to interruption.", en, ja)).toBeNull();
    expect(matchToggleText('ATK by <span class="param">99%</span>.', en, ja)).toBeNull();
    // A language that merges the two sentences into one can't give the first on its own.
    const merged = formatWeaponDescription(`共鳴効率${P("12.8%/16%/19.2%/22.4%/25.6%")}アップ、攻撃力が${P("10%/12.5%/15%/17.5%/20%")}アップ。`);
    expect(matchToggleText('Increases Energy Regen by <span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>.', en, merged)).toBeNull();
  });
});

describe("weapon and set text (#783 PR 3c)", () => {
  it("builds a weapon's flavor text, passive name and toggles, only while the English is the game's", () => {
    const local = {
      key: "StaticMist",
      description: "Grip the sleek frame.",
      passiveName: "Stormy Resolution",
      passives: [
        { key: "StaticMistEnergyRegen", details: 'Increases Energy Regen by <span class="param">12.8%/16%/19.2%/22.4%/25.6%</span>.' },
        { key: "StaticMistReworded", details: "Hand-written note." },
      ],
    };
    const built = buildWeaponText(
      local,
      { BgDescription: "Grip the sleek frame.", ResonName: "Stormy Resolution", Desc: EN_DESC },
      { BgDescription: "手に取ってみよう。", ResonName: "侵食", Desc: JA_DESC },
    );
    expect(built.weapon).toEqual({ description: "手に取ってみよう。", passiveName: "侵食" });
    expect(built.passives.StaticMistEnergyRegen).toContain("共鳴効率");
    expect(built.unmatched).toEqual(["StaticMistReworded"]);

    const renamed = buildWeaponText({ ...local, passiveName: "Renamed" }, { ResonName: "Stormy Resolution" }, { ResonName: "侵食" });
    expect(renamed.weapon.passiveName).toBeUndefined();
  });

  it("fills set templates from the app's English, by placeholder number", () => {
    expect(setTemplateValues("DMG by {0} for {1}s.", 'DMG by <span class="Param">22.5%</span> for 15s.')).toEqual({ "0": "22.5%", "1": "15" });
    // One placeholder, one value: no ambiguity even when reworded.
    expect(setTemplateValues("Energy Regen + {0}", "Energy Regen increased by 10%")).toEqual({ "0": "10%" });
    expect(setTemplateValues("A {0} B {1}", "Reworded 10% and 20%")).toBeNull();
    expect(setTemplateValues("Glacio DMG + 10%.", "anything")).toEqual({});
    expect(fillSetTemplate("{1}秒間、{0}アップ", { "0": "22.5%", "1": "15" })).toBe('<span class="Param">15</span>秒間、<span class="Param">22.5%</span>アップ');
    expect(fillSetTemplate("ダメージ10%アップ", {})).toBe('ダメージ<span class="Param">10%</span>アップ');
  });

  it("matches set toggles by set id and piece count", () => {
    const list = (name: string, two: string, five: string): ApiEchoListItem[] => [
      { Id: 1, Name: "Echo", Rarity: 1, FetterGroups: [{ Id: 10, Name: name, Fetters: [{ Id: 102, Key: 2, Name: name, EffectDescription: two }, { Id: 105, Key: 5, Name: name, EffectDescription: five }] }] },
    ];
    const built = buildSetsText(
      [
        { label: "Frosty Resolve 2 Set", details: "Increase Resonance Skill DMG by 12%", passives: [{ key: "FR2", details: "Increase Resonance Skill DMG by 12%" }] },
        { label: "Frosty Resolve 5 Set", details: "x", passives: [{ key: "FR5", details: "Reworded by <span>18%</span>" }] },
      ],
      list("Frosty Resolve", "Resonance Skill DMG + {0}", "A {0} B {1}"),
      list("フロステッド・ハート", "共鳴スキルダメージ+{0}", "A {0} B {1}"),
    );
    expect(built.passives).toEqual({ FR2: '共鳴スキルダメージ+<span class="Param">12%</span>' });
    expect(built.unmatched).toEqual(["FR5"]);
  });
});

describe("abbreviations (#783 PR 3c)", () => {
  it("never starts a run mid-sentence after an abbreviation like \"Krit.\"", () => {
    expect(sentences("Erhöht die Krit. SCH um 20%. Danach 15s.")).toEqual(["Erhöht die Krit. SCH um 20%.", "Danach 15s."]);
    const en = 'Inflicting it increases Crit. DMG by <span class="Param">20%</span> and Aero DMG Bonus <span class="Param">30%</span> for 15s.';
    const de = 'Wenn du es zufügst, erhöht sich die Krit. SCH um <span class="Param">20%</span> und den Aero-SCH-Bonus um <span class="Param">30%</span> für 15s.';
    expect(matchToggleText(en, en, de)).toBe(de);
  });
});
