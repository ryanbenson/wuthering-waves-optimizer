<template>
  <div class="weapons__header flex flex-wrap items-center justify-between gap-4 mb-4 rounded-lg bg-base-200 p-1 pl-3">
    <h3 class="text-sm font-semibold">{{ t("weapon.title") }}</h3>
    <div class="flex flex-wrap gap-2">
      <button
        v-if="signatureWeapon"
        :disabled="weapon === signatureWeapon"
        type="button"
        class="btn btn-sm"
        data-test-weapons-equip-signature
        @click="equipSignatureWeapon">
        {{ t("weapon.equipSignature") }}
      </button>
      <button
        type="button"
        class="btn btn-sm"
        data-test-weapons-enable-all
        @click="enableAllWeapons">
        {{ t("common.enableAll") }}
      </button>
      <button
        type="button"
        class="btn btn-sm"
        data-test-weapons-max-all
        @click="maxAllWeapons">
        {{ t("common.maxAll") }}
      </button>
    </div>
  </div>
  <div class="data-input">
    <div class="weapon__basic-info">
      <div class="weapon__left flex flex-col gap-2">
        <div
          class="weapon__selection__image cursor-pointer"
          :style="weaponImageStyles"
          :class="{
            'border-amber-300': weaponRarity === '5' || weaponRarity === 5,
            'border-violet-600': weaponRarity === '4' || weaponRarity === 4,
            'border-blue-500': weaponRarity === '3' || weaponRarity === 3,
            'border-green-500': weaponRarity === '2' || weaponRarity === 2,
            'border-gray-500': weaponRarity === '1' || weaponRarity === 1,
            'weapon__selection__image--placeholder':
              !weapon || !chosenWeapon,
          }"
          data-test-weapon-open-browser
          @click="openWeaponBrowser">
          <div class="weapon__selection__image-overlay">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 512 512"
              class="weapon__selection__image-icon"
              aria-hidden="true">
              <path
                d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"
                fill="#FFFFFF" />
            </svg>
          </div>
        </div>
      </div>
      <div
        class="weapon__basic-data"
        :class="{ 'weapon__basic-data--compact': isCompact }">
        <div class="weapon__name-select" :class="{ 'mb-2': !isCompact }">
          <AppRichSelect
            v-model="weapon"
            :options="weaponSelectOptions"
            searchable
            allow-empty
            :empty-label="t('weapon.chooseAWeapon')"
            search-placeholder="Type to find a weapon…"
            :aria-label="t('weapon.choose')"
            data-test-weapon-select />
        </div>
        <div class="weapon__meta-selects">
          <AppRichSelect
            v-model="weaponLevel"
            class="weapon__level-select"
            :options="weaponLevelSelectOptions"
            :disabled="!weapon"
            :aria-label="t('weapon.level')" />
          <AppRichSelect
            v-model="refinement"
            class="weapon__refinement-select"
            :options="weaponRefinementSelectOptions"
            :disabled="!weapon"
            :aria-label="t('weapon.refinement')" />
        </div>
      </div>
    </div>
    <div v-if="weapon" class="p-2" data-test-weapon-basic-stats>
      <div class="card card-bordered card-compact bg-base-100 shadow mb-2">
        <div class="card-body">
          <div class="weapon__stats flex gap-6 items-center">
            <div
              v-if="weaponAttack"
              class="weapon__stat flex gap-2 items-center">
              <span>
                <img
                  src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" />
              </span>
              <span class="font-bold">{{ t("weapon.atkLabel") }}</span>
              <span>{{ weaponAttack }}</span>
            </div>
            <div
              v-if="weaponModifierLabel && weaponModifierValue"
              class="weapon__stat flex gap-2 items-center">
              <span>
                <img v-if="weaponModifierImage" :src="weaponModifierImage" />
              </span>
              <span class="font-bold">{{ statDisplayName(weaponModifierLabel) }}:</span>
              <span>{{ weaponModifierValue }}</span>
            </div>
          </div>
          <div
            v-if="weaponDescription"
            class="weapon__desc"
            v-html="weaponDescription"></div>
        </div>
      </div>
      <div
        v-if="hasWeaponPassive"
        class="weapon__passives"
        :key="weapon"
        data-test-weapon-passives>
        <CalculatorWeaponsPassive
          v-for="weaponPassive in weaponPassives"
          class="weapon__passive"
          :key="weaponPassive.key"
          :character="character"
          :weapon-key="weapon"
          :passive-key="weaponPassive.key"
          :has-stacks="weaponPassive.hasStacks"
          :modifier="weaponPassive.modifier"
          :modifier-by-refinement="weaponPassive.modifierByRefinement"
          :min-stacks="weaponPassive.minStacks"
          :max-stacks="weaponPassive.maxStacks"
          :always-enabled="weaponPassive.alwaysEnabled"
          :details="weaponPassive.details"
          :mutually-exclusive-with="weaponPassive.mutuallyExclusiveWith"
          :refinement="refinement"
          @updated-weapon-stats="
            handleUpdatedWeaponStats
          "></CalculatorWeaponsPassive>
      </div>
    </div>
  </div>
  <CalculatorWeaponBrowser
    :key="character"
    :character="character"
    :weapons-list="weaponsList"
    :signature-weapon="signatureWeapon"
    ref="weaponBrowserRef"
    @weapon-browser:chosen-weapon="handleChosenWeapon" />
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { weaponInfoText } from "../i18n/passiveText";
import { weaponDisplayName } from "../i18n/displayNames";
import { formatPercent } from "../i18n/formatNumber";
import { statDisplayName } from "../i18n/ui/labels";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { getWeaponsByType, getWeaponByName } from "../weapons/weapons";
import type { MutuallyExclusiveRef } from "../characters/mutuallyExclusiveBuffs";
import CalculatorWeaponsPassive from "./CalculatorWeaponsPassive.vue";
import CalculatorWeaponBrowser from "./CalculatorWeaponBrowser.vue";
import AppRichSelect, {
  type AppRichSelectOption,
} from "./AppRichSelect.vue";
import { useCharacterStore } from "../stores/character";
import { subStatLabelMap } from "../echoes/stats";
import {
  aggregateWeaponPassiveStats,
  type WeaponPassiveInstanceResult,
  passivesForWielder,
} from "../weapons/weaponPassives";
import { useUiDensity } from "../composables/useUiDensity";
import { buildSimpleSelectOptions } from "../utils/richSelectOptions";

