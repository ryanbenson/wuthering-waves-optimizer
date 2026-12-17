<template>
  <div
    ref="rootRef"
    class="app-rich-select dropdown"
    :class="[
      rootWidthClass,
      attrs.class,
      opensUpward ? 'dropdown-top' : 'dropdown-bottom',
      {
        'dropdown-open': isOpen,
        'app-rich-select--ghost': variant === 'ghost',
        'app-rich-select--bordered': variant === 'bordered',
        'app-rich-select--fit': isFitWidth,
      },
    ]"
    :style="attrs.style as string | Record<string, string> | undefined">
    <div
      ref="triggerRef"
      role="button"
      class="app-rich-select__trigger flex items-center justify-between gap-2 w-full text-left"
      :class="triggerClass"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      :aria-expanded="isOpen"
      :tabindex="disabled ? -1 : 0"
      :data-test="dataTest"
      v-bind="triggerAttrs"
      @keydown.down.prevent="openAndFocusSearch"
      @keydown.escape.prevent="close"
      @click="onTriggerClick">
      <span
        class="app-rich-select__selected flex items-center gap-1.5 min-w-0"
        :class="isFitWidth ? 'shrink-0' : 'flex-1'">
        <slot name="selected" :option="selectedOption">
          <img
            v-if="selectedOption?.image"
            :src="selectedOption.image"
            :style="selectedOption.imageStyle"
            alt=""
            class="app-rich-select__thumb size-5 rounded-full object-cover shrink-0" />
          <span
            class="whitespace-nowrap"
            :class="{ truncate: !isFitWidth }"
            >{{ selectedLabel }}</span
          >
        </slot>
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 2048 2048"
        class="size-2.5 shrink-0 opacity-60 fill-current"
        aria-hidden="true">
        <path
          d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
      </svg>
    </div>

    <div
      v-show="isOpen"
      ref="menuRef"
      class="dropdown-content app-rich-select__menu z-50 w-full p-1 shadow bg-base-200 text-base-content"
      :class="opensUpward ? 'mb-1' : 'mt-1'"
      data-test-rich-select-menu
      @keydown.escape.prevent="close">
      <div v-if="searchable" class="p-1 pb-1.5 sticky top-0 z-10 bg-base-200">
        <input
          ref="searchInputRef"
          v-model="searchQuery"
          type="search"
          class="input input-bordered input-xs w-full"
          :placeholder="searchPlaceholder ?? t('common.typeToFind')"
          data-test-rich-select-search
          @click.stop
          @keydown.escape.prevent="close" />
      </div>

      <ul
        class="menu menu-xs text-xs p-0 max-h-64 overflow-y-auto flex-col flex-nowrap w-full">
        <template v-if="!visibleGroups.length">
          <li class="disabled w-full">
            <span class="opacity-60 py-2 px-2">{{ t("common.noResults") }}</span>
          </li>
        </template>
        <template v-else>
          <template
            v-for="group in visibleGroups"
            :key="group.id">
            <li
              v-if="group.label"
              class="app-rich-select__group-label menu-title w-full px-2 py-1">
              <span class="text-[0.65rem] uppercase tracking-wide opacity-60">
                {{ group.label }}
              </span>
            </li>
            <li
              v-for="option in group.options"
              :key="String(option.value)"
              class="w-full">
              <button
                type="button"
                class="app-rich-select__option flex w-full items-center gap-1.5 text-xs min-h-0 h-auto py-1.5 px-2"
                :class="{
                  active: isSelected(option.value),
                  'opacity-40 pointer-events-none': option.disabled,
                }"
                :disabled="option.disabled"
                :data-test-rich-select-option="String(option.value)"
                @click.stop="selectOption(option)">
                <slot
                  name="option"
                  :option="option"
                  :selected="isSelected(option.value)">
                  <img
                    v-if="option.image"
                    :src="option.image"
                    :style="option.imageStyle"
                    alt=""
                    class="app-rich-select__thumb size-5 rounded-full object-cover shrink-0" />
                  <span class="truncate">{{ option.label }}</span>
                </slot>
              </button>
            </li>
          </template>
        </template>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiText } from "../i18n/ui";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  watch,
} from "vue";

