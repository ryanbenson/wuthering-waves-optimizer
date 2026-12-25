// Game text and the app's own text in other languages (#783, #784; ADR 0068, 0069).
// Character names first; the language's names file loads only when chosen.

import { config, dataAttacks } from "./calculator/data/Augusta/data";

function visit(path: string, settings: object, activeCharacter?: string) {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem("settings", JSON.stringify(settings));
      win.localStorage.setItem("character", JSON.stringify({ activeCharacter, characters: { Carlotta: { level: "90" } } }));
    },
  });
}

function openPicker() {
  cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
  cy.get("[data-test-workspace-avatar]").first().click();
  cy.get("[data-test-character-browser-view='list']").click();
}

describe("Languages", () => {
  beforeEach(() => cy.viewport(1280, 800));

  it("offers a language in Preferences, and the choice survives a reload", () => {
    visit("/settings", { config: {}, labs: {} });
    cy.get('[data-test-settings-nav="preferences"]').click();
    // The browser asks for English here, so that's the first guess.
    cy.get("[data-test-content-language]").should("have.value", "en").select("ja");

    cy.reload();
    cy.get("[data-test-content-language]").should("have.value", "ja");
    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem("settings") ?? "{}").config.language).to.equal("ja");
    });
  });

  it("has a language button beside the theme button (desktop and phones)", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.get("[data-test-nav-language]").should("contain.text", "Language").click();
    cy.get('[data-test-language-chooser] [data-set-language="ja"]').click();
    cy.get('[data-test-language-chooser] [data-set-language="ja"]').should("have.attr", "aria-pressed", "true");
    cy.window().then((win) => {
      expect(JSON.parse(win.localStorage.getItem("settings") ?? "{}").config.language).to.equal("ja");
    });

    cy.viewport(390, 844);
    cy.get("[data-test-nav-bottom-more]").click();
    cy.get("[data-test-options-language]").should("contain.text", "日本語").click();
    cy.get('[data-test-options-language-panel] [data-set-language="de"]').click();
    cy.get("[data-test-options-language-back]").click();
    cy.get("[data-test-options-language]").should("contain.text", "Deutsch");
  });

  it("shows character names in the chosen language, and search finds either name", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    openPicker();
    cy.get("[data-test-character-browser-search]").type("カルロ", { force: true });
    cy.get("[data-test-character-browse-select]").should("have.length", 1).and("have.attr", "data-test-character-browse-select", "Carlotta");
    cy.contains("カルロッタ").should("exist");

    cy.get("[data-test-character-browser-search]").clear({ force: true }).type("carlo", { force: true });
    cy.get('[data-test-character-browse-select="Carlotta"]').should("exist");
    cy.get("[data-test-character-browser-close]").click({ force: true });
  });

  it("shows Carlotta's skills, sequences and inherent skills in the chosen language (PR 2)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");

    // Inherent skill from the game's data: translated. A hand-written buff: English.
    cy.get('[data-test-workspace-buff-card="InherentSkillFlawlessPurity"]').should("contain.text", "固有スキル: フローレス・ピュリティ");
    cy.get('[data-test-workspace-buff-card="Deconstruction"]')
      .should("contain.text", "Deconstruction")
      .find("[data-test-kit-untranslated] a")
      .should("have.length", 2);
    cy.get('[data-test-workspace-buff-card="InherentSkillFlawlessPurity"] [data-test-kit-untranslated]').should("not.exist");

    // The "Sequence Node N:" prefix is app text, in the same language (#784).
    cy.contains("h4", "共鳴チェーン 1： 散り際こそ美しく").should("exist");

    cy.get('[data-test-workspace-forte-details="skill"]').click();
    cy.get("dialog[open]").contains("h4", "共鳴スキル: バイオレンス・ロマン").should("be.visible");
  });

  it("stays English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    openPicker();
    cy.get("[data-test-character-browser-search]").type("Carlotta", { force: true });
    cy.get('[data-test-character-browse-select="Carlotta"]').should("exist");
    cy.contains("カルロッタ").should("not.exist");
    cy.get("[data-test-character-browser-close]").click({ force: true });
  });

  it("shows Carlotta's attack names in the chosen language, in the live result bar and its breakdown (PR 2b)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    // The target picker shows the Japanese name, and searching the English one still finds it.
    cy.get("[data-test-live-result-bar-settings-trigger]").click();
    cy.richSelect("[data-test-live-result-bar-settings] .app-rich-select__trigger", "Attack:skillAttacks|ChromaticSplendorDMG", {
      search: "Chromatic Splendor",
    });
    cy.get("[data-test-live-result-bar-label]").should("contain.text", "燦然たる意志ダメージ");
    cy.get("body").type("{esc}");

    cy.get("[data-test-live-result-bar-toggle]").click();
    cy.get("[data-test-live-result-detail-tab-attacks]").click();
    cy.get('[data-test-live-result-attack-row="skillAttacks|ChromaticSplendorDMG"]')
      .should("contain.text", "燦然たる意志ダメージ")
      // The row class stays the English name's slug, whatever the language.
      .and("have.class", "chromatic-splendor-dmg");
  });

  it("keeps attack names English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get("[data-test-live-result-bar-settings-trigger]").click();
    cy.richSelect("[data-test-live-result-bar-settings] .app-rich-select__trigger", "Attack:skillAttacks|ChromaticSplendorDMG", {
      search: "Chromatic Splendor",
    });
    cy.get("[data-test-live-result-bar-label]").should("contain.text", "Chromatic Splendor DMG");
  });

  it("shows the kit in English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-workspace-buff-card="InherentSkillFlawlessPurity"]').should("contain.text", "Inherent Skill: Flawless Purity");
    cy.contains("h4", "Sequence Node 1: Beauty Blazes Brightest Before It Fades").should("exist");
    cy.get("[data-test-kit-untranslated]").should("not.exist");
  });

  it("shows weapon, echo set and enemy names in the chosen language, and search finds the English (PR 3a)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");

    // Weapon: the picker shows Japanese and an English search still finds it.
    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get("[data-test-workspace-weapon-browse]").click();
    cy.get("[data-test-workspace-weapon-browser-search]").type("Static Mist", { force: true });
    cy.get("[data-test-workspace-weapon-browser-row='StaticMist']").should("contain.text", "不変の湖煙");
    cy.get("[data-test-workspace-weapon-browser-equip='StaticMist']").click({ force: true });
    cy.get("[data-test-workspace-weapon-equipped]").should("contain.text", "不変の湖煙");

    // Echo set: picked by its English name, shown in Japanese; "5 Set" is the app's text.
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get("[data-test-set-override-toggle]").scrollIntoView().contains("手動").click();
    cy.richSelect('[data-test-echo-set-bonus-slot="setBonusTwo"] [data-test-echo-set-bonus-picker]', "Freezing Frost 5 Set", {
      search: "Freezing Frost",
    });
    cy.get('[data-test-echo-set-bonus-slot="setBonusTwo"]').should("contain.text", "夜にこびり付く白霜");

    // Enemy: the browser and the chosen enemy.
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-workspace-browse-open]").click();
    cy.get("[data-test-enemy-browser-search]").type("Bell-Borne", { force: true });
    cy.get("[data-test-enemy-browser-list]").should("contain.text", "鳴鐘の亀");
    cy.get("[data-test-enemy-browser-choose='bellBorneGeochelone']").click({ force: true });
    cy.contains("鳴鐘の亀").should("exist");
  });

  it("keeps weapon names English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get("[data-test-workspace-weapon-browse]").click();
    cy.get("[data-test-workspace-weapon-browser-search]").type("Static Mist", { force: true });
    cy.get("[data-test-workspace-weapon-browser-row='StaticMist']").should("contain.text", "Static Mist");
  });

  it("shows echo names in the chosen language, and the picker search finds the English (PR 3b)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get('[data-test-echo-item="0"]').click();
    cy.get("[data-test-echo-edit-find]").click();
    cy.get("[data-test-echo-picker-search]").type("Sentry Construct", { force: true });
    cy.get('[data-test-echo-picker-option="SentryConstruct"]').should("contain.text", "ゼノコロッサス").click();
    cy.get('[data-test-echo-item="0"]').should("contain.text", "ゼノコロッサス");
  });

  it("keeps echo names English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get('[data-test-echo-item="0"]').click();
    cy.get("[data-test-echo-edit-find]").click();
    cy.get("[data-test-echo-picker-search]").type("Sentry Construct", { force: true });
    cy.get('[data-test-echo-picker-option="SentryConstruct"]').should("contain.text", "Sentry Construct");
  });

  it("shows weapon passive and echo set effect text in the chosen language (PR 3c)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");

    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get("[data-test-workspace-weapon-browse]").click();
    cy.get("[data-test-workspace-weapon-browser-search]").type("Static Mist", { force: true });
    cy.get("[data-test-workspace-weapon-browser-equip='StaticMist']").click({ force: true });
    cy.get('[data-test-weapon-passive="StaticMistEnergyRegen"]').should("contain.text", "共鳴効率").and("contain.text", "12.8%");
    cy.get("[data-test-workspace-weapon-passives]").should("contain.text", "侵食");

    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get("[data-test-set-override-toggle]").scrollIntoView().contains("手動").click();
    cy.richSelect('[data-test-echo-set-bonus-slot="setBonusOne"] [data-test-echo-set-bonus-picker]', "Freezing Frost 2 Set", {
      search: "Freezing Frost",
    });
    cy.get('[data-test-echo-set-passive="FreezingFrost2SetGlacio"]').should("contain.text", "凝縮ダメージ").and("contain.text", "10%");
  });

  it("keeps weapon passive text English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get("[data-test-workspace-weapon-browse]").click();
    cy.get("[data-test-workspace-weapon-browser-search]").type("Static Mist", { force: true });
    cy.get("[data-test-workspace-weapon-browser-equip='StaticMist']").click({ force: true });
    cy.get('[data-test-weapon-passive="StaticMistEnergyRegen"]').should("contain.text", "Increases Energy Regen");
    cy.get("[data-test-kit-untranslated]").should("not.exist");
  });

  it("shows the main echo's skill text in the chosen language (PR 3d)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get('[data-test-echo-item="0"]').click();
    cy.get("[data-test-echo-edit-find]").click();
    cy.get("[data-test-echo-picker-search]").type("Sentry Construct", { force: true });
    cy.get('[data-test-echo-picker-option="SentryConstruct"]').click();
    cy.get(".main-echo__details").first().should("contain.text", "凝縮ダメージ").and("contain.text", "225.00%/270.00%/315.00%/360.00%/405.00%");
  });

  it("shows team buff text in the chosen language, and English with English chosen (PR 3e)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="team"]').click();
    cy.selectTeamBuffsSlotCharacter(1, "Shorekeeper");
    cy.get("[data-test-team-buffs-hide-impossible]").uncheck();
    cy.get('[data-test-team-buffs-buff-row="OutroSkillBinaryButterfly"]').should("contain.text", "Outro").and("not.contain.text", "Binary Butterfly");
    cy.get('[data-test-team-buffs-buff-row="MoonlitClouds"]').should("not.contain.text", "Moonlit Clouds");

    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="team"]').click();
    cy.selectTeamBuffsSlotCharacter(1, "Shorekeeper");
    cy.get("[data-test-team-buffs-hide-impossible]").uncheck();
    cy.get('[data-test-team-buffs-buff-row="OutroSkillBinaryButterfly"]').should("contain.text", "Binary Butterfly");
    cy.get("[data-test-kit-untranslated]").should("not.exist");
  });

  it("shows a refreshed echo's skill text in English and the chosen language (#801)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get('[data-test-echo-item="0"]').click();
    cy.get("[data-test-echo-edit-find]").click();
    cy.get("[data-test-echo-picker-search]").type("Hecate", { force: true });
    cy.get('[data-test-echo-picker-option="Hecate"]').click();
    // Hecate's English was older than the game's ("extends"), so it didn't translate before.
    cy.get(".main-echo__details").first().should("contain.text", "冥月の侍女").and("contain.text", "25.33%/30.40%/35.46%/40.53%/45.59%");
  });

  it("shows the menus and Settings in the chosen language, with the machine translation note (#784)", () => {
    visit("/settings", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-nav-calculator]").should("contain.text", "計算機");
    cy.get('[data-test-settings-nav="preferences"]').should("contain.text", "環境設定");
    cy.contains("クラシックUIを使う").should("be.visible");
    cy.get("[data-test-ui-translation-note]").should("contain.text", "機械翻訳").find("a").should("have.length", 2);
    cy.get("html").should("have.attr", "lang", "ja");
  });

  it("shows the Character and Weapon screens in the chosen language (#784)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("contain.text", "すべて有効");
    cy.get("[data-test-workspace-forte-max-all]").should("contain.text", "すべて最大");
    cy.get("[data-test-workspace-rc-disable-all]").should("contain.text", "すべて無効");
    cy.get('[data-test-calculator-nav="weapon"]').click();
    cy.get("[data-test-workspace-weapon-browse]").should("contain.text", "武器を探す").click();
    cy.get("[data-test-workspace-weapon-browser-search]").should("have.attr", "placeholder", "武器を検索…");
  });

  it("shows the stats and results in the chosen language with the same numbers (#784)", () => {
    const stats = (language: string) => {
      // Start on Carlotta: right after a switch, the row still shows the previous character's ATK.
      visit("/", { config: { language }, labs: {} }, "Carlotta");
      cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
      cy.get("[data-test-live-result-bar-toggle]").click();
      return cy.get('[data-test-live-result-stat-row-key="totalAtk"]');
    };
    stats("en").should("contain.text", "ATK").find("td").eq(2).invoke("text").then((english) => {
      stats("ja").should("contain.text", "攻撃力").find("td").eq(2).should("have.text", english);
    });
    cy.get("[data-test-workspace-stat-bonus]").first().should("contain.text", "クリティカル").and("contain.text", "+1.2%");
    // The breakdown opens from the translated row, so its English id still works.
    cy.get('[data-test-live-result-stat-row-key="totalAtk"]').click();
    cy.get("[data-test-stat-split]").should("contain.text", "攻撃力").and("contain.text", "計算式");
    cy.get("[data-test-live-result-detail-tab-attacks]").should("contain.text", "攻撃");
  });

  it("shows the Echoes screen in the chosen language, and saves the same stat ids (#784 PR 3a)", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get("[data-test-echo-set-bonus-panel]").should("contain.text", "ソナタ効果");
    cy.get("[data-test-main-echo-panel]").should("contain.text", "メイン音骸");
    cy.get('[data-test-echo-item="0"]').click();
    cy.get("[data-test-echo-edit-find]").should("contain.text", "探す").click();
    cy.get("[data-test-echo-picker-search]").type("Sentry Construct", { force: true });
    cy.get('[data-test-echo-picker-option="SentryConstruct"]').should("contain.text", "コスト4").click();
    cy.richSelect('[data-test="echo-edit-main-stat"]', "CritRate");
    cy.get('[data-test="echo-edit-main-stat"]').should("contain.text", "クリティカル");
    cy.get("[data-test-echo-item-collapse]").click();
    cy.get('[data-test-echo-item="0"]').should("contain.text", "クリティカル").and("contain.text", "22%");
    // The stat is saved by its id, as in English.
    cy.window().then((win) => {
      const saved = Object.values(win.localStorage).join("");
      expect(saved).to.contain('"stat":"CritRate"');
      expect(saved).not.to.contain("クリティカル");
    });
  });

  it("shows Echo Insights, the Odds dialog and echo presets in the chosen language (#784 PR 3b)", () => {
    const echo = (subs: Array<[string, number]>) => ({
      echo: "BellBorneGeochelone",
      echoSet: "VoidThunder",
      type: 4,
      rank: "5",
      stat: "CritRate",
      ...Object.fromEntries(
        subs.flatMap(([type, value], i) => [
          [`echoSubStatsType${i + 1}`, type],
          [`echoSubStatsValue${i + 1}`, value],
        ]),
      ),
    });
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem(
          "settings",
          JSON.stringify({ config: { language: "ja" }, labs: {} }),
        );
        win.localStorage.setItem(
          "character",
          JSON.stringify({
            activeCharacter: "Brant",
            characters: {
              Brant: {
                echoes: {
                  0: echo([
                    ["CritRate", 8.1],
                    ["CritDMG", 16.2],
                    ["ATK", 8.6],
                    ["HP", 7.9],
                    ["DEF_FLAT", 50],
                  ]),
                },
              },
            },
          }),
        );
      },
    });
    cy.selectWorkspaceCharacter("Brant");
    cy.get('[data-test-calculator-nav="echoes"]').click();

    cy.get(".echoes-sidebar [data-test-echo-insights-panel]")
      .should("contain.text", "ビルドスコア")
      .and("contain.text", "音骸分析");
    cy.get(".echoes-sidebar [data-test-echo-insights-equipped-count]").should("contain.text", "音骸 1/5 装備中");

    cy.get('[data-test-echo-item-odds="0"]').click();
    cy.get("[data-test-echo-better-odds]").should("contain.text", "より良い音骸の確率");
    cy.get("[data-test-echo-score-percentile]").should("contain.text", "サブステータススコア").and("contain.text", "C 33%");
    cy.get('[data-test-echo-score-target="higher"]').should("contain.text", "より高いスコア").click();
    cy.get("[data-test-echo-better-odds]").should("contain.text", "新しい音骸の約13個に1個");
    cy.get("[data-test-echo-resource-cost]").first().should("contain.text", "チュナ").and("contain.text", "シェルコイン");
    cy.get("[data-test-echo-odds-close]").click();

    cy.get('[data-test="calculator-echoes-presets-menu"]').should("contain.text", "プリセット").click();
    cy.get("[data-test-echoes-presets-status]").should("contain.text", "未保存のビルド");
    cy.get("[data-test-echoes-presets-open]").should("contain.text", "すべてのプリセットを見る").click();
    cy.get("#modal-echoes-presets").should("contain.text", "音骸プリセット").and("contain.text", "理論派ビルド");
  });

  it("shows the Team Buffs screen in Japanese", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="team"]').click();

    cy.get("[data-test-my-teams-empty]").should("contain.text", "現在のチームを保存すると");
    cy.get("[data-test-team-buffs-workspace-reset]").should("contain.text", "すべてリセット");
    cy.get('[data-test-team-buffs-section="echo"]').should("contain.text", "音骸バフ");
    cy.get('[data-test-team-buffs-section="weapon"]').should("contain.text", "武器バフ");

    cy.selectTeamBuffsSlotCharacter(1, "Shorekeeper");
    cy.get("[data-test-current-team-unsaved]").should("contain.text", "未保存");
    cy.get("[data-test-current-team-save]").should("contain.text", "チームを保存");
  });

  it("shows Custom Buffs in Japanese, and finds a buff by its English name", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="customBuffs"]').click();

    cy.get("[data-test-custom-buffs-empty]").should("contain.text", "有効な上書きはありません");
    cy.get("[data-test-custom-buffs-workspace-reset]").should("contain.text", "すべてリセット");
    cy.get('[data-test-custom-buff="CritRate"]').type("10");
    cy.get("[data-test-custom-buffs-summary]").should("contain.text", "有効な上書き").and("contain.text", "クリティカル");

    cy.get("[data-test-custom-buffs-workspace-search]").type("Glacio Chafe");
    cy.get('[data-test-custom-buff="DamageAmplifyGlacioChafe"]').should("be.visible");
    cy.contains("結霜効果ダメージ深化").should("be.visible");
  });

  it("shows Team Rotations in Japanese", () => {
    visit("/teams", { config: { language: "ja" }, labs: {} });

    cy.get("[data-test-team-rotations-empty]").should("contain.text", "チームはまだありません");
    cy.get("[data-test-team-rotations-new]").should("contain.text", "新しいチーム").click();

    // A new team's name is a prefill in the language showing.
    cy.get("[data-test-team-rotation-editor]").should("contain.text", "キャラクター1");
    cy.get("[data-test-team-rotation-enemy-summary]").should("contain.text", "Lv.");
    cy.get("[data-test-team-rotation-back]").should("contain.text", "チーム一覧に戻る").click();
    cy.get("[data-test-team-rotations-summary]").should("contain.text", "全チームのまとめ");
    cy.contains("チーム1").should("be.visible");
  });

  it("shows Rotations in Japanese", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="rotations"]').click();

    cy.get("[data-test-rotations-empty-state]").should("contain.text", "ローテーションはまだありません");
    cy.get('[data-test-rotations-action="create"]').should("contain.text", "作成").click();

    // A new rotation's name is a prefill in the language showing.
    cy.get('[data-test-rotation-name-input="無題のローテーション"]').should("be.visible");
    cy.get('[data-test-rotation-action-add="無題のローテーション"]').should("contain.text", "アクションを追加").click();
    cy.get("[data-test-rotation-action-manage-buffs]").click();
    // The panel opens below the screen's scroll area, so scroll to it as a player would.
    cy.get("[data-test-team-rotation-advanced-buffs]")
      .scrollIntoView()
      .should("be.visible")
      .and("contain.text", "固有スキル: フローレス・ピュリティ")
      .and("contain.text", "散り際こそ美しく");
    cy.get("[data-test-rotation-quick-add]").should("contain.text", "アクションを1つ追加");
    cy.get("[data-test-rotation-detail-back]").should("contain.text", "ローテーション一覧に戻る");
  });

  it("shows the Optimizer in Japanese", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get("[data-test-workspace-buffs-enable-all]").should("be.visible");
    cy.get('[data-test-calculator-nav="optimizer"]').click();

    cy.get("[data-test-optimizer-workspace]").should("contain.text", "最適化ガイド");
    cy.get('[data-test-optimizer-workspace-check="sets"]').should("contain.text", "音骸セットを選ぶ");
    cy.get("[data-test-optimizer-workspace-optimize-btn]").should("contain.text", "最適化を実行");

    cy.get('[data-test-optimizer-workspace-echo-set="FrostyResolve"]').click();
    cy.get('[data-test-optimizer-workspace-check="sets"]').should("contain.text", "音骸セット1個");
    cy.get("[data-test-optimizer-workspace-add-echo]").click();
    cy.get('[data-test-optimizer-workspace-pick-echo="SentryConstruct"]').should("contain.text", "この音骸を使う").click({ force: true });
    cy.get("[data-test-optimizer-workspace-buffs-not-set]").should("contain.text", "未設定2個");
    cy.get('[data-test-optimizer-workspace-check="buffs"]').should("contain.text", "未設定のバフ2個");
  });

  it("shows the Inventory in Japanese", () => {
    // An empty inventory first: its "ways to fill it" cards.
    visit("/inventory", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-inventory-empty-state]").should("contain.text", "所持品は空です").and("contain.text", "画面を共有");

    const echo = {
      echoId: "ja-echo",
      echo: "BellBorneGeochelone",
      echoSet: "VoidThunder",
      rank: 5,
      stat: "CritRate",
      type: 4,
      echoSubStatsType1: "CritDMG",
      echoSubStatsValue1: 12.6,
    };
    cy.window().then((win) => win.localStorage.setItem("inventory", JSON.stringify({ echoes: [echo] })));
    cy.reload();
    cy.get("[data-test-find-duplicates]").should("contain.text", "重複を探す");
    cy.get("[data-test-echo-action-edit]").should("contain.text", "編集");
    cy.get('[data-test-echo-select="ja-echo"]').check();
    cy.get("[data-test-bulk-actions]").should("contain.text", "1件選択中");
    cy.get("[data-test-bulk-clear]").should("contain.text", "選択を解除");
  });

  it("shows the Scanners page and the echo scanner in Japanese", () => {
    visit("/scanners", { config: { language: "ja" }, labs: {} });
    cy.get("h1").should("contain.text", "音骸を手入力せずに取り込む");
    cy.get('[data-test-scanners-option="wavescan"]').should("contain.text", "最速");
    cy.get('[data-test-scanners-section="privacy"]').should("contain.text", "プライバシーポリシー");
    cy.get("[data-test-scanners-open-scanner]").should("contain.text", "スキャナーを開く").click();
    cy.location("pathname").should("eq", "/inventory");
    // The scanner opens on its guide the first time; "Got it" leads to the start screen.
    cy.get("dialog[open]").should("contain.text", "音骸のスキャン方法");
    cy.get("dialog[open]").contains("button", "わかった").click();
    cy.get("dialog[open]").should("contain.text", "ゲームから音骸をスキャン").and("contain.text", "画面を共有（ライブ）");
  });

  it("shows the Wavescan import in Japanese", () => {
    visit("/settings?section=wavescan", { config: { language: "ja" }, labs: {} });
    const row = {
      scanId: "scan-1",
      echo: "ReminiscenceSuhsintheInevitable",
      echoSet: "HeartofSwornVigil",
      cost: 4,
      rank: 5,
      level: 25,
      stat: "CritDMG",
      substats: [{ type: "CritRate", value: 7.5 }],
      equippedBy: "Carlotta",
    };
    cy.get("[data-test-wavescan-paste]").type(JSON.stringify({ format: "WutheringToolsScan", version: 1, echoes: [row] }), {
      delay: 0,
      parseSpecialCharSequences: false,
    });
    cy.get("[data-test-wavescan-paste-button]").should("contain.text", "貼り付けたデータを読み込む").click();
    cy.get("[data-test-wavescan-echoes]").should("contain.text", "取り込める音骸").and("contain.text", "所持品に追加");
    cy.get("[data-test-wavescan-loadouts]").should("contain.text", "装備中の音骸");
    cy.get("[data-test-wavescan-loadout-slot-label]").first().should("contain.text", "メイン音骸");
    cy.get("[data-test-wavescan-import-echoes]").should("contain.text", "音骸を取り込む");
  });

  it("shows the enemy settings in Japanese", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="enemy"]').click();
    cy.get("[data-test-enemy-workspace-reset]").should("contain.text", "すべてリセット");
    cy.get("[data-test-enemy-workspace-status]").should("contain.text", "異常効果");
    cy.get("[data-test-enemy-workspace-type]").should("contain.text", "巨浪級").and("contain.text", "津波級");
    cy.get("[data-test-enemy-workspace-browse-open]").should("contain.text", "敵を探す").click();
    cy.get("dialog[open]").should("contain.text", "敵を選ぶ");
  });

  it("shows the build card in Japanese", () => {
    visit("/", { config: { language: "ja" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="buildCard"]').click();
    cy.get("[data-test-build-card-download]").should("contain.text", "ダウンロード");
    cy.get('[data-test-build-card-layout-option="hero"]').should("contain.text", "ヒーロー");
    cy.get("[data-test-build-card-name]").should("contain.text", "カルロッタ");
    cy.get(".build-card-forte__label").first().should("have.text", "通常");
    cy.get("[data-test-build-card]").should("contain.text", "武器が選ばれていません").and("contain.text", "Lv.90");
  });

  it("shows the build card's numbers in German style (#825)", () => {
    cy.visit("/");
    cy.importCharacterData(config);
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: { language: "de" }, labs: {} }));
      },
    });
    cy.get('[data-test-workspace-avatar="Augusta"]').should("exist");
    cy.get('[data-test-calculator-nav="buildCard"]').click();
    // English: 2,515 ATK, 16,175 HP and 88.8% Crit. Rate.
    cy.get("[data-test-build-card]")
      .should("contain.text", "2.515")
      .and("contain.text", "16.175")
      .and("contain.text", "88,8%")
      .invoke("text")
      .should("not.match", /\d\.\d%/);
  });

  it("shows damage and its hover formula in German style (#841)", () => {
    cy.visit("/");
    cy.importCharacterData(config);
    cy.visit("/", {
      onBeforeLoad(win) {
        win.localStorage.setItem("settings", JSON.stringify({ config: { language: "de", useClassicUi: true }, labs: {} }));
      },
    });
    const { selector, values } = dataAttacks.find(({ values }) => Number(values[1]) >= 1000)!;
    const german = (text: string) => Number(text).toLocaleString("de-DE");
    cy.get(`.results ${selector}`).should("contain.text", german(values[1]));
    cy.get(`.results ${selector} td`).eq(1).trigger("mouseenter");
    cy.get(".v-popper__popper--shown strong").first().invoke("text").should("match", /^\d{1,3}(\.\d{3})*$/);
  });

  it("shows the Info pages in Japanese", () => {
    visit("/info", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-overview-calculator]").should("contain.text", "計算機を開く");
    cy.get("[data-test-overview-more]").should("contain.text", "ほかの機能");
    cy.visit("/info/cv-echo-rating");
    cy.get("[data-test-cv-scorer]").should("contain.text", "クリティカル値（CV）").and("contain.text", "共鳴効率");
    cy.visit("/info/tuning-odds");
    cy.get("[data-test-tuning-planner]").should("contain.text", "調律プランナー").and("contain.text", "クリティカル");
    cy.visit("/info/formulas");
    cy.get("[data-test-info-formulas]").should("contain.text", "総攻撃力");
    cy.visit("/info/credits");
    cy.get("[data-test-info-credits]").should("contain.text", "開発者");
  });

  it("shows the Convene odds page in Japanese", () => {
    visit("/convene", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-convene-intro]").should("contain.text", "ガチャの確率");
    cy.get("[data-test-convene-method]").should("contain.text", "確率の計算方法");
    cy.get("[data-test-convene-astrite]").clear().type("16000");
    cy.contains("目標に届く確率").should("be.visible");
    cy.contains("各段階の確率").should("be.visible");
  });

  it("shows the guides in Japanese", () => {
    visit("/info/guides", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-guides-hub]").should("contain.text", "はじめての方はこの3つから");
    cy.get('[data-test-guides-category="optimize"]').should("contain.text", "最適化");
    cy.get("[data-test-guides-search]").type("ワーカー");
    cy.get("[data-test-guides-result]").should("have.length.at.least", 1);
    cy.get("[data-test-guides-search]").clear().type("minimum stats");
    cy.get("[data-test-guides-result]").should("have.length.at.least", 1);

    visit("/info/guides/best-loadout", { config: { language: "ja" }, labs: {} });
    cy.get("[data-test-guide-article]").should("contain.text", "最適な組み合わせを探す");
    cy.get("[data-test-guide-all]").should("contain.text", "ガイド一覧に戻る");
    cy.title().should("contain", "Find your best loadout");
  });

  it("keeps the Echoes screen English with English chosen", () => {
    visit("/", { config: { language: "en" }, labs: {} });
    cy.selectWorkspaceCharacter("Carlotta");
    cy.get('[data-test-calculator-nav="echoes"]').click();
    cy.get("[data-test-echo-set-bonus-panel]").should("contain.text", "Set Bonuses");
    cy.get("[data-test-set-override-toggle]").should("contain.text", "Manual override");
    cy.get("[data-test-main-echo-panel]").should("contain.text", "Main Echo");
  });

  it("keeps the menus and Settings English with English chosen", () => {
    visit("/settings", { config: { language: "en" }, labs: {} });
    cy.get("[data-test-nav-calculator]").should("contain.text", "Calculator");
    cy.get('[data-test-settings-nav="preferences"]').should("contain.text", "Preferences");

    visit("/settings", { config: { language: "en" }, labs: {} });
    cy.get('[data-test-settings-nav="preferences"]').should("contain.text", "Preferences");
    cy.get("[data-test-content-language-pref]").should("be.visible");
    cy.get("[data-test-ui-translation-note]").should("not.exist");
  });
});
