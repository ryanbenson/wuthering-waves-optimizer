<template>
  <div class="flex flex-col gap-4">
    <p class="text-sm opacity-70 max-w-xl">
      {{ t("wavescan.intro") }}
    </p>

    <div class="bg-base-200 rounded-xl p-4 flex flex-col gap-3">
      <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
        {{ t("wavescan.data") }}
      </div>
      <p class="text-sm opacity-70">{{ t("wavescan.upload") }}</p>
      <input
        type="file"
        accept=".json,application/json"
        class="file-input file-input-bordered file-input-sm max-w-sm"
        @change="handleFileChange"
        data-test-wavescan-file-input />
      <p class="text-sm opacity-70">{{ t("wavescan.paste") }}</p>
      <textarea
        v-model="pastedText"
        class="textarea textarea-bordered text-xs font-mono max-w-xl"
        rows="4"
        placeholder='{ "format": "WutheringToolsScan", ... }'
        data-test-wavescan-paste></textarea>
      <button
        class="btn btn-sm btn-primary self-start"
        :disabled="!pastedText.trim()"
        @click="handlePaste"
        data-test-wavescan-paste-button>
        {{ t("wavescan.readPasted") }}
      </button>
      <p v-if="parseError" class="text-sm text-error" data-test-wavescan-error>
        {{ parseError }}
      </p>
      <p v-else-if="meta" class="text-xs opacity-60" data-test-wavescan-meta>
        <template v-if="scannedAtLabel">{{ t("wavescan.scannedAt", { date: scannedAtLabel }) }}</template>
        <template v-if="meta.scannerVersion">
          · {{ t("wavescan.version", { version: meta.scannerVersion }) }}
        </template>
      </p>
    </div>

    <div
      v-if="mapped"
      class="bg-base-200 rounded-xl p-4 flex flex-col gap-3"
      data-test-wavescan-echoes>
      <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
        {{ t("wavescan.echoes") }}
      </div>
      <p class="text-sm">
        <template v-for="(part, i) in readyParts" :key="i"><span v-if="part.slot" class="font-bold">{{ formatInt(mapped.echoes.length) }}</span><template v-else>{{ part.text }}</template></template>
        <span v-if="mapped.skipped.length" class="text-warning">
          {{ t("wavescan.skipped", { n: formatInt(mapped.skipped.length) }, mapped.skipped.length) }}
        </span>
      </p>

      <details
        v-if="mapped.skipped.length"
        class="text-sm"
        data-test-wavescan-skipped>
        <summary class="cursor-pointer opacity-70">{{ t("wavescan.showSkipped") }}</summary>
        <ul class="mt-2 flex flex-col gap-1 opacity-80">
          <li v-for="skip in mapped.skipped" :key="skip.position">
            #{{ skip.position }}<template v-if="skip.echo"> ({{ skip.echo }})</template>:
            {{ skip.reason }}
          </li>
        </ul>
      </details>

      <div class="flex flex-col gap-2" role="radiogroup" :aria-label="t('wavescan.mode')">
        <label class="flex items-start gap-3 cursor-pointer">
          <input
            v-model="mode"
            type="radio"
            value="append"
            class="radio radio-primary radio-sm mt-0.5"
            data-test-wavescan-mode-append />
          <span class="flex flex-col">
            <span class="font-bold text-sm">{{ t("wavescan.append") }}</span>
            <span class="text-xs opacity-70">
              {{ t("wavescan.appendBody") }}
            </span>
          </span>
        </label>
        <label class="flex items-start gap-3 cursor-pointer">
          <input
            v-model="mode"
            type="radio"
            value="replace"
            class="radio radio-error radio-sm mt-0.5"
            data-test-wavescan-mode-replace />
          <span class="flex flex-col">
            <span class="font-bold text-sm">{{ t("wavescan.replace") }}</span>
            <span class="text-xs opacity-70">
              {{ t("wavescan.replaceBody") }}
            </span>
          </span>
        </label>
      </div>

      <div
        v-if="loadoutCards.length || unmatchedText"
        class="flex flex-col gap-3 pt-2"
        data-test-wavescan-loadouts>
        <div class="flex flex-col gap-1">
          <div class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
            {{ t("wavescan.equipped") }}
          </div>
          <p class="text-sm opacity-70 max-w-2xl">
            <template v-for="(part, i) in equippedParts" :key="i"><strong v-if="part.slot" class="text-warning">{{ t("wavescan.slotOneMain") }}</strong><template v-else>{{ part.text }}</template></template>
          </p>
        </div>

        <div
          v-if="loadoutCards.length"
          class="flex flex-col gap-2"
          role="radiogroup"
          :aria-label="t('wavescan.saveTo')">
          <span class="text-sm font-semibold">{{ t("wavescan.saveTo") }}</span>
          <label class="flex items-start gap-3 cursor-pointer">
            <input
              v-model="buildTarget"
              type="radio"
              value="active"
              class="radio radio-primary radio-sm mt-0.5"
              data-test-wavescan-build-active />
            <span class="flex flex-col">
              <span class="font-bold text-sm">{{ t("wavescan.activeBuild") }}</span>
              <span class="text-xs opacity-70">
                {{ t("wavescan.activeBuildBody") }}
              </span>
            </span>
          </label>
          <label class="flex items-start gap-3 cursor-pointer">
            <input
              v-model="buildTarget"
              type="radio"
              value="new"
              class="radio radio-primary radio-sm mt-0.5"
              data-test-wavescan-build-new />
            <span class="flex flex-col">
              <span class="font-bold text-sm">{{ t("wavescan.newBuild", { name: newBuildBaseName }) }}</span>
              <span class="text-xs opacity-70">
                {{ t("wavescan.newBuildBody") }}
              </span>
            </span>
          </label>
        </div>

        <div
          v-if="replaceLossesText"
          role="note"
          class="alert alert-warning text-sm"
          data-test-wavescan-replace-losses>
          <span>
            <template v-for="(part, i) in lossesParts" :key="i"><strong v-if="part.slot === 'strong'">{{ t("wavescan.losses.strong") }}</strong><template v-else-if="part.slot === 'losses'">{{ replaceLossesText }}</template><template v-else>{{ part.text }}</template></template>
          </span>
        </div>

        <p v-if="unmatchedText" class="text-sm text-warning" data-test-wavescan-unmatched>
          {{ t("wavescan.unmatched", { items: unmatchedText }) }}
        </p>

        <SettingsWavescanLoadout
          v-for="card in loadoutCards"
          :key="card.wearer"
          :title="card.title"
          :portrait="card.portrait"
          :is-new="card.isNew"
          :tiles="card.tiles"
          :included="card.included"
          :toggle-label="mode === 'append' ? t('wavescan.useLoadout') : t('wavescan.equipOnImport')"
          :toggle-disabled="card.toggleDisabled"
          :current="card.current"
          :rover-options="card.roverOptions"
          :rover-value="card.roverValue"
          :notes="card.notes"
          @reorder="(from, to) => reorderLoadout(card.wearer, from, to)"
          @update:included="(value) => setLoadoutIncluded(card.wearer, value)"
          @update:rover="(value) => setLoadoutRover(card.wearer, value)" />
      </div>

      <p v-if="importBlockedReason" class="text-sm text-error" data-test-wavescan-blocked>
        {{ importBlockedReason }}
      </p>
      <button
        class="btn btn-sm self-start"
        :class="mode === 'replace' ? 'btn-error' : 'btn-primary'"
        :disabled="
          isImporting ||
          Boolean(importBlockedReason) ||
          (!mapped.echoes.length && mode === 'append')
        "
        @click="handleImportEchoes"
        data-test-wavescan-import-echoes>
        {{ mode === "replace" ? t("wavescan.replaceEchoes") : t("inventory.import") }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatInt } from "../i18n/formatNumber";
