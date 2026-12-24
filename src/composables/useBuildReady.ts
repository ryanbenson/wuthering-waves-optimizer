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

const RESULTS_READY: InjectionKey<Readonly<Ref<boolean>>> = Symbol("resultsReady");

/** Calculator.vue shares whether the stats and damage on screen are final. */
export function provideResultsReady(areReady: Readonly<Ref<boolean>>) {
  provide(RESULTS_READY, areReady);
}

/** False until the loaded build has been fully calculated, rotations included (#836). */
export function useResultsReady(): ComputedRef<boolean> {
  const areReady = inject(RESULTS_READY, null);
  return computed(() => areReady?.value ?? true);
}