const { t } = useUiText();

const WEAPON_IMAGE_BASE =
  "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons";

type WeaponListBuckets = {
  five: Array<{ key: string; name: string; [k: string]: unknown }>;
  four: Array<{ key: string; name: string; [k: string]: unknown }>;
  three: Array<{ key: string; name: string; [k: string]: unknown }>;
  two: Array<{ key: string; name: string; [k: string]: unknown }>;
  one: Array<{ key: string; name: string; [k: string]: unknown }>;
};

type WeaponPassiveEmit = WeaponPassiveInstanceResult;

type ChosenWeapon = {
  info?: {
    maxLevel?: string;
    weaponLevelOverride?: string[];
    passiveData?: unknown[];
    description?: string;
    rarity?: string | number;
    image?: string;
  };
  data?: Record<string, { attack?: number; modifier?: string; modifierValue?: number }>;
  getWeaponDataByLevel: (level: string) => {
    attack: number;
    modifier: string | null;
    modifierValue: number | null;
  };
};

const props = withDefaults(
  defineProps<{
    character: string;
    weaponType?: string;
    signatureWeapon?: string;
  }>(),
  { weaponType: "" },
);

const { isCompact } = useUiDensity();

const emit = defineEmits<{
  "update-weapon": [
    payload: {
      attack: number;
      modifier: string | null;
      modifierValue: number | null;
      weaponPassiveStats: Record<string, unknown>;
      weaponPassiveDefs: unknown[];
      refinement: string;
    },
  ];
  "weapon-loading": [isLoading: boolean];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const { setCharacterData } = characterStore;

const chosenWeapon = ref<ChosenWeapon | null>(null);
const weaponPassiveData = ref<WeaponPassiveEmit[]>([]);
function normalizeWeaponsList(raw: unknown): WeaponListBuckets {
  if (raw && typeof raw === "object" && "five" in (raw as object)) {
    return raw as WeaponListBuckets;
  }
  return { five: [], four: [], three: [], two: [], one: [] };
}

const weaponsList = ref<WeaponListBuckets>(normalizeWeaponsList([]));

const weaponSelectOptions = computed((): AppRichSelectOption[] => {
  const mapBucket = (
    weapons: WeaponListBuckets["five"],
    group: string,
  ): AppRichSelectOption[] =>
    weapons.map((weap) => ({
      value: weap.key,
      // In the chosen language (#783); the search still finds the English name.
      label: weaponDisplayName(weap.key, weap.name),
      searchText: weap.name,
      group,
      image: `${WEAPON_IMAGE_BASE}/${weap.key}.png`,
    }));

  return [
    ...mapBucket(weaponsList.value.five, "5 Star"),
    ...mapBucket(weaponsList.value.four, "4 Star"),
    ...mapBucket(weaponsList.value.three, "3 Star"),
    ...mapBucket(weaponsList.value.two, "2 Star"),
    ...mapBucket(weaponsList.value.one, "1 Star"),
  ];
});

const weaponBrowserRef = ref<InstanceType<typeof CalculatorWeaponBrowser> | null>(
  null,
);

const currentCharacter = computed(
  () => characters.value[props.character] ?? ({} as Record<string, unknown>),
);

const weapon = computed({
  get() {
    return (currentCharacter.value as { weapon?: string | null }).weapon ?? null;
  },
  set(value: string | null) {
    void setCharacterData(props.character, { weapon: value });
  },
});

const weaponLevel = computed({
  get() {
    let defaultMaxLevel = "90";
    const cw = chosenWeapon.value;
    if (cw?.info?.maxLevel) {
      defaultMaxLevel = cw.info.maxLevel;
    }
    const w = weapon.value;
    if (!w) {
      return defaultMaxLevel;
    }
    const wl = (
      currentCharacter.value as {
        weapons?: Record<string, { weaponLevel?: string }>;
      }
    )?.weapons?.[w]?.weaponLevel;
    return wl ?? defaultMaxLevel;
  },
  set(value: string) {
    const w = weapon.value;
    if (!w) {
      return;
    }
    void setCharacterData(props.character, {
      weapons: {
        [w]: { weaponLevel: value },
      },
    });
  },
});

const refinement = computed({
  get() {
    const w = weapon.value;
    if (!w) {
      return "1";
    }
    return (
      (
        currentCharacter.value as {
          weapons?: Record<string, { refinement?: string }>;
        }
      )?.weapons?.[w]?.refinement ?? "1"
    );
  },
  set(value: string) {
    const w = weapon.value;
    if (!w) {
      return;
    }
    void setCharacterData(props.character, {
      weapons: {
        [w]: { refinement: value },
      },
    });
  },
});

const weaponLevelOptions = computed(() => {
  const defaultOption = [
    "1",
    "20",
    "20+",
    "40",
    "40+",
    "50",
    "50+",
    "60",
    "60+",
    "70",
    "70+",
    "80",
    "80+",
    "90",
  ];
  if (chosenWeapon.value?.info?.weaponLevelOverride) {
    return chosenWeapon.value.info.weaponLevelOverride;
  }
  return defaultOption;
});

const weaponLevelSelectOptions = computed(() =>
  buildSimpleSelectOptions(weaponLevelOptions.value),
);

const weaponRefinementLevels = ["1", "2", "3", "4", "5"] as const;
const weaponRefinementSelectOptions = buildSimpleSelectOptions(
  weaponRefinementLevels,
);

const weaponPassives = computed(() => {
  const passives = passivesForWielder(chosenWeapon.value?.info?.passiveData as object[] | undefined, props.character);
  return JSON.parse(JSON.stringify(passives)) as Array<{
    key: string;
    hasStacks?: boolean;
    modifier?: string;
    modifierByRefinement?: Record<string, number>;
    minStacks?: number;
    maxStacks?: number;
    alwaysEnabled?: boolean;
    details?: string;
    mutuallyExclusiveWith?: MutuallyExclusiveRef[];
    [k: string]: unknown;
  }>;
});

const hasWeaponPassive = computed(
  () => weaponPassives.value && weaponPassives.value.length > 0,
);

// In the chosen language (#783).
const weaponDescription = computed(
  () => weaponInfoText(weapon.value, { description: chosenWeapon.value?.info?.description }).description ?? null,
);

const weaponRarity = computed(
  () => chosenWeapon.value?.info?.rarity ?? 5,
);

const buffsFormatted = computed(() =>
  aggregateWeaponPassiveStats(weapon.value, weaponPassiveData.value),
);

const weaponStatsData = computed(() => {
  if (!weapon.value || !weaponLevel.value || !chosenWeapon.value) {
    return null;
  }
  return chosenWeapon.value.data?.[weaponLevel.value] ?? null;
});

const weaponAttack = computed(() => {
  if (!weaponStatsData.value) {
    return null;
  }
  return weaponStatsData.value?.attack ?? null;
});

const weaponModifier = computed(() => {
  if (!weaponStatsData.value) {
    return null;
  }
  return weaponStatsData.value?.modifier ?? null;
});

const weaponModifierLabel = computed(() => {
  if (!weaponModifier.value) {
    return null;
  }
  return (
    (subStatLabelMap as Record<string, string | undefined>)[weaponModifier.value] ??
    null
  );
});

const weaponModifierImage = computed(() => {
  if (!weaponModifier.value) {
    return null;
  }
  switch (weaponModifier.value) {
    case "ATK":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png";
    case "DEF":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/def.png";
    case "HP":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png";
    case "CritRate":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png";
    case "CritDMG":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png";
    case "EnergyRegen":
      return "https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png";
    default:
      return null;
  }
});

const weaponModifierValue = computed(() => {
  if (!weaponStatsData.value) {
    return null;
  }
  const modifierValue = weaponStatsData.value?.modifierValue ?? null;
  if (!modifierValue) {
    return null;
  }
  return formatPercent(modifierValue * 100);
});

const weaponImageStyles = computed(() => {
  if (!weapon.value || !chosenWeapon.value) {
    return {
      backgroundImage:
        "url(https://ryanbenson.github.io/wuthering-waves-assets/images/T_IconAchv_014.png)",
    };
  }
  return {
    backgroundImage: `url(${chosenWeapon.value?.info?.image})`,
  };
});

async function updateWeaponStats() {
  if (weapon.value && chosenWeapon.value) {
    const { attack, modifier, modifierValue } =
      chosenWeapon.value.getWeaponDataByLevel(weaponLevel.value);
    const weaponData = {
      attack,
      modifier,
      modifierValue,
      weaponPassiveStats: { ...buffsFormatted.value },
      weaponPassiveDefs: weaponPassives.value,
      refinement: refinement.value,
    };
    emit("update-weapon", weaponData);
  } else {
    emit("update-weapon", {
      attack: 0,
      modifier: null,
      modifierValue: null,
      weaponPassiveStats: {},
      weaponPassiveDefs: [],
      refinement: "1",
    });
  }
}

async function updateWeapons() {
  weaponsList.value = normalizeWeaponsList(getWeaponsByType(props.weaponType));
  weaponPassiveData.value = [];
  chosenWeapon.value = null;
  await updateWeaponStats();
}

async function handleUpdatedWeaponStats(data: Record<string, unknown>) {
  const row = data as unknown as WeaponPassiveEmit;
  const buffIndex = weaponPassiveData.value.findIndex((buff) => buff.key === row.key);
  if (buffIndex === -1) {
    weaponPassiveData.value.push(row);
  } else {
    weaponPassiveData.value[buffIndex] = row;
  }
  await updateWeaponStats();
}

let weaponLoadId = 0;

/** The passives' own stats arrive a tick after the weapon, once they're mounted. */
async function finishWeaponLoad(loadId: number) {
  await nextTick();
  if (loadId === weaponLoadId) emit("weapon-loading", false);
}

async function weaponChanged() {
  const loadId = ++weaponLoadId;
  emit("weapon-loading", true);
  weaponPassiveData.value = [];
  if (!props.weaponType) {
    return;
  }
  try {
    if (!weapon.value) {
      await updateWeaponStats();
      await finishWeaponLoad(loadId);
      return;
    }
    const weaponChosen = (await getWeaponByName(
      props.weaponType,
      weapon.value,
    )) as ChosenWeapon;
    // A newer load has started (another weapon, or the weapon type changed).
    if (loadId !== weaponLoadId) return;
    chosenWeapon.value = weaponChosen;
    await updateWeaponStats();
    await finishWeaponLoad(loadId);
  } catch {
    // Failed to find weapon
    await finishWeaponLoad(loadId);
  }
}

function openWeaponBrowser() {
  weaponBrowserRef.value?.triggerOpenModal();
}

async function enableAllWeapons() {
  if (!weapon.value) {
    return;
  }

  const passiveUpdates: Record<string, { isEnabled: boolean }> = {};

  for (const passive of weaponPassives.value) {
    passiveUpdates[passive.key] = { isEnabled: true };
  }

  await setCharacterData(props.character, {
    weaponPassives: passiveUpdates,
  });
}

async function maxAllWeapons() {
  if (!weapon.value) {
    return;
  }

  const passiveUpdates: Record<
    string,
    { isEnabled: boolean; stacks?: number }
  > = {};

  for (const passive of weaponPassives.value) {
    const update: { isEnabled: boolean; stacks?: number } = {
      isEnabled: true,
    };

    if (passive.hasStacks) {
      update.stacks = Number(passive.maxStacks) || 0;
    }

    passiveUpdates[passive.key] = update;
  }

  await setCharacterData(props.character, {
    weaponPassives: passiveUpdates,
  });
}

function handleChosenWeapon(key: string) {
  weapon.value = key;
}

function equipSignatureWeapon() {
  if (props.signatureWeapon) {
    weapon.value = props.signatureWeapon;
  }
}

watch(
  weaponLevel,
  async (wl) => {
    if (wl) {
      await updateWeaponStats();
    }
  },
  { immediate: true },
);

watch(
  refinement,
  async (r) => {
    if (r) {
      await updateWeaponStats();
    }
  },
  { immediate: true },
);

watch(
  () => props.weaponType,
  async () => {
    await updateWeapons();
    await weaponChanged();
  },
  { immediate: true },
);

watch(weapon, async () => {
  await weaponChanged();
}, { immediate: true });

onBeforeUnmount(() => {
  weaponPassiveData.value = [];
  chosenWeapon.value = null;
});
</script>

<style scoped lang="scss">
.weapon__selection__image {
  position: relative;
  width: 100px;
  height: 100px;
  background-repeat: no-repeat;
  display: block;
  background-size: contain;
  border-radius: 100%;
  border-width: 1px;
  border-style: solid;
  overflow: hidden;
}

.weapon__selection__image-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 100%;
  background: rgba(0, 0, 0, 0);
  opacity: 0;
  transition:
    opacity 0.15s ease,
    background-color 0.15s ease;
}