import { messageParts } from "../i18n/ui/messageParts";
import { listText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
/**
 * Import of a Wavescan export, uploaded as a file or pasted as text. Parsing,
 * validation and the append/replace plan live in src/wavescan/ (pure);
 * this panel only reads the file, asks how to apply it, and applies it.
 * See docs/wavescan-import.md and ADR 0038.
 */
import { computed, ref } from "vue";
import SettingsWavescanLoadout from "./SettingsWavescanLoadout.vue";
import { useInventoryStore } from "../stores/inventory";
import { useConfirm } from "../composables/useConfirm";
import { useEchoInventory } from "../composables/useEchoInventory";
import { useEchoSkin } from "../composables/useEchoSkin";
import { useToast } from "../composables/useToast";
import { pluralEchoes, useWavescanLoadouts } from "../composables/useWavescanLoadouts";
import { parseWavescanFile, type WavescanMeta } from "../wavescan/format";
import {
  mapWavescanEchoes,
  type WavescanEchoMapResult,
  type WavescanImportMode,
} from "../wavescan/echoes";

const { t } = useUiText();

const inventoryStore = useInventoryStore();
const { confirm } = useConfirm();
const { removeEchoesFully } = useEchoInventory();
const { setInventoryEchoSkin } = useEchoSkin();
const { showToast } = useToast();

const parseError = ref<string | null>(null);
const meta = ref<WavescanMeta | null>(null);
const mapped = ref<WavescanEchoMapResult | null>(null);
const mode = ref<WavescanImportMode>("append");
const isImporting = ref(false);
const pastedText = ref("");

const {
  buildTarget,
  importPlan,
  loadoutCards,
  importBlockedReason,
  unmatchedText,
  replaceLossesText,
  newBuildBaseName,
  initLoadouts,
  reorderLoadout,
  setLoadoutIncluded,
  setLoadoutRover,
  snapshotLoadoutWrites,
  applyLoadoutWrites,
} = useWavescanLoadouts({ mapped, meta, mode });

const scannedAtLabel = computed(() => {
  const scannedAt = meta.value?.scannedAt;
  if (!scannedAt) return null;
  const date = new Date(scannedAt);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString();
});

function reset() {
  parseError.value = null;
  meta.value = null;
  mapped.value = null;
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

async function handleFileChange(event: Event) {
  reset();
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  let raw: string;
  try {
    raw = await readFileAsText(file);
  } catch {
    parseError.value = t("wavescan.readError");
    return;
  }
  loadRaw(raw);
}

function handlePaste() {
  reset();
  loadRaw(pastedText.value);
}

function loadRaw(raw: string) {
  const result = parseWavescanFile(raw);
  if (!result.ok) {
    parseError.value = result.error;
    return;
  }
  meta.value = result.file.meta ?? {};
  mapped.value = mapWavescanEchoes(
    result.file.echoes ?? [],
    inventoryStore.echoes.map((echo: { echoId: string }) => echo.echoId),
  );
  initLoadouts();
}

function pluralCharacters(count: number) {
  return t("wavescan.characterCount", { n: formatInt(count) }, count);
}

const readyParts = computed(() =>
  messageParts((values) => t("wavescan.ready", values, mapped.value?.echoes.length ?? 0), ["n"]),
);
const equippedParts = computed(() => messageParts((values) => t("wavescan.equippedBody", values), ["main"]));
const lossesParts = computed(() => messageParts((values) => t("wavescan.losses.body", values), ["strong", "losses"]));

async function handleImportEchoes() {
  if (!mapped.value || isImporting.value) return;

  const plan = importPlan.value;
  if (!plan || importBlockedReason.value) return;
  const writes = snapshotLoadoutWrites();

  if (mode.value === "replace") {
    const items = [
      t("wavescan.confirm.remove", { echoes: pluralEchoes(plan.toRemoveIds.length) }),
      t("wavescan.confirm.add", { echoes: pluralEchoes(plan.toAdd.length) }),
    ];
    if (plan.keptLockedCount) {
      items.push(t("wavescan.confirm.keep", { echoes: pluralEchoes(plan.keptLockedCount) }));
    }
    if (writes.length) {
      items.push(t("wavescan.confirm.equip", { characters: pluralCharacters(writes.length) }));
    }
    const confirmed = await confirm(
      t("wavescan.confirm.body"),
      {
        title: t("wavescan.confirm.title"),
        items,
        confirmLabel: t("wavescan.replaceEchoes"),
        variant: "error",
      },
    );
    if (!confirmed) return;
  }

  isImporting.value = true;
  try {
    if (plan.toRemoveIds.length) {
      await removeEchoesFully(plan.toRemoveIds);
    }
    for (const echo of plan.toAdd) {
      await inventoryStore.saveEcho(echo);
    }
    // Before equipping, so a main echo's buff settings follow its skin.
    for (const { echoId, echo } of plan.skinUpdates) {
      setInventoryEchoSkin(echoId, echo);
    }
    applyLoadoutWrites(writes);
    const parts = [t("wavescan.done.imported", { echoes: pluralEchoes(plan.toAdd.length) })];
    if (plan.alreadyOwnedCount) {
      parts.push(t("wavescan.done.owned", { n: formatInt(plan.alreadyOwnedCount) }));
    }
    if (plan.skinUpdates.length) {
      parts.push(t("wavescan.done.skins", { n: formatInt(plan.skinUpdates.length) }));
    }
    if (plan.toRemoveIds.length) {
      parts.push(t("wavescan.done.removed", { n: formatInt(plan.toRemoveIds.length) }));
    }
    if (writes.length) {
      parts.push(t("wavescan.done.equipped", { characters: pluralCharacters(writes.length) }));
    }
    showToast(t("wavescan.done.toast", { parts: listText(parts) }), "success");
  } catch (e) {
    showToast(t("wavescan.failed", { error: String(e) }), "error");
  } finally {
    isImporting.value = false;
  }
}
</script>
