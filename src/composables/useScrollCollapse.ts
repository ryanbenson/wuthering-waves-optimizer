import { onMounted, onUnmounted, ref } from "vue";

/** Within this many px of the top, the chrome always shows. */
export const SCROLL_COLLAPSE_TOP_PX = 80;
/** Ignore scrolls smaller than this, so a jittery finger doesn't flicker it. */
export const SCROLL_COLLAPSE_MIN_DELTA_PX = 8;

/**
 * How far the player scrolled, separate from where the browser put the page.
 * Collapsing changes heights (the v3 command bar shrinks), and the browser
 * then moves the scroll position itself (scroll anchoring, or the end of the
 * page pulling it up). Read as scrolling, those moves flipped the chrome back
 * and forth forever at some positions. So the player's scroll is measured by
 * how far the content on screen moved, which those moves leave still. The
 * position `y` is still what "near the top" uses.
 */
export type ScrollCollapseState = { collapsed: boolean; pending: number };

/** One animation frame: the scroll position now and how far the player scrolled since the last frame. */
export function stepScrollCollapse(state: ScrollCollapseState, y: number, scrolled: number): ScrollCollapseState {
  if (y <= SCROLL_COLLAPSE_TOP_PX) return { collapsed: false, pending: 0 };
  // Small moves add up until they count, so slow scrolls still do something.
  const pending = state.pending + scrolled;
  if (Math.abs(pending) < SCROLL_COLLAPSE_MIN_DELTA_PX) return { collapsed: state.collapsed, pending };
  return { collapsed: pending > 0, pending: 0 };
}

// One state for the whole page, so everything that tucks away does it together.
const isCollapsed = ref(false);
let pending = 0;
let lastY = 0;
// An element in the middle of the screen and where it was last frame.
let reference: Element | null = null;
let referenceTop = 0;
let frame = 0;
let users = 0;

function pickReference() {
  reference = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
  referenceTop = reference?.getBoundingClientRect().top ?? 0;
}

function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const y = window.scrollY;
    // Content moving up the screen is a scroll down. Without a reference, fall back to the position.
    const scrolled = reference?.isConnected ? referenceTop - reference.getBoundingClientRect().top : y - lastY;
    const next = stepScrollCollapse({ collapsed: isCollapsed.value, pending }, y, scrolled);
    pending = next.pending;
    isCollapsed.value = next.collapsed;
    lastY = y;
    pickReference();
  });
}

/**
 * Phones: true while the page is being scrolled down, for chrome that slides
 * out of the way (the v3 bottom bar). Only the window's own scroll counts, not
 * scrolling inside a menu or panel.
 */
export function useScrollCollapse() {
  onMounted(() => {
    if (users++ === 0) {
      lastY = window.scrollY;
      pending = 0;
      reference = null;
      isCollapsed.value = false;
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  });
  onUnmounted(() => {
    if (--users === 0) {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      reference = null;
      isCollapsed.value = false;
    }
  });
  return { isCollapsed };
}
