<template>
  <table class="calculator__stats table table-zebra">
    <tbody>
      <tr
        class="stat-hp"
        @click="emit('stat-selected', 'HP')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/hp.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("HP") }}</td>
        <td
          class="text-right"
          v-tooltip="{
            content: hpTooltipContent,
            html: true,
          }">
          {{ formatInt(totalHp) }}
        </td>
      </tr>
      <tr
        class="stat-atk"
        @click="emit('stat-selected', 'ATK')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td class="w-10">
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/atk.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("ATK") }}</td>
        <td
          class="text-right"
          v-tooltip="{
            content: atkTooltipContent,
            html: true,
          }">
          {{ formatInt(totalAtk) }}
        </td>
      </tr>
      <tr
        class="stat-def"
        @click="emit('stat-selected', 'DEF')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/def.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("DEF") }}</td>
        <td
          class="text-right"
          v-tooltip="{
            content: defTooltipContent,
            html: true,
          }">
          {{ formatInt(totalDef) }}
        </td>
      </tr>
      <tr
        class="stat-cr"
        @click="emit('stat-selected', 'Crit Rate')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/critrate.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Crit Rate") }}</td>
        <td class="text-right">{{ formatPercent(totalCritRate * 100) }}</td>
      </tr>
      <tr
        class="stat-cd"
        @click="emit('stat-selected', 'Crit DMG')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/critdamage.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Crit DMG") }}</td>
        <td class="text-right">{{ formatPercent(totalCritDmg * 100) }}</td>
      </tr>
      <tr
        class="stat-er"
        @click="emit('stat-selected', 'Energy Regen')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/energyregen.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Energy Regen") }}</td>
        <td class="text-right">{{ formatPercent(energyRegen * 100) }}</td>
      </tr>
      <tr
        class="stat-basic"
        @click="emit('stat-selected', 'Basic Attack DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/basicatkdmgbonus.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Basic Attack DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(basicAttackDmgBonus) }}</td>
      </tr>
      <tr
        class="stat-heavy"
        @click="emit('stat-selected', 'Heavy Attack DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/heavyatkdmgbonus.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Heavy Attack DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(heavyAttackDmgBonus) }}</td>
      </tr>
      <tr
        class="stat-skill"
        @click="emit('stat-selected', 'Resonance Skill DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/skilldmgbonus.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Resonance Skill DMG Bonus") }}</td>
        <td class="text-right">
          {{ formatPercent(resonanceSkillDmgBonus) }}
        </td>
      </tr>
      <tr
        class="stat-liberation"
        @click="emit('stat-selected', 'Resonance Liberation DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/liberationdmgbonus.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Resonance Liberation DMG Bonus") }}</td>
        <td class="text-right">
          {{ formatPercent(resonanceLiberationDmgBonus) }}
        </td>
      </tr>
      <tr
        v-if="showElement('Glacio')"
        class="stat-glacio"
        @click="emit('stat-selected', 'Glacio DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/glaciodmgbonus.png"
            class="glacio--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Glacio DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(glacio) }}</td>
      </tr>
      <tr
        v-if="showElement('Fusion')"
        class="stat-fusion"
        @click="emit('stat-selected', 'Fusion DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/fusiondmgbonus.png"
            class="fusion--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Fusion DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(fusion) }}</td>
      </tr>
      <tr
        v-if="showElement('Electro')"
        class="stat-electro"
        @click="emit('stat-selected', 'Electro DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/electrodmgbonus.png"
            class="electro--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Electro DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(electro) }}</td>
      </tr>
      <tr
        v-if="showElement('Aero')"
        class="stat-aero"
        @click="emit('stat-selected', 'Aero DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/aerodmgbonus.png"
            class="aero--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Aero DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(aero) }}</td>
      </tr>
      <tr
        v-if="showElement('Spectro')"
        class="stat-spectro"
        @click="emit('stat-selected', 'Spectro DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/spectrodmgbonus.png"
            class="spectro--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Spectro DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(spectro) }}</td>
      </tr>
      <tr
        v-if="showElement('Havoc')"
        class="stat-havoc"
        @click="emit('stat-selected', 'Havoc DMG Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/havocdmgbonus.png"
            class="havoc--active" />
        </td>
        <td class="stat-name">{{ statDisplayName("Havoc DMG Bonus") }}</td>
        <td class="text-right">{{ formatPercent(havoc) }}</td>
      </tr>
      <tr
        class="stat-healing"
        @click="emit('stat-selected', 'Healing Bonus')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/healingbonus.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Healing Bonus") }}</td>
        <td class="text-right">{{ formatPercent(healingBonus * 100) }}</td>
      </tr>
      <tr
        class="stat-tune-break-boost"
        @click="emit('stat-selected', 'Tune Break Boost')"
        :style="{ cursor: props.clickable ? 'pointer' : 'default' }">
        <td>
          <img
            src="https://ryanbenson.github.io/wuthering-waves-assets/images/tunebreakboost.png" />
        </td>
        <td class="stat-name">{{ statDisplayName("Tune Break Boost") }}</td>
        <td class="text-right">
          {{ formatInt((tuneBreakBoost || 0) * 100) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { formatInt, formatPercent, formatPlain } from "../i18n/formatNumber";
import { statDisplayName } from "../i18n/ui/labels";
import { getCharByName } from "../characters/characters";

const props = withDefaults(
  defineProps<{
    character: string;
    characterLevel: string;
    weaponAtk: number;
    totalAtk: number;
    totalAtkPercent: number;
    totalAtkFlat: number;
    totalHp: number;
    totalHpPercent: number;
    totalHpFlat: number;
    totalDef: number;
    totalDefPercent: number;
    totalDefFlat: number;
    totalCritRate: number;
    totalCritDmg: number;
    energyRegen: number;
    basicAttackDmgBonus: number;
    heavyAttackDmgBonus: number;
    resonanceSkillDmgBonus: number;
    resonanceLiberationDmgBonus: number;
    glacio: number;
    fusion: number;
    electro: number;
    aero: number;
    spectro: number;
    havoc: number;
    healingBonus: number;
    tuneBreakBoost: number;
    elementFilter?: string;
    /** Whether stat rows respond to clicks (cursor + emit "stat-selected"). Off for static contexts like the Build Card export image. */
    clickable?: boolean;
  }>(),
  { clickable: true },
);

const emit = defineEmits<{
  "stat-selected": [stat: string];
}>();

function showElement(element: string): boolean {
  return (
    !props.elementFilter ||
    props.elementFilter.toLowerCase() === element.toLowerCase()
  );
}

const baseHp = ref(0);
const baseAtk = ref(0);
const baseDef = ref(0);

const hpTooltipContent = computed(
  () =>
    `<span class="Highlight">${formatPlain(baseHp.value)}</span> * (1 + <span class="Highlight">${formatPlain(props.totalHpPercent)}%</span>) + <span class="Highlight">${formatPlain(props.totalHpFlat)}</span>`,
);

const atkTooltipContent = computed(
  () =>
    `(<span class="Highlight">${formatPlain(baseAtk.value)}</span> + <span class="Highlight">${formatPlain(props.weaponAtk)}</span>) * (1 + <span class="Highlight">${formatPlain(props.totalAtkPercent)}%</span>) + <span class="Highlight">${formatPlain(props.totalAtkFlat)}</span>`,
);

const defTooltipContent = computed(
  () =>
    `<span class="Highlight">${formatPlain(baseDef.value)}</span> * (1 + <span class="Highlight">${formatPlain(props.totalDefPercent)}%</span>) + <span class="Highlight">${formatPlain(props.totalDefFlat)}</span>`,
);

onMounted(async () => {
  const chosenChar = await getCharByName(props.character);
  if (chosenChar) {
    const { hp, attack, defense } = chosenChar.getCharacterStatsByLevel(
      props.characterLevel,
    );
    baseHp.value = hp;
    baseAtk.value = attack;
    baseDef.value = defense;
  }
});
</script>

<style lang="scss" scoped>
html[data-theme-style="light"] {
  td img {
    filter: contrast(0);
  }
  tr::before {
    filter: none !important;
  }
}
.calculator__stats {
  td {
    padding: 0.5rem;
    font-size: 16px;
  }

  tr {
    position: relative;

    &::before {
      content: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Cpath d='M96 160C96 142.3 110.3 128 128 128L512 128C529.7 128 544 142.3 544 160C544 177.7 529.7 192 512 192L128 192C110.3 192 96 177.7 96 160zM96 320C96 302.3 110.3 288 128 288L512 288C529.7 288 544 302.3 544 320C544 337.7 529.7 352 512 352L128 352C110.3 352 96 337.7 96 320zM544 480C544 497.7 529.7 512 512 512L128 512C110.3 512 96 497.7 96 480C96 462.3 110.3 448 128 448L512 448C529.7 448 544 462.3 544 480z'/%3E%3C/svg%3E");
      position: absolute;
      width: 1rem;
      height: 1rem;
      left: -1.25rem;
      top: 50%;
      transform: translateY(-50%);
      opacity: 0;
      transition: opacity 0.2s ease;
      filter: invert(100%);
    }
  }

  tr:hover::before {
    opacity: 0.6;
  }
}
</style>
