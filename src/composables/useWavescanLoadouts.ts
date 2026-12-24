import { switchMainEchoSkin } from "../echoes/phantomSkins";
import { characterDisplayName, echoDisplayName } from "../i18n/displayNames";
/**
 * Review state and apply step for the loadouts in a Wavescan export
 * (`equippedBy`). The grouping and helpers are pure (src/wavescan/loadouts.ts);
 * this composable joins them with the stores for SettingsWavescan.vue.
 * See docs/wavescan-import.md.
 */
import { computed, ref, watch, type Ref } from "vue";
import { isPlayerCharacterKey } from "@wutheringtools/scanner-core/equippedBy";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import {
  allCharactersList,
  characterPortraitUrl,
} from "../characters/characters";
import { getEchoData, mainEchoesData } from "../echoes";
import { echoSetImageMap, echoSetLabelMap } from "../echoes/stats";
import { setDisplayName } from "../i18n/displayNames";
import { contentLanguage } from "../i18n/contentLanguage";
import { formatInt } from "../i18n/formatNumber";
import { uiText } from "../i18n/ui";
import { echoStatText, listText } from "../i18n/ui/labels";
import type { WavescanMeta } from "../wavescan/format";
import {
  planWavescanEchoImport,
  type WavescanEchoImportPlan,
  type WavescanEchoMapResult,
  type WavescanImportMode,
  type WavescanInventoryEcho,
} from "../wavescan/echoes";
import {
  defaultRoverKey,
  findEquippedElsewhere,
  groupWavescanLoadouts,
  isSameLoadout,
  LOADOUT_SLOTS,
  MAX_LOADOUT_COST,
  moveLoadoutEcho,
  nextBuildName,
  padLoadout,
  type WavescanLoadoutGroup,
} from "../wavescan/loadouts";
import type {
  WavescanLoadoutNote,
  WavescanLoadoutTile,
} from "../components/SettingsWavescanLoadout.vue";

export type WavescanBuildTarget = "active" | "new";

type LoadoutState = {
  /** Mapped echo ids in the order the user wants them, slot 1 first. */
  order: string[];
  /** null = the default for the current mode. */
  included: boolean | null;
  rover: string | null;
  /** The user has reordered, so the main echo is no longer a guess. */
  touched: boolean;
};

export type WavescanLoadoutCard = {
  wearer: string;
  group: WavescanLoadoutGroup;
  characterKey: string | null;
  title: string;
  portrait: string | null;
  isNew: boolean;
  /** Inventory ids to equip, slot 1 first. */
  finalIds: string[];
  /** The scanned echo in slot 1, for `mainEcho`. */
  mainEcho: WavescanInventoryEcho | null;
  tiles: WavescanLoadoutTile[];
  included: boolean;
  toggleDisabled: boolean;
  current: { id: string; name: string; image: string | null }[] | null;
  roverOptions: { value: string; label: string }[] | null;
  roverValue: string | null;
  notes: WavescanLoadoutNote[];
};

export type WavescanLoadoutWrite = {
  characterKey: string;
  echoIds: (string | null)[];
  mainEcho: { echo: string; rank: number } | null;
};

const characterKeys = allCharactersList.map((character) => character.key);
const roverKeys = characterKeys.filter(isPlayerCharacterKey);

/** "1 echo", "3 echoes", in the language showing (#784). */
export function pluralEchoes(count: number) {
  return uiText("wavescan.echoCount", { n: formatInt(count) }, count);
}

function echoLabel(echoKey: string | undefined | null) {
  // In the chosen language (#783).
  return (echoKey && mainEchoesData[echoKey]?.name && echoDisplayName(echoKey, mainEchoesData[echoKey]!.name)) || echoKey || uiText("echoes.duplicates.unknownEcho");
}

/** A loadout's block reason in the language showing. */
function blockedText(group: WavescanLoadoutGroup) {
  if (group.blocked?.kind === "slots") {
    return uiText("wavescan.blocked.slots", { n: formatInt(group.blocked.count), max: formatInt(LOADOUT_SLOTS) });
  }
  if (group.blocked?.kind === "cost") {
    return uiText("wavescan.blocked.cost", { total: formatInt(group.blocked.total), max: formatInt(MAX_LOADOUT_COST) });
  }
  return group.blockedReason ?? "";
}

