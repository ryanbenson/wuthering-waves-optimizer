import { computed, inject, provide, type ComputedRef, type InjectionKey, type Ref } from "vue";

const BUILD_READY: InjectionKey<Readonly<Ref<boolean>>> = Symbol("buildReady");

/** Calculator.vue shares whether the open build's character and weapon data have loaded. */
export function provideBuildReady(isReady: Readonly<Ref<boolean>>) {
  provide(BUILD_READY, isReady);
}

/**
 * False while the open build is still loading. An optimizer run copies the
 * build's stats when it starts, so one started too early stays wrong.
 */
export function useBuildReady(): ComputedRef<boolean> {
  const isReady = inject(BUILD_READY, null);
  return computed(() => isReady?.value ?? true);
}
