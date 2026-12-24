<template>
  <Nav cur-page="convene" :disable-mobile-nav="true"></Nav>
  <div class="page-convene w-full px-4 py-6 md:px-6 lg:px-10 text-base-content">
    <header v-if="isV3" class="mb-8 max-w-4xl flex flex-col gap-3" data-test-convene-intro>
      <h1 class="text-2xl md:text-3xl font-semibold">{{ t("convene.title") }}</h1>
      <p class="text-base-content/80 text-sm md:text-base">
        {{ t("convene.intro") }}

      </p>
      <div>
        <button
          type="button"
          class="btn btn-sm btn-outline"
          data-test-convene-method
          @click="openGuide('convene-odds', 'convene')">
          {{ t("convene.howOdds") }}

        </button>
      </div>
    </header>
    <header v-else class="mb-8 max-w-4xl">
      <h1 class="text-2xl md:text-3xl font-semibold mb-2">{{ t("convene.title") }}</h1>
      <p class="text-base-content/80 text-sm md:text-base space-y-3">
        <span class="block">
          {{ t("convene.classic.intro") }}
        </span>
        <span class="block">
          <strong class="text-base-content">{{ t("convene.character") }}</strong>
          {{ t("convene.classic.character") }}
        </span>
        <span class="block">
          <strong class="text-base-content">{{ t("convene.weapon") }}</strong>
          {{ t("convene.classic.weapon") }}
        </span>
        <span class="block text-xs opacity-70">
          {{ t("convene.classic.curve") }}
        </span>
      </p>
    </header>

    <div
      class="convene-layout grid gap-6 lg:gap-8 grid-cols-1 lg:grid-cols-[1fr_min(34rem,44vw)] xl:grid-cols-[1fr_min(36rem,38vw)] 2xl:grid-cols-[1fr_40rem] items-start">
      <div class="card bg-base-200 shadow-lg min-w-0">
        <div class="card-body gap-4">
          <h2 class="card-title text-lg">{{ t("convene.resources") }}</h2>
          <label class="form-control w-full">
            <span class="label-text">{{ t("convene.astrite") }}</span>
            <input
              v-model.number="astrite"
              type="number"
              min="0"
              step="160"
              class="input input-bordered w-full"
              data-test-convene-astrite />
          </label>
          <label class="form-control w-full">
            <span class="label-text">{{ t("convene.lunite") }}</span>
            <input
              v-model.number="lunite"
              type="number"
              min="0"
              step="160"
              class="input input-bordered w-full"
              data-test-convene-lunite />
          </label>
          <label class="form-control w-full">
            <span class="label-text">{{ t("convene.wishes") }}</span>
            <input
              v-model.number="extraWishes"
              type="number"
              min="0"
              class="input input-bordered w-full"
              data-test-convene-wishes />
          </label>

          <div class="divider my-0">{{ t("convene.daysDivider") }}</div>
          <p class="text-xs opacity-70">
            {{
              t("convene.dailiesNote", {
                base: DAILY_ASTRITE_BASE,
                extra: DAILY_ASTRITE_SUBSCRIPTION_EXTRA,
                total: dailyAstriteIfSubscribed,
              })
            }}
          </p>
          <label class="form-control w-full">
            <span class="label-text">{{ t("convene.daysUntil") }}</span>
            <input
              v-model.number="daysUntilPull"
              type="number"
              min="0"
              step="1"
              class="input input-bordered w-full"
              data-test-convene-days />
          </label>
          <label class="label cursor-pointer justify-start gap-3">
            <input v-model="dailiesLuniteSubscription" type="checkbox" class="checkbox" />
            <span class="label-text">{{ t("convene.subscription", { extra: DAILY_ASTRITE_SUBSCRIPTION_EXTRA }) }}</span>
          </label>

          <div class="divider my-0">{{ t("convene.weeklyDivider") }}</div>
          <p class="text-xs opacity-70">
            {{ t("convene.weeklyNote") }}

          </p>
          <label class="form-control w-full">
            <span class="label-text text-xs">
              {{ t("convene.fantasies", { n: ASTRITE_FANTASIES_THOUSAND_GATEWAYS }) }}

            </span>
            <input
              v-model.number="runsFantasiesThousandGateways"
              type="number"
              min="0"
              step="1"
              class="input input-bordered input-sm w-full"
              data-test-convene-runs-fantasies />
          </label>
          <label class="form-control w-full">
            <span class="label-text text-xs">
              {{ t("convene.tower", { n: ASTRITE_TOWER_OF_ADVERSITY }) }}

            </span>
            <input
              v-model.number="runsTowerOfAdversity"
              type="number"
              min="0"
              step="1"
              class="input input-bordered input-sm w-full"
              data-test-convene-runs-tower />
          </label>
          <label class="form-control w-full">
            <span class="label-text text-xs">
              {{ t("convene.wastes", { n: ASTRITE_WHIMPERING_WASTES }) }}

            </span>
            <input
              v-model.number="runsWhimperingWastes"
              type="number"
              min="0"
              step="1"
              class="input input-bordered input-sm w-full"
              data-test-convene-runs-wastes />
          </label>

          <div class="divider my-0">{{ t("convene.eventsDivider") }}</div>
          <p class="text-xs opacity-70">
            {{ t("convene.eventsNote") }}

          </p>
          <div class="flex flex-col gap-2">
            <div
              v-for="(ev, evIdx) in eventAstriteRows"
              :key="ev.id"
              class="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end p-3 rounded-lg bg-base-300/50">
              <label class="form-control flex-1 min-w-0">
                <span class="label-text text-xs">{{ t("convene.eventSource") }}</span>
                <input
                  v-model="ev.name"
                  type="text"
                  class="input input-bordered input-sm w-full"
                  :placeholder="t('convene.eventPlaceholder')"
                  data-test-convene-event-name />
              </label>
              <label class="form-control w-full sm:w-36 shrink-0">
                <span class="label-text text-xs">{{ t("convene.astrite") }}</span>
                <input
                  v-model.number="ev.astrite"
                  type="number"
                  min="0"
                  step="1"
                  class="input input-bordered input-sm w-full"
                  data-test-convene-event-astrite />
              </label>
              <button
                type="button"
                class="btn btn-ghost btn-sm text-error sm:self-end shrink-0"
                @click="removeEventAstriteRow(evIdx)">
                {{ t("convene.remove") }}
              </button>
            </div>
            <button type="button" class="btn btn-outline btn-sm w-fit" @click="addEventAstriteRow">
              {{ t("convene.addEvent") }}

            </button>
          </div>

          <div class="divider my-0">{{ t("convene.topUpsDivider") }}</div>
          <p class="text-xs opacity-70">
            <template v-for="(part, i) in topUpsNoteParts" :key="i">
              <em v-if="part.slot === 'first'">{{ t("convene.topUpsNoteFirst") }}</em>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>
          <div class="flex flex-col gap-3">
            <div
              v-for="(row, idx) in topUpLines"
              :key="row.id"
              class="flex flex-col gap-3 p-3 rounded-lg bg-base-300/50">
              <div class="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
                <label class="form-control flex-1 min-w-0">
                  <span class="label-text text-xs">{{ t("convene.bundle") }}</span>
                  <AppRichSelect
                    v-model="row.tierIndex"
                    :options="tierSelectOptions"
                    :aria-label="t('convene.bundleAria')"
                    class="w-full" />
                </label>
                <label class="form-control w-full sm:w-28 shrink-0">
                  <span class="label-text text-xs">{{ t("convene.qty") }}</span>
                  <input
                    v-model.number="row.quantity"
                    type="number"
                    min="0"
                    step="1"
                    class="input input-bordered input-sm w-full" />
                </label>
                <button
                  type="button"
                  class="btn btn-ghost btn-sm text-error sm:self-end shrink-0"
                  @click="removeTopUpLine(idx)">
                  {{ t("convene.remove") }}
              </button>
              </div>
              <label class="label cursor-pointer justify-start gap-3 py-0 min-h-0">
                <input v-model="row.firstPurchaseBonus" type="checkbox" class="checkbox checkbox-sm mt-0.5 shrink-0" />
                <span class="label-text text-xs leading-snug whitespace-normal text-left">
                  {{ t("convene.firstBonus") }}

                </span>
              </label>
            </div>
            <button type="button" class="btn btn-outline btn-sm w-fit" @click="addTopUpLine">
              {{ t("convene.addTopUp") }}

            </button>
          </div>
          <p v-if="topUpLines.length > 0" class="text-xs opacity-80">
            <template v-for="(part, i) in topUpParts" :key="i">
              <strong v-if="part.slot === 'lunite'">{{ plainNumber(luniteFromTopUps) }}</strong>
              <strong v-else-if="part.slot === 'usd'">${{ formatPlain(topUpUsdTotal.toFixed(2)) }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>

          <p class="text-sm opacity-80">
            {{ t("convene.totalWishes") }}
            <strong>{{ plainNumber(totalWishes) }}</strong>
            <br />
            <span class="text-xs">
              {{ t("convene.astriteFor") }} <strong>{{ plainNumber(totalAstriteForWishes) }}</strong>
              {{ astriteBreakdown }}
              <br />
              {{ t("convene.luniteFor") }} <strong>{{ plainNumber(totalLuniteForWishes) }}</strong>
              {{ t("convene.luniteBreakdown", { onHand: plainNumber(luniteOnHand), topUps: plainNumber(luniteFromTopUps) }) }}
              <br />
              {{ t("convene.wishesLine", { wishes: plainNumber(wishesFromCurrency), cost: ASTRITE_PER_WISH, extra: plainNumber(extraWishes) }) }}
            </span>
          </p>

          <div class="divider my-0">{{ t("convene.banner") }}</div>
          <div class="btn-group w-full">
            <button
              type="button"
              class="btn flex-1"
              :class="mode === 'character' ? 'btn-active' : ''"
              @click="mode = 'character'">
              {{ t("convene.character") }}
            </button>
            <button
              type="button"
              class="btn flex-1"
              :class="mode === 'weapon' ? 'btn-active' : ''"
              @click="mode = 'weapon'">
              {{ t("convene.weapon") }}
            </button>
          </div>

          <label class="form-control w-full">
            <span class="label-text">
              {{ mode === "character" ? t("convene.targetResonance") : t("convene.targetRefinement") }}
            </span>
            <AppRichSelect
              v-model="targetIndex"
              :options="targetSelectOptions"
              :aria-label="t('convene.targetAria')"
              class="w-full" />
          </label>
          <p class="text-xs opacity-70">
            {{ mode === "character" ? t("convene.targetNoteCharacter") : t("convene.targetNoteWeapon") }}
          </p>

          <details class="collapse collapse-arrow bg-base-300 rounded-lg">
            <summary class="collapse-title font-medium text-sm">{{ t("convene.advanced") }}</summary>
            <div class="collapse-content flex flex-col gap-3 pt-2">
              <label class="form-control w-full">
                <span class="label-text">
                  {{ mode === "character" ? t("convene.ownedCharacter") : t("convene.ownedWeapon") }}
                </span>
                <AppRichSelect
                  v-model="currentOwnedIndex"
                  :options="currentOwnedSelectOptions"
                  :aria-label="t('convene.ownedAria')"
                  class="w-full" />
              </label>
              <p v-if="additionalCopiesNeeded > 0" class="text-xs opacity-70">
                <template v-for="(part, i) in needParts" :key="i">
                  <strong v-if="part.slot === 'n'">{{ additionalCopiesNeeded }}</strong>
                  <template v-else>{{ part.text }}</template>
                </template>
              </p>
              <label class="form-control w-full">
                <span class="label-text">
                  {{ t("convene.pity", { max: maxFiveStarPityInput }) }}

                </span>
                <input
                  v-model.number="startingPity"
                  type="number"
                  min="0"
                  :max="maxFiveStarPityInput"
                  class="input input-bordered w-full" />
              </label>
              <label v-if="mode === 'character'" class="label cursor-pointer justify-start gap-3">
                <input v-model="guaranteedNextFeatured" type="checkbox" class="checkbox" />
                <span class="label-text">{{ t("convene.guaranteed") }}</span>
              </label>
            </div>
          </details>
        </div>
      </div>

      <aside
        class="card bg-base-200 shadow-lg min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
        <div class="card-body gap-4 flex flex-col">
          <h2 class="card-title text-lg shrink-0">{{ t("convene.results") }}</h2>
          <div class="results-content shrink-0">
            <p
              v-if="additionalCopiesNeeded > 0 && totalWishes <= 0"
              class="text-warning">
              {{ t("convene.addToSimulate") }}

            </p>
            <template v-else-if="additionalCopiesNeeded <= 0">
              <p class="text-lg text-success">
                {{ t("convene.alreadyMet", { goal: goalLabel }) }}

              </p>
              <p v-if="totalWishes > 0" class="text-sm opacity-80">
                {{ averageLabel }}
                <strong>{{ formatNumber(result.meanFeatured, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
              </p>
              <p class="text-xs opacity-60">
                {{ t("convene.basedOn", { n: formatNumber(iterations) }) }}
              </p>
            </template>
            <template v-else>
              <p class="text-lg">
                {{ t("convene.chanceGoal") }}

                <strong class="text-primary">{{ formatPct(result.targetMetRate) }}</strong>
              </p>
              <p class="text-sm opacity-80">
                {{ averageLabel }}
                <strong>{{ formatNumber(result.meanFeatured, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</strong>
              </p>
              <p class="text-xs opacity-60">
                {{ t("convene.basedOn", { n: formatNumber(iterations) }) }}
              </p>
            </template>
          </div>

          <div class="divider my-0 shrink-0"></div>
          <h3 class="font-semibold text-base shrink-0">{{ t("convene.milestones") }}</h3>
          <p class="text-sm opacity-70 shrink-0">
            <template v-for="(part, i) in milestonesNoteParts" :key="i">
              <em v-if="part.slot === 'atLeast'">{{ t("convene.milestonesAtLeast") }}</em>
              <em v-else-if="part.slot === 'additional'">{{ t("convene.milestonesAdditional") }}</em>
              <template v-else>{{ part.text }}</template>
            </template>
          </p>
          <div
            v-if="totalWishes > 0 && result.stepProbabilities.length"
            class="convene-chart-wrap w-full flex-1 min-h-[280px] max-h-[min(52vh,520px)]">
            <canvas ref="chartCanvas" class="block w-full h-full"></canvas>
          </div>
          <p v-else class="text-sm opacity-50 italic py-8 text-center border border-dashed border-base-content/20 rounded-lg">
            {{ t("convene.chartEmpty") }}

          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatNumber, formatPlain } from "../i18n/formatNumber";
import { i18n } from "../i18n/ui";
import { messageParts } from "../i18n/ui/messageParts";
import { useUiText } from "../i18n/ui";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from "vue";
import Chart from "chart.js/auto";
import Nav from "../components/navigation/Nav.vue";
import { useGuideDrawer } from "../composables/useGuideDrawer";
import { useSettingsStore } from "../stores/settings";
import { isV3UiEnabled } from "../utils/uiVersion";
import AppRichSelect, {
  type AppRichSelectOption,
} from "../components/AppRichSelect.vue";
import {
  ASTRITE_PER_WISH,
  MAX_PULLS_SINCE_LAST_FIVE,
  runMonteCarlo,
  type ConveneMode,
  type ConveneSimulationResult,
} from "../convene/simulateConvene";

const { openGuide } = useGuideDrawer();
const settingsStore = useSettingsStore();
const isV3 = computed(() => isV3UiEnabled(settingsStore));
import {
  DAILY_ASTRITE_BASE,
  DAILY_ASTRITE_SUBSCRIPTION_EXTRA,
  LUNITE_TOPUP_TIERS,
  luniteFromTopUpLine,
  usdFromTopUpLine,
} from "../convene/luniteTopUps";
import {
  ASTRITE_FANTASIES_THOUSAND_GATEWAYS,
  ASTRITE_TOWER_OF_ADVERSITY,
  ASTRITE_WHIMPERING_WASTES,
  astriteFromStaticContentRuns,
} from "../convene/contentAstrite";
import { useDocumentTitle } from "../composables/useDocumentTitle";

const { t } = useUiText();

useDocumentTitle(
  "Convene odds — Wuthering Waves Calculator & Optimizer",
  "Estimate your chance of pulling featured 5★ resonators and weapons in Wuthering Waves from your Astrite, Lunite and wishes.",
);

interface TopUpLineRow {
  id: number;
  tierIndex: number;
  quantity: number;
  firstPurchaseBonus: boolean;
}

interface EventAstriteRow {
  id: number;
  name: string;
  astrite: number;
}

const EMPTY_RESULT: ConveneSimulationResult = {
  targetMetRate: 0,
  meanFeatured: 0,
  stepProbabilities: [],
};

const astrite = ref(0);
const lunite = ref(0);
const extraWishes = ref(0);
const mode = ref<ConveneMode>("character");
/** S0 => 0, S6 => 6 (copies = index + 1). -1 = no copy yet. */
const currentOwnedIndex = ref(-1);
/** S0 => 0, S6 => 6 (copies = index + 1) */
const targetIndex = ref(0);
const startingPity = ref(0);
const guaranteedNextFeatured = ref(false);
const result = ref<ConveneSimulationResult>({ ...EMPTY_RESULT });
const iterations = ref(20_000);
const debounceId = ref<ReturnType<typeof setTimeout> | null>(null);
const maxFiveStarPityInput = ref(MAX_PULLS_SINCE_LAST_FIVE);
const daysUntilPull = ref(0);
const dailiesLuniteSubscription = ref(false);
const topUpLines = ref<TopUpLineRow[]>([]);
const nextTopUpLineId = ref(1);
const runsFantasiesThousandGateways = ref(0);
const runsTowerOfAdversity = ref(0);
const runsWhimperingWastes = ref(0);
const eventAstriteRows = ref<EventAstriteRow[]>([]);
const nextEventAstriteRowId = ref(1);
const chartCanvas = ref<HTMLCanvasElement | null>(null);

const daysUntilPullRounded = computed(() =>
  Math.max(0, Math.floor(Number(daysUntilPull.value) || 0)),
);

const dailyAstriteRate = computed(
  () =>
    DAILY_ASTRITE_BASE +
    (dailiesLuniteSubscription.value ? DAILY_ASTRITE_SUBSCRIPTION_EXTRA : 0),
);

const dailyAstriteIfSubscribed = computed(
  () => DAILY_ASTRITE_BASE + DAILY_ASTRITE_SUBSCRIPTION_EXTRA,
);

const astriteOnHand = computed(() =>
  Math.max(0, Math.floor(Number(astrite.value) || 0)),
);

const luniteOnHand = computed(() =>
  Math.max(0, Math.floor(Number(lunite.value) || 0)),
);

const astriteFromDailies = computed(
  () => daysUntilPullRounded.value * dailyAstriteRate.value,
);

const astriteFromStaticContent = computed(() =>
  astriteFromStaticContentRuns(
    runsFantasiesThousandGateways.value,
    runsTowerOfAdversity.value,
    runsWhimperingWastes.value,
  ),
);

const astriteFromCustomEvents = computed(() => {
  let sum = 0;
  for (const row of eventAstriteRows.value) {
    sum += Math.max(0, Math.floor(Number(row.astrite) || 0));
  }
  return sum;
});

const totalAstriteForWishes = computed(
  () =>
    astriteOnHand.value +
    astriteFromDailies.value +
    astriteFromStaticContent.value +
    astriteFromCustomEvents.value,
);

const luniteFromTopUps = computed(() => {
  let sum = 0;
  for (const row of topUpLines.value) {
    const ti = Math.min(
      LUNITE_TOPUP_TIERS.length - 1,
      Math.max(0, Math.floor(row.tierIndex)),
    );
    const tier = LUNITE_TOPUP_TIERS[ti];
    if (!tier) continue;
    sum += luniteFromTopUpLine(tier, row.quantity, row.firstPurchaseBonus);
  }
  return sum;
});

const topUpUsdTotal = computed(() => {
  let sum = 0;
  for (const row of topUpLines.value) {
    const ti = Math.min(
      LUNITE_TOPUP_TIERS.length - 1,
      Math.max(0, Math.floor(row.tierIndex)),
    );
    const tier = LUNITE_TOPUP_TIERS[ti];
    if (!tier) continue;
    sum += usdFromTopUpLine(tier, row.quantity);
  }
  return sum;
});

const totalLuniteForWishes = computed(
  () => luniteOnHand.value + luniteFromTopUps.value,
);

const wishesFromCurrency = computed(() =>
  Math.floor(
    (totalAstriteForWishes.value + totalLuniteForWishes.value) /
      ASTRITE_PER_WISH,
  ),
);

const totalWishes = computed(
  () =>
    wishesFromCurrency.value +
    Math.max(0, Math.floor(Number(extraWishes.value) || 0)),
);

/** Promotional copies already owned (0 if you do not have the unit yet). */
const copiesOwnedBefore = computed(() => {
  if (currentOwnedIndex.value < 0) return 0;
  return currentOwnedIndex.value + 1;
});

const additionalCopiesNeeded = computed(() => {
  const targetCopies = targetIndex.value + 1;
  return Math.max(0, targetCopies - copiesOwnedBefore.value);
});

const goalLabel = computed(() =>
  mode.value === "character"
    ? `S${targetIndex.value}`
    : `R${targetIndex.value}`,
);

// Text built from several numbers, in the language showing (#784).
const astriteBreakdown = computed(() => {
  const parts = [
    t(
      "convene.astriteBreakdown",
      {
        onHand: plainNumber(astriteOnHand.value),
        dailies: plainNumber(astriteFromDailies.value),
        days: daysUntilPullRounded.value,
        rate: dailyAstriteRate.value,
      },
      daysUntilPullRounded.value,
    ),
  ];
  if (astriteFromStaticContent.value > 0) {
    parts.push(t("convene.fromContent", { n: plainNumber(astriteFromStaticContent.value) }));
  }
  if (astriteFromCustomEvents.value > 0) {
    parts.push(t("convene.fromEvents", { n: plainNumber(astriteFromCustomEvents.value) }));
  }
  return t("convene.breakdownWrap", { text: parts.join(" + ") });
});
const needParts = computed(() =>
  messageParts(
    (values) => t("convene.need", values, additionalCopiesNeeded.value),
    ["n"],
    { goal: goalLabel.value },
  ),
);
const averageLabel = computed(() =>
  mode.value === "character"
    ? t("convene.averageCharacter", { n: plainNumber(totalWishes.value) })
    : t("convene.averageWeapon", { n: plainNumber(totalWishes.value) }),
);
const topUpsNoteParts = computed(() => messageParts((values) => t("convene.topUpsNote", values), ["first"]));
const milestonesNoteParts = computed(() =>
  messageParts((values) => t("convene.milestonesNote", values), ["atLeast", "additional"]),
);
const topUpParts = computed(() => messageParts((values) => t("convene.topUpsTotal", values), ["lunite", "usd"]));

const currentOwnershipOptions = computed((): { value: number; label: string }[] => {
  const out: { value: number; label: string }[] = [
    {
      value: -1,
      label:
        mode.value === "character"
          ? t("convene.noCopyCharacter")
          : t("convene.noCopyWeapon"),
    },
  ];
  const max = mode.value === "character" ? 6 : 5;
  for (let i = 0; i <= max; i++) {
    if (mode.value === "character") {
      out.push({
        value: i,
        label: t("convene.ownedOption", { level: `S${i}`, n: i + 1 }, i + 1),
      });
    } else {
      out.push({
        value: i,
        label: t("convene.ownedOption", { level: `R${i}`, n: i + 1 }, i + 1),
      });
    }
  }
  return out;
});

const targetOptions = computed((): { value: number; label: string }[] => {
  const n = mode.value === "character" ? 7 : 6;
  const out: { value: number; label: string }[] = [];
  for (let i = 0; i < n; i++) {
    if (mode.value === "character") {
      out.push({
        value: i,
        label: t("convene.targetOption", { level: `S${i}`, n: i + 1 }, i + 1),
      });
    } else {
      out.push({
        value: i,
        label: t("convene.targetOption", { level: `R${i}`, n: i + 1 }, i + 1),
      });
    }
  }
  return out;
});

const currentOwnedSelectOptions = computed((): AppRichSelectOption[] =>
  currentOwnershipOptions.value.map((opt) => ({
    value: opt.value,
    label: opt.label,
  })),
);

const targetSelectOptions = computed((): AppRichSelectOption[] =>
  targetOptions.value.map((opt) => ({
    value: opt.value,
    label: opt.label,
  })),
);

const tierSelectOptions = computed((): AppRichSelectOption[] =>
  LUNITE_TOPUP_TIERS.map((tier, ti) => ({
    value: ti,
    label: t("convene.tierOption", {
      price: `$${formatPlain(tier.priceUsd.toFixed(2))}`,
      normal: plainNumber(tier.totalNormal),
      bonus: plainNumber(tier.totalFirstBonus),
    }),
  })),
);

/** A count written without grouping, as these totals always were ("16000"), in the language's digits. */
function plainNumber(n: number): string {
  return formatNumber(n, { useGrouping: false });
}

function formatPct(x: number): string {
  return `${formatNumber(100 * x, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

function destroyChart() {
  const canvas = chartCanvas.value;
  if (canvas) {
    const existing = Chart.getChart(canvas);
    if (existing) existing.destroy();
  }
}

function renderChart() {
  const canvas = chartCanvas.value;
  if (!canvas || !result.value.stepProbabilities.length) {
    destroyChart();
    return;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  destroyChart();

  // Labels in the language showing (#784); simulateConvene keeps its English label.
  const labels = result.value.stepProbabilities.map((s) =>
    t(
      "convene.chartLabel",
      { n: s.copies, level: `${mode.value === "character" ? "S" : "R"}${copiesOwnedBefore.value + s.copies - 1}` },
      s.copies,
    ),
  );
  const values = result.value.stepProbabilities.map(
    (s) => Math.round(s.probability * 1000) / 10,
  );

  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: t("convene.chartChance"),
          data: values,
          backgroundColor: "rgba(56, 189, 248, 0.55)",
          borderColor: "rgba(56, 189, 248, 1)",
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          title: { display: true, text: t("convene.chartProbability") },
        },
        x: {
          ticks: { maxRotation: 45, minRotation: 0 },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(ctx) {
              return ` ${plainNumber(ctx.parsed.y ?? 0)}%`;
            },
          },
        },
      },
    },
  });
}

function runSim() {
  const pity = Math.min(
    MAX_PULLS_SINCE_LAST_FIVE,
    Math.max(0, Math.floor(Number(startingPity.value) || 0)),
  );
  const baseParams = {
    wishes: Math.max(0, totalWishes.value),
    mode: mode.value,
    startingPity: pity,
    guaranteedNextFeatured:
      mode.value === "character" && guaranteedNextFeatured.value,
    copiesOwnedBefore: copiesOwnedBefore.value,
  };

  if (additionalCopiesNeeded.value <= 0) {
    result.value = runMonteCarlo(
      { ...baseParams, maxCopies: 0 },
      iterations.value,
    );
    void nextTick(() => renderChart());
    return;
  }

  if (totalWishes.value <= 0) {
    result.value = { ...EMPTY_RESULT };
    void nextTick(() => renderChart());
    return;
  }

  result.value = runMonteCarlo(
    { ...baseParams, maxCopies: additionalCopiesNeeded.value },
    iterations.value,
  );
}

function scheduleSim() {
  if (debounceId.value) clearTimeout(debounceId.value);
  debounceId.value = setTimeout(() => {
    debounceId.value = null;
    runSim();
  }, 280);
}

function addTopUpLine() {
  topUpLines.value.push({
    id: nextTopUpLineId.value++,
    tierIndex: LUNITE_TOPUP_TIERS.length - 1,
    quantity: 1,
    firstPurchaseBonus: false,
  });
}

function removeTopUpLine(index: number) {
  topUpLines.value.splice(index, 1);
}

function addEventAstriteRow() {
  eventAstriteRows.value.push({
    id: nextEventAstriteRowId.value++,
    name: "",
    astrite: 0,
  });
}

function removeEventAstriteRow(index: number) {
  eventAstriteRows.value.splice(index, 1);
}

watch(astrite, scheduleSim);
// Redraw the chart's labels when the language changes.
watch(
  () => i18n.global.locale.value,
  () => void nextTick(() => renderChart()),
);
watch(lunite, scheduleSim);
watch(extraWishes, scheduleSim);
watch(daysUntilPull, scheduleSim);
watch(dailiesLuniteSubscription, scheduleSim);
watch(topUpLines, scheduleSim, { deep: true });
watch(runsFantasiesThousandGateways, scheduleSim);
watch(runsTowerOfAdversity, scheduleSim);
watch(runsWhimperingWastes, scheduleSim);
watch(eventAstriteRows, scheduleSim, { deep: true });
watch(mode, () => {
  if (targetIndex.value >= targetOptions.value.length) {
    targetIndex.value = Math.max(0, targetOptions.value.length - 1);
  }
  const maxOwned = mode.value === "character" ? 6 : 5;
  if (currentOwnedIndex.value > maxOwned) {
    currentOwnedIndex.value = maxOwned;
  }
  scheduleSim();
});
watch(currentOwnedIndex, scheduleSim);
watch(targetIndex, scheduleSim);
watch(startingPity, scheduleSim);
watch(guaranteedNextFeatured, scheduleSim);
watch(result, () => {
  void nextTick(() => renderChart());
});

onMounted(() => {
  runSim();
});

onBeforeUnmount(() => {
  if (debounceId.value) clearTimeout(debounceId.value);
  destroyChart();
});
</script>

<style scoped lang="scss">
.page-convene {
  padding-bottom: 3rem;
}

/* Fixed height so Chart.js (maintainAspectRatio: false) can size the canvas in the sidebar. */
.convene-chart-wrap {
  min-height: 280px;
  height: min(52vh, 520px);
}
</style>
