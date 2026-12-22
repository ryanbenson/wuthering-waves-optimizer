<template>
  <div
    class="card card-bordered card-compact shadow mb-12 bg-primary"
    data-test-enemy-info>
    <div class="card-body text-white">
      {{ t("enemy.toaNote") }}
    </div>
  </div>

  <div
    class="card card-bordered shadow mb-12 overflow-hidden"
    data-test-enemy-preset-card>
    <div class="card-body flex flex-row gap-4 p-4 items-center card--enemies">
      <figure class="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-base-300">
        <img
          :src="selectedEnemyEntry?.imageUrl ?? 'https://ryanbenson.github.io/wuthering-waves-assets/images/enemy.png'"
          :alt="selectedEnemyName ?? undefined"
          class="w-full h-full object-cover" />
      </figure>
      <div class="min-w-0 flex items-left w-full min-h-[4rem] flex-col justify-center">
        <h3 v-if="selectedEnemyName" class="font-bold text-xl text-primary my-0 py-0">
          {{ selectedEnemyName }}
        </h3>
        <p v-if="selectedEnemyEntry?.type" class="text-sm opacity-80 mt-[-0.25rem] mb-2">
          {{ t("teamRotations.enemy.type", { type: echoClassText(mapEnemyTypeToBrowserCategory(selectedEnemyEntry?.type)) }) }}
        </p>
        <EnemyVulnerabilityNote :vulnerability="selectedEnemyEntry?.vulnerability" />
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="btn btn-sm btn-primary"
            data-test-enemy-browse-open
            @click="openEnemyBrowser">
            {{ t("teamRotations.enemy.browse") }}
          </button>
          <button
            v-if="enemyBrowserKey"
            type="button"
            class="btn btn-sm btn-ghost"
            data-test-enemy-browse-clear
            @click="clearEnemyPreset">
            {{ t("teamRotations.enemy.clearPreset") }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <CalculatorEnemyBrowser
    ref="enemyBrowserRef"
    :character-element="characterElement"
    @enemy-browser:chosen-enemy="onEnemyChosenFromBrowser" />

  <div class="data-input--talents mt-8" data-test-enemy-level>
    <div class="flex flex-col pb-7 relative">
      <label for="enemyLevel" class="talent__label" data-test-enemy-level-label>
        {{ t("teamRotations.enemy.level") }}
        <span class="text-primary">{{ enemyLevel }}</span>
      </label>
      <input
        v-model.number="enemyLevel"
        name="enemyLevel"
        id="enemyLevel"
        type="range"
        min="1"
        max="120"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-level-input />
    </div>
  </div>

  <div class="mb-12">
    <h3 class="text-2xl font-bold mb-2 ml-2">{{ t("enemy.defenseLevel.title") }}</h3>
    <EnemyDefenseLevelControl
      :key="enemyBrowserKey"
      v-model="enemyBaseDef"
      classic
      :enemy-level="enemyLevel" />
  </div>

  <div class="data-input--talents mt-8" data-test-enemy-resist>
    <div class="flex flex-col pb-7 relative">
      <label
        for="enemyResist"
        class="talent__label"
        data-test-enemy-resist-label>
        {{ t("teamRotations.enemy.resist") }}

        <span class="text-primary">{{ enemyResist * 100 }}%</span>
      </label>
      <input
        v-model.number="enemyResist"
        name="enemyResist"
        id="enemyResist"
        type="range"
        min="0"
        max="1"
        step="0.1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-resist-input />
    </div>
  </div>
  <div class="data-input--talents mt-8" data-test-enemy-strain>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-strain-label>
        {{ t("teamRotations.enemy.interferedStacks") }}

        <span class="text-primary">{{ strainStacks }}</span>
      </label>
      <input
        v-model.number="strainStacks"
        name="strainStacks"
        id="strainStacks"
        type="range"
        min="0"
        max="9"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-strain-input />
    </div>
  </div>
  <div class="data-input--talents mt-8" data-test-enemy-resist>
    <div class="flex flex-col pb-7 relative">
      <label
        for="enemyResist"
        class="talent__label"
        data-test-enemy-resist-label>
        {{ t("teamRotations.enemy.enemyType") }}
        <span class="text-primary">{{ echoClassText(enemyType) }}</span>
      </label>
      <div class="flex gap-4 mt-4">
        <label class="label cursor-pointer gap-2">
          <input
            v-model="enemyType"
            type="radio"
            name="radio-10"
            class="radio checked:bg-primary"
            value="Common" />
          <span class="label-text">{{ echoClassText("Common") }}</span>
        </label>
        <label class="label cursor-pointer gap-2">
          <input
            v-model="enemyType"
            type="radio"
            name="radio-10"
            class="radio checked:bg-primary"
            value="Elite" />
          <span class="label-text">{{ echoClassText("Elite") }}</span>
        </label>
        <label class="label cursor-pointer gap-2">
          <input
            v-model="enemyType"
            type="radio"
            name="radio-10"
            class="radio checked:bg-primary"
            value="Overlord" />
          <span class="label-text">{{ echoClassText("Overlord") }}</span>
        </label>
        <label class="label cursor-pointer gap-2">
          <input
            v-model="enemyType"
            type="radio"
            name="radio-10"
            class="radio checked:bg-primary"
            value="Calamity" />
          <span class="label-text">{{ echoClassText("Calamity") }}</span>
        </label>
      </div>
    </div>
  </div>

  <h3
    class="text-4xl font-bold mb-4 text-primary"
    data-test-enemy-elemental-effects-title>
    {{ t("teamRotations.enemy.negativeStatus") }}
  </h3>
  <div
    v-if="isSpectroFrazzleEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-spectro-frazzle>
    <div class="flex flex-col pb-7 relative">
      <label
        for="enemyResist"
        class="talent__label"
        data-test-enemy-spectro-frazzle-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.SpectroFrazzle') }) }}

        <span class="text-primary">{{ spectroFrazzleStacks }}</span>
      </label>
      <input
        v-model.number="spectroFrazzleStacks"
        name="spectroFrazzleStacks"
        id="spectroFrazzleStacks"
        type="range"
        min="0"
        max="13"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-spectro-frazzle-input />
    </div>
  </div>
  <div
    v-if="isAeroErosionEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-aero-erosion>
    <div class="flex flex-col pb-7 relative">
      <label
        for="enemyResist"
        class="talent__label"
        data-test-enemy-aero-erosion-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.AeroErosion') }) }}

        <span class="text-primary">{{ aeroErosionStacks }}</span>
      </label>
      <input
        v-model.number="aeroErosionStacks"
        name="aeroErosionStacks"
        id="aeroErosionStacks"
        type="range"
        min="0"
        max="12"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-aero-erosion-input />
    </div>
  </div>
  <div class="data-input--talents mt-8" data-test-enemy-havoc-bane>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-havoc-bane-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('teamRotations.enemy.havocBane') }) }}

        <span class="text-primary">{{ havocBaneStacks }}</span>
      </label>
      <input
        v-model.number="havocBaneStacks"
        name="havocBaneStacks"
        id="havocBaneStacks"
        type="range"
        min="0"
        max="9"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-havoc-bane-input />
    </div>
  </div>
  <div
    v-if="isFusionBurstEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-fusion-burst>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-fusion-burst-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.FusionBurst') }) }}

        <span class="text-primary">{{ fusionBurstStacks }}</span>
      </label>
      <input
        v-model.number="fusionBurstStacks"
        name="fusionBurstStacks"
        id="fusionBurstStacks"
        type="range"
        min="0"
        max="13"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-fusion-burst-input />
    </div>
  </div>
  <div
    v-if="isElectroFlareEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-electro-flare>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-electro-flare-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.ElectroFlare') }) }}

        <span class="text-primary">{{ electroFlareStacks }}</span>
      </label>
      <input
        v-model.number="electroFlareStacks"
        name="electroFlareStacks"
        id="electroFlareStacks"
        type="range"
        min="0"
        max="16"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-electro-flare-input />
    </div>
  </div>
  <div
    v-if="isGlacioChafeEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-glacio-chafe>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-glacio-chafe-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('customBuffs.status.GlacioChafe') }) }}

        <span class="text-primary">{{ glacioChafeStacks }}</span>
      </label>
      <input
        v-model.number="glacioChafeStacks"
        name="glacioChafeStacks"
        id="glacioChafeStacks"
        type="range"
        min="0"
        max="13"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-glacio-chafe-input />
    </div>
  </div>
  <div
    v-if="isElectroFlareEnabled"
    class="data-input--talents mt-8"
    data-test-enemy-electro-rage>
    <div class="flex flex-col pb-7 relative">
      <label
        for="havocBane"
        class="talent__label"
        data-test-enemy-electro-rage-label>
        {{ t("teamRotations.enemy.statusStacks", { name: t('teamRotations.enemy.electroRage') }) }}

        <span class="text-primary">{{ electroRageStacks }}</span>
      </label>
      <input
        v-model.number="electroRageStacks"
        name="electroRageStacks"
        id="electroRageStacks"
        type="range"
        min="0"
        max="13"
        step="1"
        class="range range-xs"
        :class="rangeClasses"
        data-test-enemy-electro-rage-input />
    </div>
  </div>
