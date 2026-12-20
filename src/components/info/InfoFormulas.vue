<template>
  <div class="flex flex-col gap-7" data-test-info-formulas>
    <header class="flex flex-col gap-2 max-w-3xl">
      <h1 class="text-3xl sm:text-4xl leading-tight font-extrabold text-base-content">
        {{ t("info.formulas.title") }}

      </h1>
      <p class="text-lg leading-relaxed">
        {{ t("info.formulas.intro") }}

      </p>
    </header>

    <section class="bg-base-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-5" data-test-formula-walkthrough>
      <div class="flex flex-col gap-1.5">
        <div
          v-for="(step, stepIndex) in steps"
          :key="step.label"
          class="grid grid-cols-[minmax(0,1fr)_auto_5.5rem] sm:grid-cols-[13rem_5rem_minmax(0,1fr)_5.5rem] gap-x-3 gap-y-1 items-center sm:min-h-10"
          :data-test-formula-step="step.label">
          <span class="font-medium text-base-content">{{ t(`info.formulas.step.${STEP_KEYS[stepIndex]}`) }}</span>
          <span class="font-mono text-sm">{{ step.factor }}</span>
          <span class="col-span-3 row-start-2 sm:col-span-1 sm:row-start-auto h-5 rounded bg-base-300 overflow-hidden">
            <span
              class="block h-full rounded"
              :class="step.reduces ? 'bg-warning' : 'bg-primary'"
              :style="{ width: `${(step.total / maxTotal) * 100}%` }"></span>
          </span>
          <span class="font-mono tabular-nums text-right text-base-content" data-test-formula-total>
            {{ formatNumber(Math.round(step.total)) }}
          </span>
        </div>
      </div>
      <div class="grid gap-5 sm:grid-cols-3 pt-4 border-t border-base-300">
        <label class="form-control">
          <span class="flex justify-between gap-2 pb-1 font-medium">{{ t("info.formulas.step.atk") }} <span class="font-mono">{{ attack }}</span></span>
          <input v-model.number="attack" type="range" min="500" max="4000" step="50" class="range range-primary range-sm" data-test-formula-attack />
        </label>
        <label class="form-control">
          <span class="flex justify-between gap-2 pb-1 font-medium">{{ t("info.formulas.step.bonus") }} <span class="font-mono">{{ bonusPercent }}%</span></span>
          <input v-model.number="bonusPercent" type="range" min="0" max="150" step="5" class="range range-primary range-sm" data-test-formula-bonus />
        </label>
        <label class="form-control">
          <span class="flex justify-between gap-2 pb-1 font-medium">{{ t("info.formulas.step.resist") }} <span class="font-mono">{{ resistPercent }}%</span></span>
          <input v-model.number="resistPercent" type="range" min="0" max="40" step="5" class="range range-primary range-sm" data-test-formula-resist />
        </label>
      </div>
      <p class="text-sm leading-relaxed">
        {{ t("info.formulas.sample", { mv: SAMPLE_MOTION_VALUE * 100, critDmg: SAMPLE_CRIT_DAMAGE * 100, level: SAMPLE_LEVEL }) }}
      </p>
    </section>

    <section class="grid gap-4 lg:grid-cols-2 items-start">
      <div v-for="group in formulaGroups" :key="group.key" class="bg-base-200 rounded-2xl p-4 sm:p-6 flex flex-col gap-4 min-w-0">
        <h2 class="text-xl font-bold">{{ t(`info.formulas.groups.${group.key}`) }}</h2>
        <div v-for="block in group.blocks" :key="block.key" class="min-w-0">
          <div class="font-semibold text-base-content mb-1">{{ t(`info.formulas.blocks.${block.key}`) }}</div>
          <p v-if="block.note" class="text-sm leading-relaxed mb-1.5">{{ t(`info.formulas.notes.${block.key}`) }}</p>
          <div
            v-if="block.expr"
            class="bg-base-100 rounded-lg p-3 font-mono text-sm overflow-x-auto"
            v-html="styleFormula(block.expr)"></div>
          <div v-if="block.example" class="text-xs mt-1 font-mono overflow-x-auto">
            {{ t("info.formulas.example", { example: block.example }) }}

          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatNumber } from "../../i18n/formatNumber";
import { useUiText } from "../../i18n/ui";
import { computed, ref } from "vue";
import { useDocumentTitle } from "../../composables/useDocumentTitle";
import {
  SAMPLE_CRIT_DAMAGE,
  SAMPLE_LEVEL,
  SAMPLE_MOTION_VALUE,
  buildSampleHitSteps,
} from "../../utils/formulaWalkthrough";

const { t } = useUiText();