const { t } = useUiText();

export type AppRichSelectValue = string | number | null;

export type AppRichSelectOption = {
  value: AppRichSelectValue;
  label: string;
  image?: string | null;
  /** Applied to the `image` thumb directly — e.g. a CSS `filter` tinting a
   * shared monochrome icon so options that reuse the same base image (like
   * Phoebe's Absolution/Confession stances) still read as visually distinct. */
  imageStyle?: Record<string, string> | string | null;
  group?: string;
  disabled?: boolean;
  /** Also matched by the search, e.g. the English name of a translated label (#783). */
  searchText?: string;
  [key: string]: unknown;
};

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    // Single-select v-model — ignored when `multiple` is true (use
    // `selectedValues`/`v-model:selected-values` instead). Kept as a
    // non-widened type so every existing single-select caller's typed
    // `@update:modelValue` handler stays valid untouched.
    modelValue?: AppRichSelectValue;
    // Multi-select v-model — only read/written when `multiple` is true.
    selectedValues?: AppRichSelectValue[];
    options: AppRichSelectOption[];
    multiple?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    allowEmpty?: boolean;
    emptyLabel?: string;
    placeholder?: string;
    disabled?: boolean;
    variant?: "bordered" | "ghost" | "neutral";
    size?: "sm" | "xs";
    ariaLabel?: string;
    dataTest?: string;
  }>(),
  {
    modelValue: null,
    selectedValues: () => [],
    multiple: false,
    searchable: false,
    searchPlaceholder: undefined,
    allowEmpty: false,
    emptyLabel: undefined,
    placeholder: "Select…",
    disabled: false,
    variant: "bordered",
    size: "sm",
    ariaLabel: undefined,
    dataTest: undefined,
  },
);

const emit = defineEmits<{
  "update:modelValue": [value: AppRichSelectValue];
  "update:selectedValues": [value: AppRichSelectValue[]];
}>();

const attrs = useAttrs();

function classString(value: unknown): string {
  if (!value) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(classString).filter(Boolean).join(" ");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, on]) => Boolean(on))
      .map(([key]) => key)
      .join(" ");
  }
  return "";
}

const attrsClassString = computed(() => classString(attrs.class));

/** Content-sized selects (filters) — not stretched to the parent. */
const isFitWidth = computed(() =>
  /\bw-(?:fit|max|min|auto)\b/.test(attrsClassString.value),
);

const rootWidthClass = computed(() => {
  if (/\bw-/.test(attrsClassString.value)) {
    return undefined;
  }
  return "w-full";
});

const triggerAttrs = computed(() => {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class" || key === "style") {
      continue;
    }
    next[key] = value;
  }
  return next;
});

const isOpen = ref(false);
const opensUpward = ref(false);
const searchQuery = ref("");
const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

/** Matches Tailwind `max-h-64` on the options list as a placement fallback. */
const MENU_MAX_HEIGHT_FALLBACK_PX = 256;
const MENU_GAP_PX = 4;

const allOptions = computed((): AppRichSelectOption[] => {
  const options = [...props.options];
  // The synthetic "clear" option only makes sense for a single value — a
  // multi-select clears via the outer filter panel's "Clear all" instead.
  if (props.allowEmpty && !props.multiple) {
    options.unshift({
      value: null,
      label: props.emptyLabel ?? t("common.none"),
    });
  }
  return options;
});

const selectedOption = computed(() => {
  if (props.multiple) {
    return null;
  }
  return (
    allOptions.value.find((option) => option.value === props.modelValue) ??
    null
  );
});

