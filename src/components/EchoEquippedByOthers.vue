<template>
  <span
    v-if="equippedBy.others.length"
    class="inline-flex items-center gap-1 min-w-0 max-w-full text-xs font-semibold text-warning"
    :data-test-optimizer-result-echo-equipped-others="echoId"
    v-tooltip="tooltip">
    <span class="flex shrink-0 -space-x-1.5">
      <img
        v-for="character in shownAvatars"
        :key="character"
        :src="characterPortraitUrl(character)"
        :alt="characterDisplayName(character)"
        class="size-5 rounded-full bg-accent-content ring-1 ring-base-100 object-cover" />
    </span>
    <span class="truncate">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import { contentLanguage } from "../i18n/contentLanguage";
import { numberLocale } from "../i18n/formatNumber";
import { useUiText } from "../i18n/ui";
import { characterDisplayName } from "../i18n/displayNames";
import { computed } from "vue";
import { useEchoEquippedBy } from "../composables/useEchoEquippedBy";
import {
  characterPortraitUrl,
} from "../characters/characters";

const { t } = useUiText();

const MAX_AVATARS = 3;

const props = defineProps<{
  echoId: string | null | undefined;
}>();

const equippedBy = useEchoEquippedBy(() => props.echoId);

const otherNames = computed(() =>
  equippedBy.value.others.map((key) => characterDisplayName(key)),
);

const shownAvatars = computed(() =>
  equippedBy.value.others.slice(0, MAX_AVATARS),
);

const label = computed(() => {
  const [first, ...rest] = otherNames.value;
  return rest.length ? t("inventory.alsoOnMore", { name: first, n: rest.length }) : t("inventory.alsoOn", { name: first });
});

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join("");
  // Other languages join with their own "and" (#784); English keeps its wording.
  if (contentLanguage() !== "en") {
    // TypeScript's lib here doesn't know Intl.ListFormat yet; every browser the app supports does.
    const { ListFormat } = Intl as unknown as {
      ListFormat: new (locale: string, options: { type: string }) => { format(items: string[]): string };
    };
    return new ListFormat(numberLocale(), { type: "conjunction" }).format(names);
  }
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

const tooltip = computed(
  () =>
    t("inventory.alsoOnTip", { names: joinNames(otherNames.value) }),
);
</script>
