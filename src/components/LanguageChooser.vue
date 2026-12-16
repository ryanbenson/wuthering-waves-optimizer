<template>
  <!-- Same focus-driven dropdown as ThemeChooser.vue. Only while the Languages lab is on (#783). -->
  <div
    v-if="enabled"
    :title="t('common.language')"
    class="dropdown dropdown-end block"
    :class="{ 'dropdown-right': placement === 'right' }"
    data-test-language-chooser
    @mousedown="closeDropdownOnTriggerReclick">
    <slot name="trigger">
      <div tabindex="0" role="button" class="btn btn-ghost btn-square" :aria-label="t('common.language')">
        <LanguageIcon class="size-5" />
      </div>
    </slot>
    <div
      tabindex="0"
      class="dropdown-content z-50 bg-base-200 text-base-content rounded-box top-px border border-white/5 shadow-2xl outline-1 outline-black/5"
      :class="placement === 'right' ? 'ml-2 w-max' : 'mt-16'">
      <LanguageOptions />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import LanguageIcon from "./LanguageIcon.vue";
import LanguageOptions from "./LanguageOptions.vue";
import { useContentLanguage } from "../composables/useContentLanguage";
import { closeDropdownOnTriggerReclick } from "../utils/dropdownToggle";

const { t } = useUiText();

defineOptions({ name: "LanguageChooser" });

// "right": opens beside the trigger, for the v3 side rail.
withDefaults(defineProps<{ placement?: "down" | "right" }>(), { placement: "down" });

// The v3 rail passes its own labelled trigger, like its other items.
defineSlots<{ trigger?(): any }>();

const { enabled } = useContentLanguage();
</script>