const selectedLabel = computed(() => {
  if (props.multiple) {
    const values = props.selectedValues;
    if (!values.length) {
      return props.emptyLabel ?? t("common.none");
    }
    if (values.length <= 2) {
      return values
        .map(
          (value) =>
            allOptions.value.find((option) => option.value === value)
              ?.label ?? String(value),
        )
        .join(", ");
    }
    return `${values.length} selected`;
  }
  if (selectedOption.value) {
    return selectedOption.value.label;
  }
  return props.placeholder;
});

const triggerClass = computed(() => {
  if (props.variant === "ghost") {
    return [
      "app-rich-select__trigger--ghost",
      "text-xs",
      props.size === "xs" ? "py-0.5 px-1" : "py-1 px-2",
    ];
  }
  if (props.variant === "neutral") {
    return ["btn", "btn-neutral", props.size === "xs" ? "btn-xs" : "btn-sm"];
  }
  return [
    "select",
    "select-bordered",
    props.size === "xs" ? "select-xs" : "select-sm",
    "items-center",
    "h-auto",
    "min-h-8",
  ];
});

const filteredOptions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) {
    return allOptions.value;
  }
  return allOptions.value.filter((option) => {
    const label = option.label.toLowerCase();
    const value = String(option.value ?? "").toLowerCase();
    const extra = typeof option.searchText === "string" ? option.searchText.toLowerCase() : "";
    return label.includes(query) || value.includes(query) || extra.includes(query);
  });
});

type OptionGroup = {
  id: string;
  label: string | null;
  options: AppRichSelectOption[];
};

const visibleGroups = computed((): OptionGroup[] => {
  const groups: OptionGroup[] = [];
  const indexByLabel = new Map<string, number>();

  for (const option of filteredOptions.value) {
    const label = option.group ?? null;
    const key = label ?? "__ungrouped__";
    const existingIndex = indexByLabel.get(key);
    if (existingIndex == null) {
      indexByLabel.set(key, groups.length);
      groups.push({
        id: key,
        label,
        options: [option],
      });
      continue;
    }
    groups[existingIndex].options.push(option);
  }

  return groups;
});

watch(
  () => (props.multiple ? props.selectedValues : props.modelValue),
  () => {
    searchQuery.value = "";
  },
);

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) {
      close();
    }
  },
);

watch(searchQuery, async () => {
  if (!isOpen.value) {
    return;
  }
  await nextTick();
  updatePlacement();
});

function isSelected(value: AppRichSelectValue) {
  if (props.multiple) {
    return props.selectedValues.includes(value);
  }
  return value === props.modelValue;
}

function selectOption(option: AppRichSelectOption) {
  if (option.disabled || props.disabled) {
    return;
  }
  if (props.multiple) {
    const next = props.selectedValues.includes(option.value)
      ? props.selectedValues.filter((value) => value !== option.value)
      : [...props.selectedValues, option.value];
    emit("update:selectedValues", next);
    // Keep the menu open so several substats can be toggled in one pass.
    return;
  }
  emit("update:modelValue", option.value);
  searchQuery.value = "";
  close();
}

function updatePlacement() {
  const trigger = triggerRef.value;
  const menu = menuRef.value;
  if (!trigger || !menu) {
    return;
  }

  const triggerRect = trigger.getBoundingClientRect();
  const menuHeight = menu.offsetHeight || MENU_MAX_HEIGHT_FALLBACK_PX;
  const spaceBelow = window.innerHeight - triggerRect.bottom - MENU_GAP_PX;
  const spaceAbove = triggerRect.top - MENU_GAP_PX;

  opensUpward.value =
    spaceBelow < menuHeight && spaceAbove > spaceBelow;
}

function close() {
  isOpen.value = false;
  opensUpward.value = false;
  searchQuery.value = "";
  (document.activeElement as HTMLElement | null)?.blur();
  triggerRef.value?.blur();
}

