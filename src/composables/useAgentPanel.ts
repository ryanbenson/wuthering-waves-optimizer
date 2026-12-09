import { computed, ref } from "vue";
import { useAuth } from "./useAuth";

/**
 * Whether the private build assistant's panel is open (ADR 0065). Module-level
 * so the rail button, the phone header, the "…" menu and the panel share it.
 * `canUse` only decides what the UI shows; the server checks the grant on
 * every request.
 */
const isOpen = ref(false);

export function useAgentPanel() {
  const { hasGrant, isLoggedIn } = useAuth();
  const canUse = computed(() => isLoggedIn.value && hasGrant("private"));

  return {
    isOpen,
    canUse,
    open: () => {
      if (canUse.value) isOpen.value = true;
    },
    close: () => {
      isOpen.value = false;
    },
    toggle: () => {
      isOpen.value = canUse.value ? !isOpen.value : false;
    },
  };
}

/** Test helper. */
export function resetAgentPanel() {
  isOpen.value = false;
}