</template>

<script setup lang="ts">
import EnemyVulnerabilityNote from "./EnemyVulnerabilityNote.vue";
import { resolveEnemyBaseDef } from "../enemies/defenseLevel";
import EnemyDefenseLevelControl from "./EnemyDefenseLevelControl.vue";
import { echoClassText } from "../i18n/ui/labels";
import { useUiText } from "../i18n/ui";
import { enemyDisplayName } from "../i18n/displayNames";
import { computed, ref, watch, watchEffect } from "vue";
import { useCharacterStore } from "../stores/character";
import { useSettingsStore } from "../stores/settings";
import enemiesCatalog, {
  getEnemyResistFractionForElement,
  mapEnemyTypeToBrowserCategory,
  type Enemy,
} from "../enemies/index";
import CalculatorEnemyBrowser from "./CalculatorEnemyBrowser.vue";

const { t } = useUiText();

const props = withDefaults(
  defineProps<{
    character: string;
    characterElement?: string;
    isSpectroFrazzleEnabled?: boolean;
    isAeroErosionEnabled?: boolean;
    isHavocBaneEnabled?: boolean;
    isFusionBurstEnabled?: boolean;
    isElectroFlareEnabled?: boolean;
    isGlacioChafeEnabled?: boolean;
  }>(),
  {
    characterElement: "",
    isSpectroFrazzleEnabled: false,
    isAeroErosionEnabled: false,
    isHavocBaneEnabled: false,
    isFusionBurstEnabled: false,
    isElectroFlareEnabled: false,
    isGlacioChafeEnabled: false,
  },
);

