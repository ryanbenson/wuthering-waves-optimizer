<template>
  <p class="text-[.7rem] opacity-60 mt-1.5 leading-snug" data-test-kit-untranslated @click.stop>
    {{ t("echoes.untranslated.before") }}
    <a :href="DISCORD_URL" target="_blank" rel="noopener noreferrer" class="link">Discord</a>
    {{ t("echoes.untranslated.or") }}
    <a :href="GITHUB_ISSUES_URL" target="_blank" rel="noopener noreferrer" class="link">GitHub</a>{{ t("echoes.untranslated.after") }}
  </p>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";

const { t } = useUiText();
// Shown under kit text that fell back to English in another language (#783).
const DISCORD_URL = "https://discord.gg/pDKjxNjJWW";
const GITHUB_ISSUES_URL = "https://github.com/ryanbenson/wuthering-waves-optimizer/issues";
</script>
