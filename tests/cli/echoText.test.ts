import { describe, expect, it } from "vitest";
import { buildEchoText, echoSkillText } from "../../cli/lib/contentText";

const ranks = [
  ["225.00%", "12.00%", "25"],
  ["270.00%", "12.00%", "25"],
  ["315.00%", "12.00%", "25"],
  ["360.00%", "12.00%", "25"],
  ["405.00%", "12.00%", "25"],
].map((ArrayString) => ({ ArrayString }));
const detail = (text: string) => ({ Skill: { DescriptionEx: text, LevelDescStrArray: ranks } });
const EN = detail("Dealing 405.00% Glacio DMG. It charges the Capacitor.<br>Gains 12.00% Glacio DMG Bonus.<br>CD: 25s.");
const JA = detail("405.00%の凝縮ダメージを与える。<br>凝縮ダメージが12.00%アップ。<br>クールタイム：25秒");
const RANKS = '<span class="param">225.00%/270.00%/315.00%/360.00%/405.00%</span>';
const APP = `<span class="description">Dealing ${RANKS} Glacio DMG. It enhances the Capacitor.
Gains <span class="param">12.00%</span> Glacio DMG Bonus.
CD: <span class="param">25</span>s.</span>`;

describe("echo skill text (#783 PR 3d)", () => {
  it("rebuilds the game's text with every rank's values, as the app writes it", () => {
    expect(echoSkillText(EN)).toBe(
      `<span class="description">Dealing ${RANKS} Glacio DMG. It charges the Capacitor.\nGains <span class="param">12.00%</span> Glacio DMG Bonus.\nCD: <span class="param">25</span>s.</span>`,
    );
    expect(echoSkillText({ Skill: { DescriptionEx: "x" } })).toBeNull();
  });

  it("uses the game's text when every paragraph states the app's values, even if the app's wording is older", () => {
    const built = buildEchoText({ key: "SentryConstruct", details: APP, buffs: [] }, EN, JA);
    expect(built.text.details).toContain(`${RANKS}の凝縮ダメージ`);
    expect(built.text.details).toContain("クールタイム：<span class=\"param\">25</span>秒");
    expect(built.unmatched).toEqual([]);
  });

  it("keeps English when the app\x27s values or paragraphs differ from the game\x27s", () => {
    const changed = APP.replace("12.00%", "15.00%");
    expect(buildEchoText({ key: "X", details: changed, buffs: [] }, EN, JA).text.details).toBeUndefined();
    // The app's English has a paragraph the game doesn't (e.g. flavor text instead of the skill).
    expect(buildEchoText({ key: "X", details: `${APP.slice(0, -7)}\nExtra.</span>`, buffs: [] }, EN, JA).text.details).toBeUndefined();
  });

  it("matches hand-written buff text by its values", () => {
    const built = buildEchoText(
      { key: "SentryConstruct", details: APP, buffs: [{ key: "Bonus", details: 'Gains <span class="param">12.00%</span> Glacio DMG Bonus.' }, { key: "Reworded", details: "Freezes." }] },
      EN,
      JA,
    );
    expect(built.text.buffs).toEqual({ Bonus: '凝縮ダメージが<span class="param">12.00%</span>アップ。' });
    expect(built.unmatched).toEqual(["SentryConstruct: Reworded"]);
  });
});

describe("app English with rank 5 values only (#783 PR 3d)", () => {
  it("accepts a paragraph whose values are the game's rank 5 values", () => {
    const app = APP.replace(RANKS, '<span class="param">405.00%</span>');
    expect(buildEchoText({ key: "X", details: app, buffs: [] }, EN, JA).text.details).toContain(RANKS);
    expect(buildEchoText({ key: "X", details: app.replace("405.00%", "360.00%"), buffs: [] }, EN, JA).text.details).toBeUndefined();
  });
});

describe("the other language's wording (#783 PR 3d)", () => {
  it("allows other paragraph breaks and extra hit counts, as long as every skill value is there", () => {
    const ja = detail("405.00%の凝縮ダメージを1ヒット与える。<br>凝縮ダメージが12.00%アップ。<br>補足。<br>クールタイム：25秒");
    expect(buildEchoText({ key: "X", details: APP, buffs: [] }, EN, ja).text.details).toContain("1ヒット");
    const missing = detail("凝縮ダメージを与える。<br>凝縮ダメージが12.00%アップ。<br>クールタイム：25秒");
    expect(buildEchoText({ key: "X", details: APP, buffs: [] }, EN, missing).text.details).toBeUndefined();
  });
});

describe("echo skill text from the game (#801)", () => {
  it("keeps a value's flat part in every rank (\"32.00%+64\")", () => {
    const flat = { Skill: { DescriptionEx: "Dealing 32.00%+64 Glacio DMG.<br>CD: 8s", LevelDescStrArray: ["20.00%+40", "23.00%+46", "26.00%+52", "29.00%+58", "32.00%+64"].map((v) => ({ ArrayString: [v, "8"] })) } };
    expect(echoSkillText(flat)).toContain('<span class="param">20.00%+40/23.00%+46/26.00%+52/29.00%+58/32.00%+64</span> Glacio DMG');
  });

  it("drops the game's own rich text tags, keeping their text", () => {
    const tagged = detail("Dealing 405.00% <color=#ffd12f>Glacio DMG</color> and <SapTag=3>Frazzle</SapTag>.<br>Gains 12.00% Glacio DMG Bonus.<br>CD: 25s.");
    const built = echoSkillText(tagged)!;
    expect(built).toContain("Glacio DMG and Frazzle.");
    expect(built).not.toMatch(/color|SapTag/);
  });
});
