<template>
  <div class="build-preview" :data-test-build-preview="buildId">
    <div v-if="!preview" class="build-preview__loading flex items-center gap-2 text-xs opacity-60 py-2">
      <span class="loading loading-spinner loading-xs"></span>
      {{ t("buildCard.preview.loading") }}
    </div>
    <div v-else class="build-preview__body grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
      <div
        v-if="preview.stance"
        class="build-preview__stance flex items-center gap-1.5 col-span-1 sm:col-span-2"
        data-test-build-preview-stance>
        <img
          v-if="stanceIconUrl"
          :src="stanceIconUrl"
          alt=""
          class="size-4 shrink-0"
          :style="stanceIconStyle" />
        <span class="badge badge-outline badge-sm">{{ preview.stance }}</span>
      </div>

      <div class="build-preview__weapon flex items-center gap-2 min-w-0">
        <img
          v-if="preview.weaponIcon"
          :src="preview.weaponIcon"
          alt=""
          class="size-8 rounded-full shrink-0 bg-base-300 object-cover" />
        <div v-else class="size-8 rounded-full shrink-0 bg-base-300"></div>
        <span class="truncate" data-test-build-preview-weapon>
          {{ preview.weaponName ? weaponDisplayName(preview.weaponKey, preview.weaponName) : t("buildCard.preview.noWeapon") }}
        </span>
      </div>

      <div class="build-preview__echo-sets flex flex-wrap items-center gap-2 min-w-0">
        <template v-if="preview.echoSets.length">
          <div
            v-for="set in preview.echoSets"
            :key="set.key"
            class="flex items-center gap-1"
            data-test-build-preview-echo-set>
            <img :src="set.icon" alt="" class="size-5 shrink-0" />
            <span class="whitespace-nowrap">{{ t("echoes.presets.setLine", { count: set.count, set: setDisplayName(set.key, set.label) }) }}</span>
          </div>
        </template>
        <span v-else class="opacity-60">{{ t("buildCard.preview.noSets") }}</span>
      </div>

      <div class="build-preview__teammates flex items-center gap-3 min-w-0">
        <template v-if="preview.teammates.length">
          <div
            v-for="teammate in preview.teammates"
            :key="teammate.key"
            class="flex items-center gap-1.5 min-w-0"
            data-test-build-preview-teammate>
            <div
              class="size-6 rounded-full bg-cover bg-center border shrink-0"
              :style="{ backgroundImage: `url(${teammate.icon})` }"></div>
            <span class="truncate">{{ characterDisplayName(teammate.key, teammate.name) }}</span>
          </div>
        </template>
        <span v-else class="opacity-60">{{ t("buildCard.preview.noTeammates") }}</span>
      </div>

      <div v-if="preview.stats" class="build-preview__stats grid grid-cols-3 gap-x-2 gap-y-1">
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('HP')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png" class="size-4" />
          <span>{{ displayInt(preview.stats.totalHp) }}</span>
        </div>
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('ATK')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" class="size-4" />
          <span>{{ displayInt(preview.stats.totalAtk) }}</span>
        </div>
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('DEF')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/def.png" class="size-4" />
          <span>{{ displayInt(preview.stats.totalDef) }}</span>
        </div>
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('Crit Rate')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png" class="size-4" />
          <span>{{ displayPercentage(preview.stats.critRate) }}</span>
        </div>
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('Crit DMG')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png" class="size-4" />
          <span>{{ displayPercentage(preview.stats.critDMG) }}</span>
        </div>
        <div class="flex items-center gap-1" v-tooltip="statDisplayName('Energy Regen')">
          <img src="https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png" class="size-4" />
          <span>{{ displayPercentage(preview.stats.energyRegen) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { statDisplayName } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { setDisplayName, weaponDisplayName } from "../i18n/displayNames";
import { characterDisplayName } from "../i18n/displayNames";
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { useCharacterStore } from "../stores/character";
import { useInventoryStore } from "../stores/inventory";
import { computeBuildPreview, type BuildPreview } from "../calculator/buildPreview";
import { getStanceIconConfig } from "../calculator/stanceIcons";
import { displayInt, displayPercentage } from "../utils/numbers";

const { t } = useUiText();

defineOptions({ name: "CalculatorBuildPreviewRow" });

interface Props {
  characterId: string;
  buildId: string;
}

const props = defineProps<Props>();

const characterStore = useCharacterStore();
const inventoryStore = useInventoryStore();
const { characters } = storeToRefs(characterStore);

const preview = ref<BuildPreview | null>(null);

const stanceIconUrl = computed(() =>
  preview.value?.stance ? getStanceIconConfig(preview.value.stance)?.imageUrl : undefined,
);
const stanceIconStyle = computed(() => {
  const filter = preview.value?.stance
    ? getStanceIconConfig(preview.value.stance)?.cssFilter
    : undefined;
  return filter ? { filter } : undefined;
});

async function load() {
  preview.value = null;
  const characterId = props.characterId;
  const buildId = props.buildId;
  const result = await computeBuildPreview(characterId, buildId, characters.value, inventoryStore.echoes);
  // Guard against a stale response landing after props already moved on.
  if (characterId === props.characterId && buildId === props.buildId) {
    preview.value = result;
  }
}

watch(() => [props.characterId, props.buildId], load, { immediate: true });
</script>
