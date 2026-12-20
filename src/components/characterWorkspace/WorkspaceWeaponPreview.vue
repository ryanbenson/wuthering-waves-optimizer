<template>
  <AppModal
    ref="modalRef"
    :title="weaponDisplayName(weaponKey, chosenWeapon?.info?.name ?? '')"
    box-class="max-w-2xl"
    close-test-attr="data-test-workspace-weapon-preview-close"
    data-test-workspace-weapon-preview>
    <template #header-actions>
      <span class="badge badge-secondary">{{ t("weapon.preview") }}</span>
      <span class="text-sm" :class="rarityTextClasses(rarity)">{{ "★".repeat(rarity) }}</span>
    </template>

    <div v-if="chosenWeapon" class="flex flex-col gap-4">
      <div class="flex items-center justify-between flex-wrap gap-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span v-if="weaponType" class="badge badge-ghost">{{ weaponTypeText(weaponType) }}</span>
          <span v-if="isSignature" class="badge badge-primary">{{ t("weapon.signature") }}</span>
        </div>
        <button type="button" class="btn btn-primary" data-test-workspace-weapon-preview-equip @click="equip">
          {{ t("weapon.equipThis") }}
        </button>
      </div>

      <div class="grid gap-4" style="grid-template-columns: 9rem 1fr">
        <div class="flex flex-col gap-2">
          <div
            class="rounded-full border-2 bg-cover bg-center size-24 mx-auto"
            :class="rarityBorderClasses(rarity)"
            :style="{ backgroundImage: `url(${chosenWeapon.info?.image ?? `${WEAPON_IMAGE_BASE}/${weaponKey}.png`})` }"></div>
          <p class="text-xs italic opacity-60">{{ shownInfo.description }}</p>
        </div>

        <div class="flex flex-col gap-3">
          <div>
            <div class="flex items-baseline justify-between">
              <span class="text-sm font-medium">{{ t("common.level") }}</span>
              <span class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
                {{ modifierLabel ? t("weapon.scalesAtkAnd", { stat: statDisplayName(modifierLabel) }) : t("weapon.scalesAtk") }}
              </span>
            </div>
            <div class="flex gap-2 mt-1">
              <span class="badge badge-ghost">{{ t("weapon.atk", { value: maxLevelStats?.attack ?? "—" }) }}</span>
              <span v-if="modifierLabel && maxLevelStats?.modifierValue" class="badge badge-ghost">
                {{ statDisplayName(modifierLabel) }} {{ formatPercent((maxLevelStats.modifierValue ?? 0) * 100) }}
              </span>
            </div>
          </div>

          <div>
            <span class="text-sm font-medium">{{ t("weapon.refinementTitle") }}</span>
          </div>

          <div v-if="passiveList.length" class="flex flex-col gap-2">
            <span class="text-sm font-medium">{{ t("weapon.passive", { name: shownInfo.passiveName }) }}</span>
            <div
              v-for="passive in passiveList"
              :key="passive.key"
              class="card card-bordered card-compact bg-base-200">
              <div class="card-body gap-1 py-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-semibold">{{ passive.alwaysEnabled ? t("weapon.alwaysActive") : t("weapon.conditional") }}</span>
                </div>
                <p class="text-xs opacity-70" v-html="weaponPassiveText(weaponKey, passive.key, passive.details ?? '').details"></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-bordered card-compact bg-base-200" data-test-workspace-weapon-preview-impact>
        <div class="card-body gap-2">
          <div class="flex items-baseline justify-between flex-wrap gap-1">
            <span class="text-sm font-medium">{{ t("weapon.impactVsEquipped") }}</span>
            <span class="text-[.65rem] font-bold uppercase tracking-wider opacity-50">
              {{ t("weapon.assumesUnchanged") }}
            </span>
          </div>
          <div v-if="impactsLoading" class="text-xs opacity-60">{{ t("weapon.estimating") }}</div>
          <div v-else-if="!impactR1" class="text-xs opacity-60">
            {{ t("weapon.setUpRotation") }}
          </div>
          <template v-else>
            <div class="flex justify-between gap-4 text-xs">
              <div>
                <div class="font-mono font-semibold">
                  {{ signedImpact(impactR1.statOnlyDelta, impactR1.statOnlyPct, { format: formatNumber }).text }}
                </div>
                <div class="opacity-50 uppercase tracking-wider text-[.6rem] font-bold">{{ t("weapon.statSwapOnly") }}</div>
              </div>
              <div>
                <div
                  class="font-mono font-semibold"
                  :class="impactTextClass(impactR1.fullyBuffedDelta, impactR1.fullyBuffedPct)">
                  {{ signedImpact(impactR1.fullyBuffedDelta, impactR1.fullyBuffedPct, { format: formatNumber }).text }}
                </div>
                <div class="opacity-50 uppercase tracking-wider text-[.6rem] font-bold">{{ t("weapon.fullyBuffedR1") }}</div>
              </div>
              <div v-if="impactR5">
                <div
                  class="font-mono font-semibold"
                  :class="impactTextClass(impactR5.fullyBuffedDelta, impactR5.fullyBuffedPct)">
                  {{ signedImpact(impactR5.fullyBuffedDelta, impactR5.fullyBuffedPct, { format: formatNumber }).text }}
                </div>
                <div class="opacity-50 uppercase tracking-wider text-[.6rem] font-bold">{{ t("weapon.fullyBuffedR5") }}</div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </AppModal>
</template>

