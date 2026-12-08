import { getCurrentScope, onScopeDispose, ref } from "vue";

/** How long "Equip loadout" waits, showing Cancel, before it equips (issue #744). */
export const EQUIP_LOADOUT_DELAY_MS = 3000;

/** The flush of the one equip that is counting down anywhere in the app, if any. */
let activeFlush: (() => void) | null = null;

function reportError(error: unknown) {
  console.error("Equipping the loadout failed", error);
}

/**
 * Delays an optimizer "Equip loadout" so a misclick can be cancelled (issue #744).
 *
 * `start(apply)` counts down `delayMs`, then runs `apply` once. `cancel()`
 * drops it. The equip is never lost by leaving early: it runs at once when the
 * owning component/scope goes away (result card closed, new run, resonator
 * switch), on `pagehide`, and when another equip starts — so only one equip is
 * ever pending and they land in click order.
 */
export function useDelayedLoadoutEquip(options: { delayMs?: number } = {}) {
  const delayMs = options.delayMs ?? EQUIP_LOADOUT_DELAY_MS;
  const pending = ref(false);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let action: (() => unknown) | null = null;

  function clear() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    action = null;
    pending.value = false;
    if (activeFlush === flush) {
      activeFlush = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pagehide", flush);
    }
  }

  function flush() {
    const run = action;
    if (!pending.value || !run) return;
    clear();
    // Synchronous, so the store writes land before a closing page goes away.
    try {
      Promise.resolve(run()).catch(reportError);
    } catch (error) {
      reportError(error);
    }
  }

  function cancel() {
    clear();
  }

  function start(apply: () => unknown) {
    if (pending.value) return;
    if (activeFlush && activeFlush !== flush) {
      activeFlush();
    }
    action = apply;
    pending.value = true;
    activeFlush = flush;
    timer = setTimeout(flush, delayMs);
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", flush);
    }
  }

  if (getCurrentScope()) {
    onScopeDispose(flush);
  }

  return { pending, delayMs, start, cancel, flush };
}
