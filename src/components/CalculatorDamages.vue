<template>
  <div class="card card-bordered card-compact shadow my-6 bg-primary">
    <div class="card-body text-white">
      {{ t("results.damageNote") }}
    </div>
  </div>
  <h4 class="damage__title">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.basicAttacks?.icon"
        :src="chosenChar.value?.basicAttacks?.icon"
        class="size-6" />
      {{ skillText('basicAttacks').name ?? t('results.group.basicAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleBasicDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isBasicDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('basicAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.basicAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>
  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.skillAttacks?.icon"
        :src="chosenChar.value?.skillAttacks?.icon"
        class="size-6" />
      {{ skillText('skillAttacks').name ?? t('results.group.skillAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleSkillDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isSkillDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('skillAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.skillAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>
  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.liberationAttacks?.icon"
        :src="chosenChar.value?.liberationAttacks?.icon"
        class="size-6" />
      {{ skillText('liberationAttacks').name ?? t('results.group.liberationAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleLiberationDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isLiberationDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('liberationAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.liberationAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>
  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.forteCircuitAttacks?.icon"
        :src="chosenChar.value?.forteCircuitAttacks?.icon"
        class="size-6" />
      {{
        skillText('forteCircuitAttacks').name ?? t('results.group.forteCircuitAttacks')
      }}
    </span>
    <span class="damage__title__button" @click="toggleForteCircuitDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isForteCircuitDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('forteCircuitAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.forteCircuitAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>
  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.introAttacks?.icon"
        :src="chosenChar.value?.introAttacks?.icon"
        class="size-6" />
      {{ skillText('introAttacks').name ?? t('results.group.introAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleIntroDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isIntroDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('introAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.introAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>

  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.outroAttacks?.icon"
        :src="chosenChar.value?.outroAttacks?.icon"
        class="size-6" />
      {{ skillText('outroAttacks').name ?? t('results.group.outroAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleOutroDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isOutroDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('outroAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <template v-if="!allDamages?.value?.outroAttacks?.length">
        <tr>
          <td>{{ t("results.notAvailable") }}</td>
          <td></td>
          <td></td>
          <td></td>
        </tr>
      </template>
      <template v-else>
        <CalculatorDamage
          v-for="damageInstance in allDamages?.value?.outroAttacks"
          :key="damageInstance.key"
          :character="character"
          :type="damageInstance.type"
          :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
          :damage="damageInstance.damage"
          :always-crit="damageInstance.alwaysCrit"
          @selected-attack="handleSelectedAttack"></CalculatorDamage>
      </template>
    </tbody>
  </table>

  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold flex items-center gap-2">
      <img
        v-if="chosenChar.value?.tuneBreakAttacks?.icon"
        :src="chosenChar.value?.tuneBreakAttacks?.icon"
        class="size-6" />
      {{ skillText('tuneBreakAttacks').name ?? t('results.group.tuneBreakAttacks') }}
    </span>
    <span class="damage__title__button" @click="toggleTuneBreakDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isTuneBreakDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div
      class="card-body"
      v-html="skillText('tuneBreakAttacks').description"></div>
  </div>
  <table class="calculator__damages table table-zebra table-sm">
    <thead>
      <tr>
        <th>&nbsp;</th>
        <th class="w-20">{{ t("common.damage.normal") }}</th>
        <th class="w-20">{{ t("common.damage.average") }}</th>
        <th class="w-20">{{ t("common.damage.crit") }}</th>
      </tr>
    </thead>
    <tbody>
      <CalculatorDamage
        v-for="damageInstance in allDamages?.value?.tuneBreakAttacks"
        :key="damageInstance.key"
        :attack-key="damageInstance.key"
        :character="character"
        :type="damageInstance.type"
        :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
        :damage="damageInstance.damage"
        :always-crit="damageInstance.alwaysCrit"
        @selected-attack="handleSelectedAttack"></CalculatorDamage>
    </tbody>
  </table>

  <template v-if="allDamages?.value?.echoSetAttacks?.length">
    <h4 class="damage__title pt-8">
      <span class="text-lg font-bold">
        {{ skillText('echoSetAttacks').name ?? t('results.group.echoSetAttacks') }}
      </span>
      <span
        v-if="false"
        class="damage__title__button"
        @click="toggleOutroDetails">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
          <path
            d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
            fill="#FFFFFF" />
        </svg>
      </span>
    </h4>
    <div
      v-if="false"
      class="card card-bordered card-compact shadow my-6 bg-base-100">
      <div
        class="card-body"
        v-html="skillText('outroAttacks').description"></div>
    </div>
    <table class="calculator__damages table table-zebra table-sm">
      <thead>
        <tr>
          <th>&nbsp;</th>
          <th class="w-20">{{ t("common.damage.normal") }}</th>
          <th class="w-20">{{ t("common.damage.average") }}</th>
          <th class="w-20">{{ t("common.damage.crit") }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="!allDamages?.value?.echoSetAttacks?.length">
          <tr>
            <td>{{ t("results.notAvailable") }}</td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </template>
        <template v-else>
          <CalculatorDamage
            v-for="damageInstance in allDamages?.value?.echoSetAttacks"
            :key="damageInstance.key"
            :attack-key="damageInstance.key"
            :character="character"
            :type="damageInstance.type"
            :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
            :damage="damageInstance.damage"
            :always-crit="damageInstance.alwaysCrit"
            @selected-attack="handleSelectedAttack"></CalculatorDamage>
        </template>
      </tbody>
    </table>
  </template>

  <template v-if="allDamages?.value?.utilityAttacks?.length">
    <h4 class="damage__title pt-8">
      <span class="text-lg font-bold">
        {{ skillText('utilityAttacks').name ?? t('results.group.utilityAttacks') }}
      </span>
      <span
        v-if="false"
        class="damage__title__button"
        @click="toggleOutroDetails">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
          <path
            d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
            fill="#FFFFFF" />
        </svg>
      </span>
    </h4>
    <div
      v-if="false"
      class="card card-bordered card-compact shadow my-6 bg-base-100">
      <div
        class="card-body"
        v-html="skillText('utilityAttacks').description"></div>
    </div>
    <table class="calculator__damages table table-zebra table-sm">
      <thead>
        <tr>
          <th>&nbsp;</th>
          <th class="w-20">{{ t("common.damage.normal") }}</th>
          <th class="w-20">{{ t("common.damage.average") }}</th>
          <th class="w-20">{{ t("common.damage.crit") }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="!allDamages?.value?.utilityAttacks?.length">
          <tr>
            <td>{{ t("results.notAvailable") }}</td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </template>
        <template v-else>
          <CalculatorDamage
            v-for="damageInstance in allDamages?.value?.utilityAttacks"
            :key="damageInstance.key"
            :character="character"
            :type="damageInstance.type"
            :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
            :damage="damageInstance.damage"
            :always-crit="damageInstance.alwaysCrit"
            @selected-attack="handleSelectedAttack"></CalculatorDamage>
        </template>
      </tbody>
    </table>
  </template>

  <template
    v-if="
      allDamages?.value?.elementalReactions?.length ||
      isMissingSpectroData ||
      isMissingAeroErosionData
    ">
    <h4 class="damage__title pt-8">
      <span class="text-lg font-bold">{{ t("results.group.elementalReactions") }}</span>
      <span
        v-if="false"
        class="damage__title__button"
        @click="toggleOutroDetails">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
          <path
            d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
            fill="#FFFFFF" />
        </svg>
      </span>
    </h4>
    <div
      v-if="false"
      class="card card-bordered card-compact shadow my-6 bg-base-100">
      <div
        class="card-body"
        v-html="skillText('elementalReactions').description"></div>
    </div>
    <div
      v-if="isMissingSpectroData"
      class="card card-bordered card-compact shadow my-6 bg-primary">
      <div class="card-body text-white">
        {{ t("results.missingSpectroFrazzle") }}
      </div>
    </div>
    <div
      v-if="isMissingAeroErosionData"
      class="card card-bordered card-compact shadow my-6 bg-primary">
      <div class="card-body text-white">
        {{ t("results.missingAeroErosion") }}
      </div>
    </div>
    <table
      v-if="!isMissingSpectroData || !isMissingAeroErosionData"
      class="calculator__damages table table-zebra table-sm">
      <thead>
        <tr>
          <th>&nbsp;</th>
          <th class="w-20">{{ t("common.damage.normal") }}</th>
          <th class="w-20">{{ t("common.damage.average") }}</th>
          <th class="w-20">{{ t("common.damage.crit") }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-if="!allDamages?.value?.elementalReactions?.length">
          <tr>
            <td>{{ t("results.notAvailable") }}</td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </template>
        <template v-else>
          <CalculatorDamage
            v-for="damageInstance in allDamages?.value?.elementalReactions"
            :key="damageInstance.key"
            :character="character"
            :type="damageInstance.type"
            :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
            :damage="damageInstance.damage"
            :always-crit="damageInstance.alwaysCrit"
            @selected-attack="handleSelectedAttack"></CalculatorDamage>
        </template>
      </tbody>
    </table>
  </template>

  <h4 class="damage__title pt-8">
    <span class="text-lg font-bold">{{ echoName ? t("results.echoAttacksOf", { name: echoName }) : t("results.group.echoAttacks") }}</span>
    <span class="damage__title__button" @click="toggleEchoDetails">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
        <path
          d="M64 464c-8.8 0-16-7.2-16-16L48 64c0-8.8 7.2-16 16-16l160 0 0 80c0 17.7 14.3 32 32 32l80 0 0 288c0 8.8-7.2 16-16 16L64 464zM64 0C28.7 0 0 28.7 0 64L0 448c0 35.3 28.7 64 64 64l256 0c35.3 0 64-28.7 64-64l0-293.5c0-17-6.7-33.3-18.7-45.3L274.7 18.7C262.7 6.7 246.5 0 229.5 0L64 0zm56 256c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0zm0 96c-13.3 0-24 10.7-24 24s10.7 24 24 24l144 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-144 0z"
          fill="#FFFFFF" />
      </svg>
    </span>
  </h4>
  <div
    v-if="isEchoDetailsShown"
    class="card card-bordered card-compact shadow my-6 bg-base-100">
    <div class="card-body" v-html="echoDetails"></div>
  </div>
  <template v-if="!allDamages?.value?.echoAttacks?.length">
    <div class="calculation__damage__item calculation__damage__item--fill">
      {{ t("results.noEchoActions", { name: charName ?? "" }) }}
    </div>
  </template>
  <template v-else>
    <table class="calculator__damages table table-zebra table-sm">
      <thead>
        <tr>
          <th>&nbsp;</th>
          <th class="w-20">{{ t("common.damage.normal") }}</th>
          <th class="w-20">{{ t("common.damage.average") }}</th>
          <th class="w-20">{{ t("common.damage.crit") }}</th>
        </tr>
      </thead>
      <tbody>
        <CalculatorDamage
          v-for="damageInstance in allDamages?.value?.echoAttacks"
          :key="damageInstance.key"
          :attack-key="damageInstance.key"
          :character="character"
          :type="damageInstance.type"
          :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
          :damage="damageInstance.damage"
          :always-crit="damageInstance.alwaysCrit"
          @selected-attack="handleSelectedAttack"></CalculatorDamage>
      </tbody>
    </table>
  </template>

  <template v-if="rotationsList.length && allDamages.value?.rotations">
    <div
      v-for="rotation in sortedDamageRotations"
      class="rotation__item pt-8"
      :key="rotation.id"
      :data-test-damages-list-rotation="rotation.name">
      <h3 class="text-2xl font-bold" v-tooltip="rotation.description">
        {{ rotation.name }}
      </h3>
      <h4 class="text">
        <span class="font-bold">{{ t("results.totalDmg") }}</span>
        {{
          t("results.damageLine", {
            normal: displayDamage(rotation.damageAggregation.normalDamage),
            average: displayDamage(rotation.damageAggregation.avgDamage),
            crit: displayDamage(rotation.damageAggregation.critDamage),
          })
        }}
      </h4>
      <h4
        v-for="reading in dpsReadings(rotation)"
        :key="reading.source"
        class="text"
        :data-test-rotation-dps="reading.source">
        <span class="font-bold">{{ dpsReadingText(reading) }}</span>
        {{
          t("results.damageLine", {
            normal: displayDamage(reading.dps.normal),
            average: displayDamage(reading.dps.avg),
            crit: displayDamage(reading.dps.crit),
          })
        }}
      </h4>
      <FrameDataNote
        v-if="dpsReadings(rotation).some((reading) => reading.source === 'frames')"
        :missing="rotation.frameLength?.missing ?? 0" />
      <h4
        v-if="rotation.damageAggregation.healing"
        class="text calculation__damage__item--healing">
        <span class="font-bold">{{ t("results.totalHealing") }}</span>
        {{ displayDamage(rotation.damageAggregation.healing) }}
      </h4>
      <h4
        v-if="rotation.damageAggregation.shield"
        class="text calculation__damage__item--shield">
        <span class="font-bold">{{ t("results.totalShield") }}</span>
        {{ displayDamage(rotation.damageAggregation.shield) }}
      </h4>

      <template v-if="!rotation.attacks?.length">
        <div class="calculation__damage__item">{{ t("results.noAttacks") }}</div>
      </template>
      <template v-else>
        <CalculatorDamageChart
          :key="rotation.id"
          :character="character"
          :rotation="rotation"
          :unique-key="rotation.id"
          :name="rotation.name"
          :char-buffs-data="charBuffsData"
          :char-resonance-chains-data="charResonanceChainsData" />
        <table class="calculator__damages table table-zebra table-sm">
          <thead>
            <tr>
              <th>&nbsp;</th>
              <th class="w-20">{{ t("common.damage.normal") }}</th>
              <th class="w-20">{{ t("common.damage.average") }}</th>
              <th class="w-20">{{ t("common.damage.crit") }}</th>
            </tr>
          </thead>
          <tbody>
            <CalculatorDamage
              v-for="damageInstance in rotation.attacks"
              :key="damageInstance.id"
              :attack-key="damageInstance.key"
              :character="character"
              :type="damageInstance.type"
              :label="attackName(damageInstance)"
        :english-label="damageInstance.label"
              :damage="damageInstance.damage"
              :count="damageInstance.count ?? 1"
              :is-enabled="damageInstance.isEnabled"
              :main-echo="damageInstance.mainEcho"
              :main-echo-rank="damageInstance.mainEchoRank"
              :original-is-enabled="damageInstance.originalIsEnabled"
              :always-crit="damageInstance.alwaysCrit"
              @selected-attack="handleSelectedAttack"></CalculatorDamage>
          </tbody>
          <tfoot>
            <tr
              v-if="rotation.damageAggregation.normalDamage"
              class="rotation-total-damage">
              <td>{{ t("results.totalDamage") }}</td>
              <td>
                {{ displayDamage(rotation.damageAggregation.normalDamage) }}
              </td>
              <td>{{ displayDamage(rotation.damageAggregation.avgDamage) }}</td>
              <td>
                {{ displayDamage(rotation.damageAggregation.critDamage) }}
              </td>
            </tr>
            <tr
              v-if="rotation.damageAggregation.healing"
              class="calculation__damage__item--healing">
              <td>{{ t("results.totalHealing") }}</td>
              <td>{{ displayDamage(rotation.damageAggregation.healing) }}</td>
              <td></td>
              <td></td>
            </tr>
            <tr
              v-if="rotation.damageAggregation.shield"
              class="calculation__damage__item--shield">
              <td>{{ t("results.totalShield") }}</td>
              <td>{{ displayDamage(rotation.damageAggregation.shield) }}</td>
              <td></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </template>
    </div>
  </template>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import { dpsReadingText } from "../i18n/ui/labels";
import { echoSkillText } from "../i18n/passiveText";
import { characterDisplayName, echoDisplayName } from "../i18n/displayNames";
import { kitAttack, kitSkill } from "../i18n/kitText";
import { computed, ref } from "vue";
import { displayDamage } from "../utils/numbers";
import { getEchoData } from "../echoes";
import { rotationDpsReadings } from "../calculator/teamRotation";
import CalculatorDamage from "./CalculatorDamage.vue";
import CalculatorDamageChart from "./CalculatorDamageChart.vue";
import FrameDataNote from "./FrameDataNote.vue";

const { t } = useUiText();

type DamageMap = Record<string, any>;

const props = withDefaults(
  defineProps<{
    character: string;
    allDamages: DamageMap;
    rotationsList: any[];
    chosenChar: Record<string, any>;
    chosenEchoName?: string | null;
    isMissingSpectroData?: boolean;
    isMissingAeroErosionData?: boolean;
    charBuffsData: Record<string, any>;
    charResonanceChainsData: Record<string, any>;
  }>(),
  {
    chosenEchoName: null,
    isMissingSpectroData: false,
    isMissingAeroErosionData: false,
  },
);

const emit = defineEmits<{
  "selected-attack": [attackKey: string, damage: Record<string, any>, label: string];
}>();

const isBasicDetailsShown = ref(false);
const isSkillDetailsShown = ref(false);
const isLiberationDetailsShown = ref(false);
const isForteCircuitDetailsShown = ref(false);
const isIntroDetailsShown = ref(false);
const isOutroDetailsShown = ref(false);
const isTuneBreakDetailsShown = ref(false);
const isEchoDetailsShown = ref(false);

const echoData = computed(() => {
  if (!props.chosenEchoName) return null;
  return getEchoData(props.chosenEchoName);
});
// In the chosen language (#783).
const echoName = computed(() =>
  echoData.value?.name ? echoDisplayName(props.chosenEchoName, echoData.value.name) : null,
);
// In the chosen language (#783).
const echoDetails = computed(() =>
  echoData.value?.details ? echoSkillText(props.chosenEchoName, echoData.value.details).details : null,
);
/** An attack row's name, in the chosen language when there is one (#783). */
function attackName(damage: { key?: string; label?: string }): string {
  return kitAttack(props.character, damage.key, damage.label ?? "");
}

/** A skill tab's heading and description, in the chosen language when there is one (#783). */
function skillText(exportName: string): { name?: string; description?: string } {
  return kitSkill(props.character, exportName, props.chosenChar?.value?.[exportName] ?? {});
}

const charName = computed(() => {
  const basic = props.chosenChar?.value?.basic;
  return basic?.name ? characterDisplayName(props.character, basic.name) : null;
});

// Frame data first, then the typed duration (ADR 0048).
function dpsReadings(rotation: { damageAggregation: any; duration: unknown; frameLength?: any }) {
  return rotationDpsReadings(
    rotation.damageAggregation,
    rotation.duration as any,
    rotation.frameLength,
  );
}

const sortedDamageRotations = computed(() => {
  const rotations = props.allDamages?.value?.rotations;
  if (!Array.isArray(rotations)) {
    return [];
  }
  return [...rotations].sort((a, b) => {
    const aOrder = Number.isFinite(Number(a?.order))
      ? Number(a.order)
      : Number.MAX_SAFE_INTEGER;
    const bOrder = Number.isFinite(Number(b?.order))
      ? Number(b.order)
      : Number.MAX_SAFE_INTEGER;
    return aOrder - bOrder;
  });
});

function handleSelectedAttack(attackKey: string, damage: Record<string, any>, label: string) {
  emit("selected-attack", attackKey, damage, label);
}
function toggleBasicDetails() {
  isBasicDetailsShown.value = !isBasicDetailsShown.value;
}
function toggleSkillDetails() {
  isSkillDetailsShown.value = !isSkillDetailsShown.value;
}
function toggleLiberationDetails() {
  isLiberationDetailsShown.value = !isLiberationDetailsShown.value;
}
function toggleForteCircuitDetails() {
  isForteCircuitDetailsShown.value = !isForteCircuitDetailsShown.value;
}
function toggleIntroDetails() {
  isIntroDetailsShown.value = !isIntroDetailsShown.value;
}
function toggleOutroDetails() {
  isOutroDetailsShown.value = !isOutroDetailsShown.value;
}
function toggleTuneBreakDetails() {
  isTuneBreakDetailsShown.value = !isTuneBreakDetailsShown.value;
}
function toggleEchoDetails() {
  isEchoDetailsShown.value = !isEchoDetailsShown.value;
}
</script>

<style lang="scss" scoped>
.calculation__damage__item--healing {
  color: #3bea3b;
}
.calculation__damage__item--shield {
  color: #00adff;
}
.damage__title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  .damage__title__button {
    background-color: rgba(0, 0, 0, 0.3);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    cursor: pointer;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
}
html[data-theme-style="light"] {
  .calculation__damage__item--healing {
    color: #13a813;
  }
  .calculation__damage__item--shield {
    color: #4a92ff;
  }
}
</style>

<style lang="scss">
.skilldescription {
  .Title,
  .ingame-Title {
    font-weight: bold;
  }
}

.calculator__damages {
  td {
    padding: 0.5rem;
    font-size: 16px;
  }
}
</style>