useDocumentTitle(
  "Formulas — Wuthering Waves Calculator & Optimizer",
  "The damage, defense, resistance, healing, and negative status (DoT) formulas used by the Wuthering Waves Calculator & Optimizer.",
);

const attack = ref(2600);
const bonusPercent = ref(60);
const resistPercent = ref(10);
const steps = computed(() =>
  buildSampleHitSteps({
    attack: attack.value,
    damageBonus: bonusPercent.value / 100,
    enemyResist: resistPercent.value / 100,
  }),
);
const maxTotal = computed(() => Math.max(...steps.value.map((step) => step.total)));

// Message keys for the walkthrough's steps, in buildSampleHitSteps' order.
const STEP_KEYS = ["atk", "mv", "bonus", "critDmg", "defense", "resist"];

interface FormulaBlock {
  key: string;
  label: string;
  note?: string;
  expr?: string;
  example?: string;
}

const formulaGroups: { key: string; title: string; blocks: FormulaBlock[] }[] = [
  {
    key: "steps",
    title: "Each step, exactly",
    blocks: [
      {
        key: "full",
        label: "The full formula",
        expr: "totalAttack * MV * totalAmplify * totalDamageBonus * crit * defenseMultiplier * resistMultiplier",
      },
      {
        key: "atk",
        label: "ATK (or HP/DEF)",
        expr: "(characterAttack + weaponAttack) * (1 + allAtkPercent) + allFlatAttack",
      },
      {
        key: "mv",
        label: "MV",
        expr: "(motionValue + additionalMV) * (1 + MVMultipliers)",
      },
      {
        key: "amplify",
        label: "Amplify",
        expr: "(1 + allAmplify)",
      },
      {
        key: "bonus",
        label: "Damage Bonus",
        expr: "(1 + elementalDmgBonus + attackDmgBonus + skillSpecificDmgBonus ...)",
      },
      {
        key: "crit",
        label: "Crit",
        note: "Looking at no-crit? Ignore this, or use 1. Looking for crit damage? Use totalCritDamage, and do not add 1 to it.",
      },
    ],
  },
  {
    key: "enemy",
    title: "What the enemy takes away, and other damage",
    blocks: [
      {
        key: "enemyDef",
        label: "Enemy DEF",
        note: "The base DEF depends on the enemy's Defense Level, shown by its HP bar: 800 for level 2 (most enemies), usually 1600 for level 3. Round the result down.",
        expr: "enemyBaseDef * (1 + 0.01 * (enemyLevel - 1))",
      },
      {
        key: "defense",
        label: "Defense Multiplier",
        note: "Tune Concord DMG ignores all of the enemy's DEF, so its Defense Multiplier is always 1.",
        expr:
          "(800 + 8 * charLevel) / (800 + 8 * charLevel + enemyDef * (1 - defIgnore) * (1 - defReduction))",
      },
      {
        key: "resist",
        label: "Resistance Multiplier",
        note: "If resistanceReduction pushes total resistance under 0, the remainder is halved.",
        expr: "(1 - resistance + resistanceReduction)",
      },
      {
        key: "healing",
        label: "Shields & Healing",
        expr: "(MV% * finalAtkDefHpVal + flatBase) * (1 + totalHealBonus)",
      },
      {
        key: "status",
        label: "Negative Status DMG (Fusion, Frazzle, Erosion, Chafe, Flare)",
        note: "Damage-over-time effects from stacking a status - Fusion Burst, Spectro Frazzle, Aero Erosion, Glacio Chafe, Electro Flare - use a level-based constant instead of ATK. DEF Ignore and Resist Ignore don't apply to this damage type.",
        expr: "levelConstant * (MV / 10000) * (1 + talentMultiplier) * defenseMultiplier * resistMultiplier * (1 + totalAmplify)",
        example:
          "285560 = 3674 × (1 + 850.00%) × (139726 ÷ 10000) × 61.9619097312% × 90.0% × (1 + 5.0%)",
      },
    ],
  },
];

/**
 * Light syntax-highlighting for a formula string: identifiers get the
 * primary accent color, math operators/parens are dimmed. Safe to render
 * with v-html - every input is a hardcoded constant string above, never
 * user data.
 */
function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function styleFormula(expr: string): string {
  return expr
    .split(/(\s*[*/+\-()]\s*)/g)
    .map((token) => {
      if (!token) return "";
      const trimmed = token.trim();
      if (/^[*/+\-()]$/.test(trimmed)) {
        return `<span class="opacity-35">${escapeHtml(token)}</span>`;
      }
      if (/^[A-Za-z][A-Za-z0-9]*%?$/.test(trimmed)) {
        return `<span class="text-primary font-semibold">${escapeHtml(token)}</span>`;
      }
      return escapeHtml(token);
    })
    .join("");
}
</script>
