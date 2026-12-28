/**
 * Guards for the app's own text (#784, ADR 0069): converted components have
 * no hard-coded English, every key they use exists, and every language has
 * exactly the English messages, with the same placeholders. Each #784 PR adds
 * its components to CONVERTED.
 */
import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { CONTENT_LANGUAGES } from "../../src/i18n/contentLanguage";

const ROOT = path.resolve(__dirname, "../..");
const UI = path.join(ROOT, "src/i18n/ui");

const CONVERTED = [
  "src/components/navigation/CalculatorMobileSubNav.vue",
  "src/components/navigation/CalculatorSubNav.vue",
  "src/components/navigation/InventoryMobileSubNav.vue",
  "src/components/navigation/InventorySubNav.vue",
  "src/components/navigation/Nav.vue",
  "src/components/navigation/NavBottomBar.vue",
  "src/components/navigation/NavIcon.vue",
  "src/components/navigation/NavPhoneHeader.vue",
  "src/components/navigation/NavRail.vue",
  "src/components/navigation/NavSectionTabs.vue",
  "src/components/navigation/NavUtilityMenu.vue",
  "src/components/AppUpdateBanner.vue",
  "src/components/LanguageChooser.vue",
  "src/components/LanguageOptions.vue",
  "src/components/ThemeChooser.vue",
  "src/components/ThemeOptions.vue",
  "src/components/Settings.vue",
  "src/components/SettingsBackupRestore.vue",
  "src/components/SettingsDelete.vue",
  "src/components/SettingsExport.vue",
  "src/components/SettingsImport.vue",
  "src/components/SettingsLab.vue",
  "src/components/SettingsLabs.vue",
  "src/components/SettingsPreferences.vue",
  "src/components/SettingsWorkspace.vue",
  "src/pages/SettingsView.vue",
  // PR 2a: calculator shell, Character and Weapon screens.
  "src/components/Calculator.vue",
  "src/components/CalculatorBuildSelect.vue",
  "src/components/CalculatorCharacterBrowser.vue",
  "src/components/CalculatorCharacterBuff.vue",
  "src/components/CalculatorCharacterBuffs.vue",
  "src/components/CalculatorCharacterCard.vue",
  "src/components/CalculatorCharacterLevel.vue",
  "src/components/CalculatorCharacterSelect.vue",
  "src/components/CalculatorCharacterStance.vue",
  "src/components/CalculatorCommandBar.vue",
  "src/components/CalculatorManageBuilds.vue",
  "src/components/CalculatorResonanceChains.vue",
  "src/components/CalculatorResonanceChainsItem.vue",
  "src/components/CalculatorTalents.vue",
  "src/components/CalculatorWeaponBrowser.vue",
  "src/components/CalculatorWeaponCard.vue",
  "src/components/CalculatorWeapons.vue",
  "src/components/CalculatorWeaponsPassive.vue",
  "src/components/characterWorkspace/CalculatorCharacterWorkspace.vue",
  "src/components/characterWorkspace/WorkspaceBuffCard.vue",
  "src/components/characterWorkspace/WorkspaceBuffs.vue",
  "src/components/characterWorkspace/WorkspaceBuildMeta.vue",
  "src/components/characterWorkspace/WorkspaceCharacterBrowser.vue",
  "src/components/characterWorkspace/WorkspaceCharacterRow.vue",
  "src/components/characterWorkspace/WorkspaceForteDetailsModal.vue",
  "src/components/characterWorkspace/WorkspaceForteRail.vue",
  "src/components/characterWorkspace/WorkspaceLevelStepper.vue",
  "src/components/characterWorkspace/WorkspaceProgress.vue",
  "src/components/characterWorkspace/WorkspaceResonanceChain.vue",
  "src/components/characterWorkspace/WorkspaceSplitLayout.vue",
  "src/components/characterWorkspace/WorkspaceWeaponBrowser.vue",
  "src/components/characterWorkspace/WorkspaceWeaponPanel.vue",
  "src/components/characterWorkspace/WorkspaceWeaponPreview.vue",
  "src/components/CharacterBuildStatus.vue",
  // PR 2b: stats, damage results and their breakdowns.
  "src/components/CalculatorCommandSheet.vue",
  "src/components/CalculatorDamage.vue",
  "src/components/CalculatorDamageBreakdown.vue",
  "src/components/CalculatorDamageChart.vue",
  "src/components/CalculatorDamages.vue",
  "src/components/CalculatorLiveResultAttackGroup.vue",
  "src/components/CalculatorLiveResultAttackPin.vue",
  "src/components/CalculatorLiveResultAttacks.vue",
  "src/components/CalculatorLiveResultDetail.vue",
  "src/components/CalculatorLiveResultOverview.vue",
  "src/components/CalculatorLiveResultRotations.vue",
  "src/components/CalculatorLiveResultStatRow.vue",
  "src/components/CalculatorOptimizerDamageType.vue",
  "src/components/CalculatorStats.vue",
  "src/components/CalculatorStatsBreakdown.vue",
  "src/components/CalculatorStatsBreakdownV3.vue",
  "src/components/FrameDataNote.vue",
  // Echoes screen and the shared controls it uses (#784 PR 3a)
  "src/components/CalculatorEchoes.vue",
  "src/components/CalculatorEchoTile.vue",
  "src/components/CalculatorEchoCard.vue",
  "src/components/CalculatorEcho.vue",
  "src/components/CalculatorEchoEditPanel.vue",
  "src/components/EchoEditFields.vue",
  "src/components/EchoEditHeader.vue",
  "src/components/EchoSubstatSlider.vue",
  "src/components/EchoPickerDialog.vue",
  "src/components/EchoFavoriteButton.vue",
  "src/components/FavoriteHeartButton.vue",
  "src/components/EchoLockTrashActions.vue",
  "src/components/EchoStatusBadge.vue",
  "src/components/EchoCardSubstatList.vue",
  "src/components/EchoEquippedIndicator.vue",
  "src/components/CalculatorEchoesEmptyState.vue",
  "src/components/KitUntranslatedNote.vue",
  "src/components/CalculatorEchoSetBonusPanel.vue",
  "src/components/CalculatorEchoSetBonusSlot.vue",
  "src/components/CalculatorEchoSetPassive.vue",
  "src/components/CalculatorEchoesSetBonusOne.vue",
  "src/components/CalculatorEchoesSetBonusOnePiece.vue",
  "src/components/CalculatorEchoesSetBonusTwo.vue",
  "src/components/CalculatorMainEchoPanel.vue",
  "src/components/CalculatorMainEchoBuff.vue",
  "src/components/CalculatorEchoImporter.vue",
  "src/components/CalculatorEchoesBrowser.vue",
  "src/components/EchoCvRvRangeFilters.vue",
  "src/components/EchoRatingRangeFilters.vue",
  "src/components/AppModal.vue",
  "src/components/AppFilterPanel.vue",
  "src/components/AppRichSelect.vue",
  "src/components/PaginationControls.vue",
  "src/components/characterWorkspace/WorkspaceEchoesBrowser.vue",
  // Echo tools (#784 3b)
  "src/components/CalculatorEchoesPresets.vue",
  "src/components/CalculatorEchoesPresetsMenu.vue",
  "src/components/CalculatorSaveEchoesPreset.vue",
  "src/components/EchoCustomPreset.vue",
  "src/components/EchoPresetV3Card.vue",
  "src/components/CalculatorEchoesPresetsGuide.vue",
  "src/components/CalculatorEchoRatingGuide.vue",
  "src/components/EchoRatingWeightsEditor.vue",
  "src/components/CalculatorEchoInsightsPanel.vue",
  "src/components/EchoInsightsSubstatTable.vue",
  "src/components/EchoInsightsTryChange.vue",
  "src/components/EchoOddsDialog.vue",
  "src/components/TransducerDialog.vue",
  "src/components/TransducerEchoMaker.vue",
  "src/components/TransducerGoalPanel.vue",
  "src/components/TransducerInventoryEcho.vue",
  "src/components/TransducerRerollPanel.vue",
  "src/components/TransducerSaveStep.vue",
  "src/components/TransducerSubstat.vue",
  "src/components/EchoTuneOddsTab.vue",
  "src/components/EchoScoreOdds.vue",
  "src/components/EchoResourceCostTable.vue",
  "src/components/EchoDuplicateReviewList.vue",
  "src/components/TuningGoalEditor.vue",
  "src/components/CalculatorTeamBuffsWorkspace.vue",
  "src/components/teamBuffsWorkspace/TeamBuffsWorkspaceRow.vue",
  "src/components/teamBuffsWorkspace/TeamBuffsMyTeams.vue",
  "src/components/teamBuffsWorkspace/TeamBuffsRecommendedTeams.vue",
  "src/components/CalculatorPartyBuff.vue",
  "src/components/CalculatorPartyBuffs.vue",
  "src/components/CalculatorCustomBuffsWorkspace.vue",
  "src/components/CalculatorCustomBuffs.vue",
  "src/components/CalculatorRotations.vue",
  "src/components/CalculatorRotation.vue",
  "src/components/CalculatorRotationRow.vue",
  "src/components/CalculatorRotationAction.vue",
  "src/components/CalculatorRotationActionBuff.vue",
  "src/components/CalculatorRotationActionEditor.vue",
  "src/components/CalculatorRotationQuickAdd.vue",
  "src/components/ActionSuggestList.vue",
  "src/components/CalculatorRotationsPresetsModal.vue",
  "src/components/CalculatorRotationsImportModal.vue",
  "src/components/RotationActionEndEditor.vue",
  "src/components/RotationActionFramesChip.vue",
  "src/components/RotationFrameTiming.vue",
  "src/components/RotationDurationPanel.vue",
  "src/components/RotationEnemyStacksPanel.vue",
  "src/components/RotationTimelineChart.vue",
  "src/components/RotationShareBars.vue",
  "src/components/RotationChartReadout.vue",
  "src/components/CalculatorOptimizerResultRotationDamage.vue",
  "src/components/TeamRotations.vue",
  "src/components/TeamBuildStatus.vue",
  "src/components/TeamRotationTeamEditor.vue",
  "src/components/TeamRotationEnemySettings.vue",
  "src/components/TeamRotationSummary.vue",
  "src/components/TeamRotationSummaryHeader.vue",
  "src/components/TeamRotationDamages.vue",
  "src/components/TeamRotationLanesChart.vue",
  "src/components/TeamRotationsPresetsModal.vue",
  "src/components/TeamRotationsImportModal.vue",
  "src/components/TeamRotationImportRotation.vue",
  "src/components/TeamRotationActionEditor.vue",
  "src/components/TeamRotationAdvancedBuffs.vue",
  "src/components/TeamRotationAdvancedBuffRow.vue",
  "src/components/TeamRotationTimelineChart.vue",
  "src/components/TeamRotationCharacterTimelineChart.vue",
  "src/components/TeamRotationCumulativeDamageChart.vue",
  "src/components/TeamRotationDamageChart.vue",
  "src/components/TeamRotationDamageBar.vue",
  "src/components/Inventory.vue",
  "src/components/InventoryEchoesBrowser.vue",
  "src/components/InventoryEchoEdit.vue",
  "src/components/InventoryEchoTile.vue",
  "src/components/InventoryPresetsBrowser.vue",
  "src/components/EchoEquippedByOthers.vue",
  "src/components/AppBulkActionBar.vue",
  "src/components/AppOverflowMenu.vue",
  "src/components/CalculatorOptimizer.vue",
  "src/components/CalculatorOptimizerEchoSetPassive.vue",
  "src/components/CalculatorOptimizerMainEcho.vue",
  "src/components/CalculatorOptimizerMinStat.vue",
  "src/components/CalculatorOptimizerMinStats.vue",
  "src/components/CalculatorOptimizerResult.vue",
  "src/components/CalculatorOptimizerResultDamage.vue",
  "src/components/CalculatorOptimizerResultLoadoutEcho.vue",
  "src/components/CalculatorOptimizerResultRotationDamageItem.vue",
  "src/components/CalculatorOptimizerResultStats.vue",
  "src/components/CalculatorOptimizerSettings.vue",
  "src/components/CalculatorOptimizerTarget.vue",
  "src/components/OptimizerEquipButton.vue",
  "src/components/OptimizerStaleResultsAlert.vue",
  "src/components/OptimizerTargetStatDelta.vue",
  "src/components/AppDeltaPercent.vue",
  "src/components/optimizerWorkspace/CalculatorOptimizerWorkspace.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceBuffStatus.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceResultHighlights.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceResults.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceRunBar.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceRunning.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceSetup.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceSpotlight.vue",
  "src/components/optimizerWorkspace/OptimizerWorkspaceTarget.vue",
  // PR 7b: the Scanners page, the echo scanner and the build card importer. Debug mode's
  // views (EchoScannerTimings, EchoScannerResultDebug) stay English.
  "src/pages/ScannersView.vue",
  "src/components/EchoScannerCapture.vue",
  "src/components/EchoScannerGuide.vue",
  "src/components/EchoScannerModal.vue",
  "src/components/EchoScannerResultCard.vue",
  "src/components/EchoScannerSavedCard.vue",
  "src/components/CalculatorEchoParser.vue",
  // PR 7c: the Wavescan import in Settings.
  "src/components/SettingsWavescan.vue",
  "src/components/SettingsWavescanLoadout.vue",
  // PR 8a: enemy settings in both UIs, and small shared pieces.
  "src/components/CalculatorEnemy.vue",
  "src/components/CalculatorEnemyBrowser.vue",
  "src/components/EnemySettingsPanel.vue",
  "src/components/WorkspaceEnemyBrowser.vue",
  "src/components/ConfirmDialog.vue",
  "src/components/Toast.vue",
  "src/components/ToastContainer.vue",
  "src/pages/HomeView.vue",
  // PR 8b: the build card, its controls and the image itself.
  "src/components/CalculatorBuildCard.vue",
  "src/components/CalculatorBuildPreviewRow.vue",
  "src/components/CalculatorBuildCardImageAdjustPanel.vue",
  "src/components/CalculatorBuildCardPortraitUpload.vue",
  "src/components/buildCard/BuildCardArtPicker.vue",
  "src/components/buildCard/BuildCardBackdrop.vue",
  "src/components/buildCard/BuildCardEcho.vue",
  "src/components/buildCard/BuildCardForte.vue",
  "src/components/buildCard/BuildCardLayoutColumns.vue",
  "src/components/buildCard/BuildCardLayoutHero.vue",
  "src/components/buildCard/BuildCardLayoutIcon.vue",
  "src/components/buildCard/BuildCardLayoutShowcase.vue",
  "src/components/buildCard/BuildCardProfile.vue",
  "src/components/buildCard/BuildCardResonance.vue",
  "src/components/buildCard/BuildCardScore.vue",
  "src/components/buildCard/BuildCardSetPills.vue",
  "src/components/buildCard/BuildCardStars.vue",
  "src/components/buildCard/BuildCardStatList.vue",
  "src/components/buildCard/BuildCardWatermark.vue",
  "src/components/buildCard/BuildCardWeapon.vue",
  // PR 8c: the Info pages (the guides come later; the classic UI's single article stays English).
  "src/components/info/InfoOverview.vue",
  "src/components/info/InfoCvRv.vue",
  "src/components/info/InfoTuningOdds.vue",
  "src/components/info/InfoFormulas.vue",
  "src/components/info/InfoCredits.vue",
  // PR 8d: the Convene odds page.
  "src/pages/ConveneView.vue",
  "src/pages/TransducerView.vue",
  // Version 4.0 Defense Levels (#791, #827).
  "src/components/EnemyDefenseLevelControl.vue",
  "src/components/DefenseModifierBreakdown.vue",
  // The guides (#784): the hub, article page, drawer and their pieces, and the Optimizer Guide.
  "src/components/CalculatorOptimizerGuide.vue",
  "src/components/guides/GuideContent.vue",
  "src/components/guides/GuideDrawer.vue",
  "src/components/guides/GuideScreenshot.vue",
  "src/components/info/InfoGuides.vue",
  "src/components/info/InfoGuideArticle.vue",
];