const emit = defineEmits<{
  "updated-enemy-data": [payload: Record<string, unknown>];
}>();

const characterStore = useCharacterStore();
const settingsStore = useSettingsStore();

const currentCharacter = computed(
  () => characterStore.characters?.[props.character] ?? {},
);

const enemyBrowserRef = ref<{
  triggerOpenModal: () => void;
  triggerCloseModal: () => void;
} | null>(null);

const enemyBrowserKey = computed({
  get() {
    const ch = currentCharacter.value as { enemyBrowserKey?: string | null };
    const raw = ch.enemyBrowserKey;
    return raw && typeof raw === "string" ? raw : "";
  },
  set(value: string) {
    void characterStore.setCharacterData(props.character, {
      enemyBrowserKey: value === "" ? null : value,
    });
  },
});

const selectedEnemyEntry = computed((): Enemy | null => {
  const k = enemyBrowserKey.value;
  if (!k) return null;
  return enemiesCatalog[k] ?? null;
});
// The selected enemy's name in the chosen language (#783).
const selectedEnemyName = computed(() =>
  selectedEnemyEntry.value ? enemyDisplayName(enemyBrowserKey.value, selectedEnemyEntry.value.name) : null,
);


const settingsTheme = computed(
  () => settingsStore.config?.theme ?? null,
);

const rangeClasses = computed(() => {
  const classes: string[] = [];
  if (settingsTheme.value === "black") {
    classes.push("[--range-shdw:gray]");
  }
  return classes;
});

const enemyLevel = computed({
  get() {
    const ch = currentCharacter.value as { enemyLevel?: number };
    return ch.enemyLevel ?? 90;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, { enemyLevel: value });
  },
});

const enemyBaseDef = computed({
  get() {
    return resolveEnemyBaseDef((currentCharacter.value as { enemyBaseDef?: number }).enemyBaseDef);
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, { enemyBaseDef: value });
  },
});

