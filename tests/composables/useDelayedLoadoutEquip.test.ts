import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { effectScope } from "vue";
import {
  EQUIP_LOADOUT_DELAY_MS,
  useDelayedLoadoutEquip,
} from "../../src/composables/useDelayedLoadoutEquip";

function inScope() {
  const scope = effectScope();
  const api = scope.run(() => useDelayedLoadoutEquip())!;
  return { scope, ...api };
}

describe("useDelayedLoadoutEquip (issue #744)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits 3 seconds, then equips exactly once", () => {
    const { scope, pending, start } = inScope();
    const apply = vi.fn();

    start(apply);
    expect(pending.value).toBe(true);
    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS - 1);
    expect(apply).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(pending.value).toBe(false);

    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS * 2);
    scope.stop();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it("ignores a second click while counting down", () => {
    const { scope, start } = inScope();
    const first = vi.fn();
    const second = vi.fn();

    start(first);
    start(second);
    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS);

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).not.toHaveBeenCalled();
    scope.stop();
  });

  it("never equips after Cancel, even when the card goes away", () => {
    const { scope, pending, start, cancel } = inScope();
    const apply = vi.fn();

    start(apply);
    cancel();
    expect(pending.value).toBe(false);
    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS);
    scope.stop();
    window.dispatchEvent(new Event("pagehide"));

    expect(apply).not.toHaveBeenCalled();
  });

  it("equips at once when the card goes away mid-countdown", () => {
    const { scope, start } = inScope();
    const apply = vi.fn();

    start(apply);
    scope.stop();
    expect(apply).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS);
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it("equips at once when the page is closing", () => {
    const { scope, pending, start } = inScope();
    const apply = vi.fn();

    start(apply);
    window.dispatchEvent(new Event("pagehide"));
    expect(apply).toHaveBeenCalledTimes(1);
    expect(pending.value).toBe(false);

    window.dispatchEvent(new Event("pagehide"));
    scope.stop();
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it("finishes the pending equip first when another result is equipped", () => {
    const a = inScope();
    const b = inScope();
    const order: string[] = [];

    a.start(() => order.push("a"));
    b.start(() => order.push("b"));
    expect(order).toEqual(["a"]);
    expect(a.pending.value).toBe(false);
    expect(b.pending.value).toBe(true);

    vi.advanceTimersByTime(EQUIP_LOADOUT_DELAY_MS);
    expect(order).toEqual(["a", "b"]);

    a.scope.stop();
    b.scope.stop();
    expect(order).toEqual(["a", "b"]);
  });

  it("flush() equips at once and only while pending", () => {
    const { scope, start, flush } = inScope();
    const apply = vi.fn();

    flush();
    expect(apply).not.toHaveBeenCalled();

    start(apply);
    flush();
    flush();
    expect(apply).toHaveBeenCalledTimes(1);
    scope.stop();
  });
});
