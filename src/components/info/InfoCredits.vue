<template>
  <div class="flex flex-col gap-8" data-test-info-credits>
    <h1 class="text-3xl sm:text-4xl font-extrabold text-base-content">{{ t("info.credits.title") }}</h1>

    <section class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col items-start gap-2.5 bg-base-200 rounded-2xl p-5 sm:p-6">
        <h2 class="text-2xl font-bold">{{ t("info.credits.discord") }}</h2>
        <p class="leading-relaxed">{{ t("info.credits.discordBody") }}</p>
        <a href="https://discord.gg/pDKjxNjJWW" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          {{ t("info.credits.discord") }}
        </a>
      </div>
      <div class="flex flex-col items-start gap-2.5 bg-base-200 rounded-2xl p-5 sm:p-6">
        <h2 class="text-2xl font-bold">{{ t("info.credits.source") }}</h2>
        <p class="leading-relaxed">{{ t("info.credits.sourceBody") }}</p>
        <a
          href="https://github.com/ryanbenson/wuthering-waves-optimizer"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-outline">
          {{ t("info.credits.github") }}

        </a>
      </div>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t("info.credits.developers") }}</h2>
      <ul class="flex flex-wrap gap-2.5 list-none m-0 p-0">
        <li v-for="person in DEVELOPERS" :key="person.name" class="credit-person">
          <span class="credit-person__avatar" aria-hidden="true">{{ person.name[1].toUpperCase() }}</span>
          {{ t("info.credits.person", { name: person.name, role: t(`info.credits.role.${person.role}`) }) }}
        </li>
      </ul>
    </section>

    <section class="flex flex-col gap-3">
      <h2 class="text-2xl font-bold">{{ t("info.credits.thanks") }}</h2>
      <div class="grid gap-4 md:grid-cols-2">
        <div v-for="group in THANKS" :key="group.title" class="flex flex-col gap-3 bg-base-200 rounded-2xl p-4 sm:p-5">
          <h3 class="text-lg font-bold">{{ t(`info.credits.groups.${group.key}`) }}</h3>
          <ul class="flex flex-wrap gap-2.5 list-none m-0 p-0">
            <li v-for="name in group.people" :key="name" class="credit-person bg-base-100">
              <span class="credit-person__avatar" aria-hidden="true">{{ name[0].toUpperCase() }}</span>
              {{ name }}
            </li>
            <li v-if="group.link" class="credit-person bg-base-100" data-test-credits-wuwalab>
              <span class="credit-person__avatar" aria-hidden="true">{{ group.link.name[0].toUpperCase() }}</span>
              <a :href="group.link.href" target="_blank" rel="noopener noreferrer" class="link font-semibold">
                {{ group.link.name }}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <p>
      <RouterLink to="/privacy" class="link link-primary">{{ t("info.credits.privacy") }}</RouterLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../../i18n/ui";
import { useDocumentTitle } from "../../composables/useDocumentTitle";

const { t } = useUiText();

useDocumentTitle(
  "Credits & Community — Wuthering Waves Calculator & Optimizer",
  "Developers, contributors, and community links for the Wuthering Waves Calculator & Optimizer.",
);

const DEVELOPERS = [
  { name: "@LavaSnake", role: "author" },
  { name: "@flysand", role: "contributor" },
];

const THANKS: { key: string; title: string; people: string[]; link?: { name: string; href: string } }[] = [
  { key: "ideas", title: "Calculations and great ideas", people: ["Jäger", "Bachelor", "Nekuro (NekroLight)", "AlecJohn", "juste"] },
  { key: "frazzle", title: "Spectro Frazzle formula", people: ["Namelag", "Dustin"] },
  { key: "tuneBreak", title: "Tune Break", people: ["F.I.S.H.", "invidia.exe"] },
  { key: "erosion", title: "Aero Erosion data", people: ["noyaosu"] },
  { key: "zhHans", title: "Simplified Chinese translation", people: ["loading"] },
  {
    key: "frames",
    title: "Action frame data for rotation timing",
    people: [],
    link: { name: "wuwalab", href: "https://wuwalab.com" },
  },
];
</script>

<style scoped>
.credit-person {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.375rem 0.875rem 0.375rem 0.375rem;
  border-radius: 9999px;
  font-weight: 500;
  color: oklch(var(--bc));
}
.credit-person__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 9999px;
  background: oklch(var(--p) / 0.2);
  font-weight: 700;
}
</style>