const enemyResist = computed({
  get() {
    const ch = currentCharacter.value as { enemyResist?: number };
    return ch.enemyResist ?? 0.1;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, { enemyResist: value });
  },
});

const enemyType = computed({
  get() {
    const ch = currentCharacter.value as { enemyType?: string };
    return ch.enemyType ?? "Calamity";
  },
  set(value: string) {
    void characterStore.setCharacterData(props.character, { enemyType: value });
  },
});

function openEnemyBrowser() {
  enemyBrowserRef.value?.triggerOpenModal();
}

function clearEnemyPreset() {
  enemyBrowserKey.value = "";
}

function onEnemyChosenFromBrowser(key: string) {
  const entry = enemiesCatalog[key];
  if (!entry) return;
  enemyBrowserKey.value = key;
  enemyType.value = mapEnemyTypeToBrowserCategory(entry.type);
  enemyBaseDef.value = resolveEnemyBaseDef(entry.baseDef);
  enemyResist.value = props.characterElement
    ? getEnemyResistFractionForElement(entry.resist, props.characterElement)
    : 0.1;
}

watch(
  () => props.characterElement,
  (element) => {
    const key = enemyBrowserKey.value;
    if (!key || !element) return;
    const entry = enemiesCatalog[key];
    if (!entry) return;
    enemyResist.value = getEnemyResistFractionForElement(entry.resist, element);
  },
);

const spectroFrazzleStacks = computed({
  get() {
    const ch = currentCharacter.value as { spectroFrazzleStacks?: number };
    return ch.spectroFrazzleStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      spectroFrazzleStacks: value,
    });
  },
});

const aeroErosionStacks = computed({
  get() {
    const ch = currentCharacter.value as { aeroErosionStacks?: number };
    return ch.aeroErosionStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      aeroErosionStacks: value,
    });
  },
});

const havocBaneStacks = computed({
  get() {
    const ch = currentCharacter.value as { havocBaneStacks?: number };
    return ch.havocBaneStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      havocBaneStacks: value,
    });
  },
});

const fusionBurstStacks = computed({
  get() {
    const ch = currentCharacter.value as { fusionBurstStacks?: number };
    return ch.fusionBurstStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      fusionBurstStacks: value,
    });
  },
});

const electroFlareStacks = computed({
  get() {
    const ch = currentCharacter.value as { electroFlareStacks?: number };
    return ch.electroFlareStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      electroFlareStacks: value,
    });
  },
});

const electroRageStacks = computed({
  get() {
    const ch = currentCharacter.value as { electroRageStacks?: number };
    return ch.electroRageStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      electroRageStacks: value,
    });
  },
});

const glacioChafeStacks = computed({
  get() {
    const ch = currentCharacter.value as { glacioChafeStacks?: number };
    return ch.glacioChafeStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, {
      glacioChafeStacks: value,
    });
  },
});

const strainStacks = computed({
  get() {
    const ch = currentCharacter.value as { strainStacks?: number };
    return ch.strainStacks ?? 0;
  },
  set(value: number) {
    void characterStore.setCharacterData(props.character, { strainStacks: value });
  },
});

watchEffect(() => {
  emit("updated-enemy-data", {
    enemyBrowserKey: enemyBrowserKey.value || null,
    enemyLevel: enemyLevel.value,
    enemyBaseDef: enemyBaseDef.value,
    enemyResist: enemyResist.value,
    enemyType: enemyType.value,
    spectroFrazzleStacks: spectroFrazzleStacks.value,
    aeroErosionStacks: aeroErosionStacks.value,
    havocBaneStacks: havocBaneStacks.value,
    strainStacks: strainStacks.value,
    fusionBurstStacks: fusionBurstStacks.value,
    electroFlareStacks: electroFlareStacks.value,
    electroRageStacks: electroRageStacks.value,
    glacioChafeStacks: glacioChafeStacks.value,
  });
});
</script>

<style lang="scss" scoped>
.talent__label {
  font-size: 24px;
  font-weight: 700;
  position: absolute;
  top: -1.7rem;
  left: 0.5rem;
  z-index: 0;
}
.data-input--talents input {
  position: relative;
  z-index: 10;
}
</style>