/** Text that is the same in every language: names of other products. */
const SAME_IN_EVERY_LANGUAGE = new Set(["Discord", "GitHub", "wuwalab", "Wavescan", "WUTHERINGTOOLS.COM", "·", "&middot;", "&nbsp;", "…"]);

type Messages = { [key: string]: string | Messages };

function readArea(lang: string): Record<string, Messages> {
  const dir = path.join(UI, lang);
  return Object.fromEntries(
    fs
      .readdirSync(dir)
      .filter((file) => file.endsWith(".json"))
      .map((file) => [file.replace(/\.json$/, ""), JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"))]),
  );
}

function flatten(messages: Messages, prefix = ""): Record<string, string> {
  return Object.entries(messages).reduce<Record<string, string>>((flat, [key, value]) => {
    const id = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string" ? { ...flat, [id]: value } : { ...flat, ...flatten(value, id) };
  }, {});
}

const english = flatten(readArea("en"));
const placeholders = (message: string) => [...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/**
 * Text a template shows as written: text between tags, the common text
 * attributes, and string literals given to v-tooltip.
 */
function hardCodedText(source: string): string[] {
  const template = source.match(/<template>([\s\S]*)\n<\/template>/)?.[1] ?? "";
  const withoutComments = template.replace(/<!--[\s\S]*?-->/g, "");
  const found: string[] = [];
  for (const match of withoutComments.matchAll(/\s(?:title|placeholder|aria-label|alt|label|empty-label)="([^"]*)"/g)) {
    if (/\p{L}{2}/u.test(match[1]!)) found.push(match[1]!);
  }
  for (const match of withoutComments.matchAll(/\sv-tooltip="'([^']*)'"/g)) {
    if (/\p{L}{2}/u.test(match[1]!)) found.push(match[1]!);
  }
  // Attribute values can hold ">" and "<" (`a > 1`), so they're dropped before reading text.
  const textOnly = withoutComments.replace(/="[^"]*"/g, '=""');
  for (const match of textOnly.matchAll(/>([^<>]*)</g)) {
    const text = match[1]!.replace(/\{\{[\s\S]*?\}\}/g, "").trim();
    if (/\p{L}{2}/u.test(text) && !SAME_IN_EVERY_LANGUAGE.has(text)) found.push(text);
  }
  return found;
}

describe("app text coverage (#784)", () => {
  it.each(CONVERTED)("%s shows no hard-coded text", (file) => {
    expect(hardCodedText(fs.readFileSync(path.join(ROOT, file), "utf8"))).toEqual([]);
  });

  it.each(CONVERTED)("%s only uses keys that exist in English", (file) => {
    const source = fs.readFileSync(path.join(ROOT, file), "utf8");
    const keys = [...source.matchAll(/\b(?:t|uiText)\(\s*["']([\w.]+)["']/g)].map((m) => m[1]!);
    expect(keys.filter((key) => !(key in english))).toEqual([]);
  });

  it("never renders a message as HTML", () => {
    for (const file of CONVERTED) {
      expect(fs.readFileSync(path.join(ROOT, file), "utf8")).not.toMatch(/v-html="[^"]*\bt\(/);
    }
    for (const [key, message] of Object.entries(english)) {
      expect(message, key).not.toMatch(/<\/?[a-z][^>]*>/i);
    }
  });
});

describe.each(CONTENT_LANGUAGES.filter((lang) => lang.code !== "en").map((lang) => lang.code))("%s app text", (lang) => {
  const translated = flatten(readArea(lang));

  it("has exactly the English messages", () => {
    expect(Object.keys(translated).sort()).toEqual(Object.keys(english).sort());
  });

  it("keeps each message's placeholders and plural forms, and has no HTML", () => {
    for (const [key, message] of Object.entries(translated)) {
      expect(placeholders(message), key).toEqual(placeholders(english[key] ?? ""));
      expect(message.split(" | ").length, key).toBe((english[key] ?? "").split(" | ").length);
      expect(message.trim(), key).not.toBe("");
      expect(message, key).not.toMatch(/<\/?[a-z][^>]*>/i);
    }
  });
});
