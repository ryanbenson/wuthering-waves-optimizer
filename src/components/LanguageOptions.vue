<template>
  <ul class="menu w-56" data-test-language-options>
    <li class="menu-title text-xs">{{ t("settings.languageMenuTitle") }}</li>
    <li v-for="option in CONTENT_LANGUAGES" :key="option.code">
      <button
        type="button"
        class="gap-3 px-2"
        :lang="option.code"
        :data-set-language="option.code"
        :aria-pressed="language === option.code"
        @click="language = option.code">
        <div class="w-32 truncate">{{ option.label }}</div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="h-3 w-3 shrink-0 ml-auto"
          :class="language === option.code ? 'opacity-100' : 'opacity-0'">
          <path d="M20.285 2l-11.285 11.567-5.286-5.011-3.714 3.716 9 8.728 15-15.285z"></path>
        </svg>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
// The language list, shared by LanguageChooser.vue and the phone options menu (#783).
// Same setting as Settings → Preferences → Language.
import { useContentLanguage } from "../composables/useContentLanguage";
import { CONTENT_LANGUAGES } from "../i18n/contentLanguage";

const { t } = useUiText();

defineOptions({ name: "LanguageOptions" });

// Stays open after a choice, like the theme list, so you can try another.
const { language } = useContentLanguage();
</script>