<script setup lang="ts">
import { passivesForWielder } from "../../weapons/weaponPassives";
import { resolveEnemyBaseDef } from "../../enemies/defenseLevel";
import { useUiText } from "../../i18n/ui";
import { weaponInfoText, weaponPassiveText } from "../../i18n/passiveText";
import { weaponDisplayName } from "../../i18n/displayNames";
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { useCharacterStore } from "../../stores/character";
import { useInventoryStore } from "../../stores/inventory";
import { getWeaponByName } from "../../weapons/weapons";
import { estimateWeaponSwapImpact, type WeaponImpactRange } from "../../weapons/weaponImpact";
import { subStatLabelMap } from "../../echoes/stats";
import { formatNumber, formatPercent } from "../../i18n/formatNumber";
import { statDisplayName, weaponTypeText } from "../../i18n/ui/labels";
import { deltaToneTextClass, signedImpact } from "../../utils/signedDelta";
import AppModal from "../AppModal.vue";

const { t } = useUiText();

const WEAPON_IMAGE_BASE = "https://ryanbenson.github.io/wuthering-waves-assets/images/weapons";

type ChosenWeapon = {
  info?: {
    name?: string;
    description?: string;
    image?: string;
    rarity?: string | number;
    passiveName?: string;
    passiveData?: Array<{ key: string; details?: string; alwaysEnabled?: boolean }>;
    maxLevel?: string;
  };
  data?: Record<string, { attack?: number; modifier?: string; modifierValue?: number }>;
};

const props = defineProps<{
  character: string;
  weaponType?: string;
  signatureWeapon?: string;
}>();

const emit = defineEmits<{
  "weapon-preview:equip": [key: string];
}>();

const characterStore = useCharacterStore();
const { characters } = storeToRefs(characterStore);
const inventoryStore = useInventoryStore();
const { echoes: inventoryEchoes } = storeToRefs(inventoryStore);

const modalRef = ref<InstanceType<typeof AppModal> | null>(null);
const weaponKey = ref<string | null>(null);
const chosenWeapon = ref<ChosenWeapon | null>(null);
const impactR1 = ref<WeaponImpactRange | null>(null);
const impactR5 = ref<WeaponImpactRange | null>(null);
const impactsLoading = ref(false);

const rarity = computed(() => Number(chosenWeapon.value?.info?.rarity ?? 5));
const isSignature = computed(() => weaponKey.value != null && weaponKey.value === props.signatureWeapon);
const maxLevelStats = computed(() => {
  const level = chosenWeapon.value?.info?.maxLevel ?? "90";
  return chosenWeapon.value?.data?.[level] ?? null;
});
const modifierLabel = computed(() =>
  maxLevelStats.value?.modifier
    ? ((subStatLabelMap as Record<string, string | undefined>)[maxLevelStats.value.modifier] ?? null)
    : null,
);
const passiveList = computed(() => passivesForWielder(chosenWeapon.value?.info?.passiveData, props.character));
// Flavor text and passive name in the chosen language (#783).
const shownInfo = computed(() =>
  weaponInfoText(weaponKey.value, {
    description: chosenWeapon.value?.info?.description,
    passiveName: chosenWeapon.value?.info?.passiveName,
  }),
);

function rarityBorderClasses(r: number) {
  return {
    "border-amber-300": r === 5,
    "border-violet-600": r === 4,
    "border-blue-500": r === 3,
    "border-green-500": r === 2,
    "border-gray-500": r === 1,
  };
}
function rarityTextClasses(r: number) {
  return {
    "text-amber-400": r === 5,
    "text-violet-500": r === 4,
    "text-blue-400": r === 3,
    "text-green-500": r === 2,
    "text-gray-400": r === 1,
  };
}

// Up is green, down red, no change muted — from the rounded percent (#703).
// This used to be always green, even for a downgrade.
function impactTextClass(delta: number, fraction: number): string {
  return deltaToneTextClass(signedImpact(delta, fraction).tone);
}

const enemyConfig = computed(() => {
  const data = characters.value[props.character] ?? {};
  return {
    enemyLevel: data.enemyLevel ?? 90,
    enemyResist: data.enemyResist ?? 0.1,
    enemyType: data.enemyType ?? "Calamity",
    enemyBaseDef: resolveEnemyBaseDef(data.enemyBaseDef),
    enemyBrowserKey: data.enemyBrowserKey ?? null,
  };
});

async function loadImpacts(key: string) {
  impactsLoading.value = true;
  impactR1.value = null;
  impactR5.value = null;
  try {
    const [r1, r5] = await Promise.all([
      estimateWeaponSwapImpact(props.character, characters.value, { weaponKey: key, refinement: "1" }, enemyConfig.value, inventoryEchoes.value),
      estimateWeaponSwapImpact(props.character, characters.value, { weaponKey: key, refinement: "5" }, enemyConfig.value, inventoryEchoes.value),
    ]);
    impactR1.value = r1;
    impactR5.value = r5;
  } finally {
    impactsLoading.value = false;
  }
}

async function triggerOpenModal(key: string) {
  weaponKey.value = key;
  chosenWeapon.value = null;
  if (props.weaponType) {
    chosenWeapon.value = (await getWeaponByName(props.weaponType, key)) as ChosenWeapon;
  }
  await modalRef.value?.triggerOpenModal();
  void loadImpacts(key);
}

function triggerCloseModal() {
  modalRef.value?.triggerCloseModal();
}

defineExpose({ triggerOpenModal, triggerCloseModal });

function equip() {
  if (weaponKey.value) {
    emit("weapon-preview:equip", weaponKey.value);
  }
  triggerCloseModal();
}
</script>
