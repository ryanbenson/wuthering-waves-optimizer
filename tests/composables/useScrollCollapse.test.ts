import { describe, expect, it } from "vitest";
import {
  SCROLL_COLLAPSE_MIN_DELTA_PX,
  SCROLL_COLLAPSE_TOP_PX,
  stepScrollCollapse,
} from "../../src/composables/useScrollCollapse";

describe("stepScrollCollapse", () => {
  const below = SCROLL_COLLAPSE_TOP_PX + 200;
  const shown = { collapsed: false, pending: 0 };
  const tucked = { collapsed: true, pending: 0 };

  it("collapses on a scroll down past the top", () => {
    expect(stepScrollCollapse(shown, below, 40).collapsed).toBe(true);
  });

  it("comes back on any real scroll up", () => {
    expect(stepScrollCollapse(tucked, below, -40).collapsed).toBe(false);
  });

  it("always shows near the top, whichever way it moved", () => {
    expect(stepScrollCollapse(tucked, SCROLL_COLLAPSE_TOP_PX, 40).collapsed).toBe(false);
    expect(stepScrollCollapse(tucked, 10, -40).collapsed).toBe(false);
  });

  it("keeps its state on a small move, and adds small moves up until they count", () => {
    const small = SCROLL_COLLAPSE_MIN_DELTA_PX - 1;
    expect(stepScrollCollapse(tucked, below, -small).collapsed).toBe(true);
    expect(stepScrollCollapse(shown, below, small).collapsed).toBe(false);
    const once = stepScrollCollapse(shown, below, small);
    expect(stepScrollCollapse(once, below, small)).toEqual({ collapsed: true, pending: 0 });
  });
});

// The loop players hit on phones: tucking shrinks the command bar at the top
// of the page, the browser moves the scroll position so the content stays
// still (scroll anchoring), and that move used to read as a scroll up.
describe("a collapse that changes the page's height", () => {
  const BAR = { shown: 60, compact: 30 };
  const CONTENT_TOP = 1000; // where the content starts, below the bar

  const simulate = (frames: number, playerMoves: Record<number, number> = {}, anchoring = true) => {
    let state = { collapsed: false, pending: 0 };
    let bar = BAR.shown;
    let y = 500;
    let contentOnScreen = CONTENT_TOP + bar - y;
    const seen: boolean[] = [];
    for (let i = 0; i < frames; i++) {
      y += playerMoves[i] ?? 0;
      const nextBar = state.collapsed ? BAR.compact : BAR.shown;
      if (anchoring) y += nextBar - bar;
      bar = nextBar;
      const nowOnScreen = CONTENT_TOP + bar - y;
      state = stepScrollCollapse(state, y, contentOnScreen - nowOnScreen);
      contentOnScreen = nowOnScreen;
      seen.push(state.collapsed);
    }
    return seen;
  };

  it("doesn't flip back and forth after a scroll down", () => {
    expect(simulate(10, { 0: 40 })).toEqual(Array(10).fill(true));
  });

  it("doesn't flip in a browser without scroll anchoring either", () => {
    expect(simulate(10, { 0: 40 }, false)).toEqual(Array(10).fill(true));
  });

  it("still comes back on the player's own scroll up, and tucks again on the next scroll down", () => {
    const seen = simulate(9, { 0: 40, 3: -20, 6: 20 });
    expect(seen).toEqual([true, true, true, false, false, false, true, true, true]);
  });
});