async function open() {
  if (props.disabled) {
    return;
  }

  // Pre-estimate with the options list max height so the menu doesn't flash
  // downward before flipping up near the bottom of the viewport.
  const trigger = triggerRef.value;
  if (trigger) {
    const triggerRect = trigger.getBoundingClientRect();
    const estimatedHeight =
      MENU_MAX_HEIGHT_FALLBACK_PX + (props.searchable ? 40 : 0);
    const spaceBelow = window.innerHeight - triggerRect.bottom - MENU_GAP_PX;
    const spaceAbove = triggerRect.top - MENU_GAP_PX;
    opensUpward.value =
      spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
  } else {
    opensUpward.value = false;
  }

  isOpen.value = true;
  await nextTick();
  updatePlacement();
  if (props.searchable) {
    searchInputRef.value?.focus();
  }
}

async function openAndFocusSearch() {
  await open();
}

function onTriggerClick(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
  if (props.disabled) {
    return;
  }
  if (isOpen.value) {
    close();
    return;
  }
  void open();
}

function onDocumentPointerDown(event: Event) {
  if (!isOpen.value) {
    return;
  }
  const target = event.target as Node | null;
  if (
    target &&
    (rootRef.value?.contains(target) || menuRef.value?.contains(target))
  ) {
    return;
  }
  close();
}

function onViewportChange() {
  if (!isOpen.value) {
    return;
  }
  updatePlacement();
}

onMounted(() => {
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  window.addEventListener("resize", onViewportChange);
  window.addEventListener("scroll", onViewportChange, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
  window.removeEventListener("resize", onViewportChange);
  window.removeEventListener("scroll", onViewportChange, true);
});
</script>

<style lang="scss" scoped>
.app-rich-select {
  --app-rich-select-radius: var(--rounded-btn, 0.5rem);
  // Percentage widths collapse inside content-sized flex/grid parents, so the
  // trigger needs an intrinsic width to size those containers.
  --app-rich-select-min-width: 12rem;
  position: relative;
  max-width: 100%;

  &.dropdown-open,
  &:focus-within {
    z-index: 50;
  }

  :deep(.dropdown-content) {
    left: 0;
    right: auto;
    width: 100%;
  }
}

.app-rich-select__menu {
  border-radius: var(--app-rich-select-radius);
  overflow: hidden;
}

.app-rich-select__option {
  border-radius: var(--app-rich-select-radius);
}

.app-rich-select__trigger--ghost {
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: var(--app-rich-select-radius);
  background: transparent;
  color: inherit;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;

  &:hover,
  &:focus-visible {
    border-color: currentColor;
    opacity: 1;
    outline: none;
  }
}

.app-rich-select__trigger {
  &[aria-disabled="true"] {
    pointer-events: none;
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.app-rich-select--bordered:not(.app-rich-select--fit) {
  min-width: var(--app-rich-select-min-width);
}

.app-rich-select--bordered.app-rich-select--fit {
  // Block-level width:auto still fills the parent; fit to the selected label.
  // Leave min-width alone so callers can set min-w-[…] utilities.
  width: fit-content;
  flex: 0 0 auto;
}

// Not scoped to --bordered: a fit-width trigger (any variant) still opens a
// menu whose options can be far longer than the trigger's own shrunk width
// (e.g. a compact "ghost" build-picker chip listing full build names) — cap
// the menu to the trigger's width only when the trigger isn't fit-width;
// otherwise let it grow to its longest option instead of truncating them.
.app-rich-select--fit {
  :deep(.dropdown-content) {
    width: max-content;
    min-width: 100%;
  }
}

.app-rich-select--bordered .app-rich-select__trigger.select {
  display: flex;
  cursor: pointer;
  // DaisyUI .select ships its own chevron; we render one in the template.
  background-image: none;
  appearance: none;
  padding-inline-end: 0.75rem;
}

html[data-density="compact"] {
  .app-rich-select--ghost {
    min-width: 9.5rem;

    :deep(.dropdown-content) {
      width: max-content;
      min-width: 9.5rem;
    }
  }

  .app-rich-select__trigger--ghost {
    gap: 0.5rem;
    padding: 0.25rem 0.5rem;
  }

  .app-rich-select__option {
    gap: 0.5rem;
    padding: 0.375rem 0.625rem;
  }
}
</style>
