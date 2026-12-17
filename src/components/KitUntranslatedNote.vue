<template>
  <p class="text-[.7rem] opacity-60 mt-1.5 leading-snug" data-test-kit-untranslated @click.stop>
    Not translated yet. Know the in-game text? Tell us on
    <a :href="DISCORD_URL" target="_blank" rel="noopener noreferrer" class="link">Discord</a>
    or
    <a :href="GITHUB_ISSUES_URL" target="_blank" rel="noopener noreferrer" class="link">GitHub</a>.
  </p>
</template>

<script setup lang="ts">
// Shown under kit text that fell back to English in another language (#783).
const DISCORD_URL = "https://discord.gg/pDKjxNjJWW";
const GITHUB_ISSUES_URL = "https://github.com/ryanbenson/wuthering-waves-optimizer/issues";
</script>