.weapon__selection__image-icon {
  width: 1.5rem;
  height: 1.5rem;
  opacity: 0;
  transition: opacity 0.15s ease;
}

.weapon__selection__image:hover .weapon__selection__image-overlay {
  opacity: 1;
  background: rgba(0, 0, 0, 0.65);
}

.weapon__selection__image:hover .weapon__selection__image-icon {
  opacity: 1;
}
html[data-theme-style="light"] {
  .weapon__stat {
    span img {
      filter: contrast(0.25);
    }
  }
}
.weapon__basic-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.weapon__basic-data {
  flex: 1;
  min-width: 0;
}

.weapon__name-select {
  --app-rich-select-min-width: 14rem;
  min-width: 0;
}

.weapon__meta-selects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.weapon__level-select,
.weapon__refinement-select {
  --app-rich-select-min-width: 4.75rem;
  width: 4.75rem;
  flex: 0 0 auto;
}

.weapon__basic-data--compact {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;

  .weapon__name-select {
    flex: 1 1 12rem;
    min-width: 0;
  }

  .weapon__meta-selects {
    flex: 0 0 auto;
  }
}

html[data-density="compact"] {
  .weapon__selection__image {
    width: 64px;
    height: 64px;
  }
  .weapon__selection__image-icon {
    width: 1.15rem;
    height: 1.15rem;
  }
  .weapon__basic-info {
    gap: 0.75rem;
    margin-bottom: 0.75rem;
  }
}
</style>