function echoImage(echoKey: string | undefined | null) {
  return (echoKey && getEchoData(echoKey)?.image) || null;
}

function joinNames(names: string[]) {
  if (names.length > 3) return uiText("wavescan.namesMore", { names: listText(names.slice(0, 3)), n: formatInt(names.length - 3) });
  if (contentLanguage() === "en") return names.join(", ").replace(/, ([^,]*)$/, " and $1");
  // Each language's own "and" (TS's lib here predates Intl.ListFormat).
  const { ListFormat } = Intl as unknown as { ListFormat: new (locale: string, options: { type: string }) => { format(items: string[]): string } };
  return new ListFormat(contentLanguage(), { type: "conjunction" }).format(names);
}

export function useWavescanLoadouts(options: {
  mapped: Ref<WavescanEchoMapResult | null>;
  meta: Ref<WavescanMeta | null>;
  mode: Ref<WavescanImportMode>;
}) {
  const { mapped, meta, mode } = options;
  const characterStore = useCharacterStore();
  const inventoryStore = useInventoryStore();

  const buildTarget = ref<WavescanBuildTarget>("active");
  const loadoutState = ref<Record<string, LoadoutState>>({});

  const loadoutPlan = computed(() =>
    mapped.value ? groupWavescanLoadouts(mapped.value, characterKeys) : null,
  );

  const importPlan = computed<WavescanEchoImportPlan | null>(() =>
    mapped.value
      ? planWavescanEchoImport(mapped.value.echoes, inventoryStore.echoes, mode.value)
      : null,
  );

  const scannedById = computed(
    () => new Map((mapped.value?.echoes ?? []).map((echo) => [echo.echoId, echo])),
  );

  /** Call after a new file is read. */
  function initLoadouts() {
    const ownedKeys = Object.keys(characterStore.characters ?? {});
    const next: Record<string, LoadoutState> = {};
    for (const group of loadoutPlan.value?.groups ?? []) {
      next[group.wearer] = {
        order: [...group.echoIds],
        included: null,
        rover: group.isPlayer
          ? defaultRoverKey(roverKeys, ownedKeys, characterStore.activeCharacter)
          : null,
        touched: false,
      };
    }
    loadoutState.value = next;
  }

  // Each mode has its own defaults (Add skips loadouts that already match).
  watch(mode, () => {
    for (const state of Object.values(loadoutState.value)) state.included = null;
  });

  function reorderLoadout(wearer: string, from: number, to: number) {
    const state = loadoutState.value[wearer];
    if (!state) return;
    state.order = moveLoadoutEcho(state.order, from, to);
    state.touched = true;
  }

  function setLoadoutIncluded(wearer: string, included: boolean) {
    const state = loadoutState.value[wearer];
    if (state) state.included = included;
  }

  function setLoadoutRover(wearer: string, rover: string | null) {
    const state = loadoutState.value[wearer];
    if (state) state.rover = rover;
  }

  const newBuildBaseName = computed(() => {
    const scannedAt = meta.value?.scannedAt ? new Date(meta.value.scannedAt) : null;
    const date = scannedAt && !Number.isNaN(scannedAt.getTime()) ? scannedAt : new Date();
    return `Wavescan ${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  });

  function characterSlotIds(characterKey: string): (string | null)[] {
    const echoes = characterStore.characters?.[characterKey]?.echoes ?? {};
    return padLoadout(
      Array.from({ length: LOADOUT_SLOTS }, (_, index) => echoes?.[index]?.echoId ?? null),
    );
  }

  function buildNotes(
    group: WavescanLoadoutGroup,
    state: LoadoutState,
    card: { name: string; characterKey: string | null; existing: any; included: boolean; unchanged: boolean; finalIds: string[]; mainName: string },
    removing: Set<string>,
  ): WavescanLoadoutNote[] {
    const { name, characterKey, existing } = card;
    const notes: WavescanLoadoutNote[] = [];
    if (group.blockedReason) {
      notes.push({ text: uiText("wavescan.note.blocked", { reason: blockedText(group), name }), tone: "error" });
    }
    if (group.mainEchoGuessed) {
      notes.push(
        state.touched
          ? { text: uiText("wavescan.note.mainSet", { name: card.mainName }), tone: "success" }
          : { text: uiText("wavescan.note.mainGuessed", { name: card.mainName }), tone: "warning" },
      );
    }
    if (group.skippedCount) {
      notes.push({
        text: uiText("wavescan.note.skipped", { n: formatInt(group.skippedCount) }, group.skippedCount),
        tone: "warning",
      });
    }
    if (group.isPlayer && !state.rover) {
      notes.push({ text: uiText("wavescan.note.pickRover"), tone: "error" });
    }
    if (characterKey && !existing) {
      notes.push({ text: uiText("wavescan.note.newCharacter", { name }), tone: "info" });
    }
    if (card.included && characterKey) {
      const builds = existing?.builds ?? [];
      if (buildTarget.value === "active" && builds.length > 1) {
        const active = builds.find((build: { id: string }) => build.id === existing?.activeBuildId);
        if (active?.name) {
          notes.push({ text: uiText("wavescan.note.activeBuild", { build: active.name }), tone: "info" });
        }
      }
      const moves = findEquippedElsewhere(inventoryStore.equipped, characterKey, card.finalIds).filter(
        (move) => !removing.has(move.echoId),
      );
      for (const move of moves) {
        const echo = inventoryStore.getEchoById(move.echoId) as { echo?: string } | undefined;
        notes.push({
          text: uiText("wavescan.note.moves", {
            echo: echoLabel(echo?.echo),
            from: characterDisplayName(move.characterKey),
            to: name,
          }),
          tone: "info",
        });
      }
    }
    if (card.unchanged) {
      notes.push({ text: uiText("wavescan.note.unchanged"), tone: "success" });
    }
    return notes;
  }

  const loadoutCards = computed<WavescanLoadoutCard[]>(() => {
    const plan = importPlan.value;
    if (!plan) return [];
    const append = mode.value === "append";
    const removing = new Set(plan.toRemoveIds);
    const characters = characterStore.characters ?? {};
    const ownedKeys = Object.keys(characters);

    return (loadoutPlan.value?.groups ?? []).flatMap((group) => {
      const state = loadoutState.value[group.wearer];
      if (!state) return [];
      const characterKey = group.characterKey ?? state.rover;
      const finalIds = state.order.map((id) => plan.resolvedIds[id] ?? id);
      const existing = characterKey ? characters[characterKey] : undefined;
      const unchanged =
        append && characterKey !== null && isSameLoadout(characterSlotIds(characterKey), finalIds);
      const toggleDisabled = Boolean(group.blockedReason) || unchanged;
      const included = toggleDisabled ? false : (state.included ?? true);

      const tiles: WavescanLoadoutTile[] = state.order.map((id) => {
        const echo = scannedById.value.get(id);
        const owned = plan.resolvedIds[id] !== id;
        return {
          id,
          name: echoLabel(echo?.echo),
          image: echoImage(echo?.echo),
          cost: Number(echo?.type ?? 0),
          // In the chosen language (#783).
          setName: echo ? setDisplayName(echo.echoSet, echoSetLabelMap[echo.echoSet] || echo.echoSet || "") : "",
          setIcon: (echo && echoSetImageMap[echo.echoSet]) || null,
          stat: echoStatText(echo?.stat),
          chip: append ? (owned ? uiText("scanners.result.inInventory") : uiText("wavescan.newEcho")) : null,
          chipClass: owned ? "opacity-70" : "text-success",
        };
      });

      const name = characterKey ? characterDisplayName(characterKey) : uiText("wavescan.rover");
      const notes = buildNotes(
        group,
        state,
        { name, characterKey, existing, included, unchanged, finalIds, mainName: tiles[0]?.name ?? "" },
        removing,
      );

      let current: WavescanLoadoutCard["current"] = null;
      if (append && characterKey) {
        current = characterSlotIds(characterKey).flatMap((id) => {
          if (!id) return [];
          const echo = inventoryStore.getEchoById(id) as { echo?: string } | undefined;
          return [{ id, name: echoLabel(echo?.echo), image: echoImage(echo?.echo) }];
        });
      }

      return [
        {
          wearer: group.wearer,
          group,
          characterKey,
          title: name,
          portrait: characterKey ? characterPortraitUrl(characterKey) : null,
          isNew: characterKey !== null && !existing,
          finalIds,
          mainEcho: scannedById.value.get(state.order[0] ?? "") ?? null,
          tiles,
          included,
          toggleDisabled,
          current,
          roverOptions: group.isPlayer
            ? roverKeys.map((key) => ({
                value: key,
                label: ownedKeys.includes(key)
                  ? characterDisplayName(key)
                  : uiText("wavescan.roverNew", { name: characterDisplayName(key) }),
              }))
            : null,
          roverValue: state.rover,
          notes,
        },
      ];
    });
  });

  const equippingCards = computed(() =>
    loadoutCards.value.filter((card) => card.included && card.characterKey),
  );

  const importBlockedReason = computed(() =>
    loadoutCards.value.some((card) => card.included && card.group.isPlayer && !card.characterKey)
      ? uiText("wavescan.blockedRover")
      : null,
  );

  const unmatchedItems = computed(() =>
    (loadoutPlan.value?.unmatched ?? [])
      .map(({ wearer, count }) => uiText("wavescan.unmatchedItem", { wearer, echoes: pluralEchoes(count) })),
  );
  const unmatchedText = computed(() => listText(unmatchedItems.value));

  /** Replace mode: what characters you aren't equipping here will lose. */
  const replaceLossesText = computed(() => {
    const plan = importPlan.value;
    if (!plan || mode.value !== "replace") return null;
    const equippingKeys = new Set(equippingCards.value.map((card) => card.characterKey));
    const counts = new Map<string, number>();
    for (const echoId of plan.toRemoveIds) {
      for (const character of Object.keys(inventoryStore.equipped?.[echoId] ?? {})) {
        if (equippingKeys.has(character)) continue;
        counts.set(character, (counts.get(character) ?? 0) + 1);
      }
    }
    if (!counts.size) return null;
    const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
    const names = [...counts.keys()].map((key) => characterDisplayName(key));
    return uiText("wavescan.replaceLosses", { names: joinNames(names), echoes: pluralEchoes(total) });
  });

  /**
   * What to equip, read from the cards before the import changes the stores
   * (the cards are computed from them).
   */
  function snapshotLoadoutWrites(): WavescanLoadoutWrite[] {
    return equippingCards.value.map((card) => ({
      characterKey: card.characterKey!,
      echoIds: padLoadout(card.finalIds),
      mainEcho: card.mainEcho ? { echo: card.mainEcho.echo, rank: card.mainEcho.rank } : null,
    }));
  }

  /**
   * Equips each loadout the way the app's own equip paths do:
   * `applyEchoLoadout` for the slots and the `equipped` map, and `mainEcho`
   * from slot 1, the same field the echoes panel writes. Run after the
   * scanned echoes are in the inventory.
   */
  function applyLoadoutWrites(writes: WavescanLoadoutWrite[]) {
    for (const write of writes) {
      const { characterKey } = write;
      const existed = Boolean(characterStore.characters?.[characterKey]);
      characterStore.ensureCharacterBuilds(characterKey);
      if (buildTarget.value === "new" && existed) {
        const names = characterStore
          .getBuilds(characterKey)
          .map((build: { name: string }) => build.name);
        characterStore.createBuild(characterKey, nextBuildName(newBuildBaseName.value, names), {
          from: "active",
        });
      }

      // Take each echo off whoever wears it now, as the game did.
      for (const move of findEquippedElsewhere(inventoryStore.equipped, characterKey, write.echoIds)) {
        const slot = characterStore.characters?.[move.characterKey]?.echoes?.[move.slot];
        if (slot?.echoId === move.echoId) {
          characterStore.removeCharacterEcho(move.characterKey, move.slot);
        }
        inventoryStore.deleteEchoEquippedMappingCharacter(move.echoId, move.characterKey);
      }

      characterStore.applyEchoLoadout(characterKey, {
        echoIds: write.echoIds,
        presetId: null,
        fillSlots: write.echoIds.length,
      });
      if (write.mainEcho) {
        // The same echo in another skin keeps its buff settings (ADR 0071).
        const current = characterStore.characters?.[characterKey]?.mainEcho;
        characterStore.setCharacterData(characterKey, {
          mainEcho: { ...write.mainEcho, ...switchMainEchoSkin(current, write.mainEcho.echo, { keepExisting: true }) },
        });
      }
    }
  }

  return {
    buildTarget,
    loadoutPlan,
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
  };
}
