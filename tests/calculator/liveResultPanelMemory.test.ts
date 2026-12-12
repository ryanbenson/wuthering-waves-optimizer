import { describe, expect, it } from "vitest";
import {
  isRotationOpen,
  resolveDetailTab,
  withDetailTab,
  withRotationsOpen,
} from "../../src/calculator/liveResultPanelMemory";
import { rotationIdForTarget } from "../../src/calculator/liveResultBar";

describe("Full breakdown tab memory (#734)", () => {
  it("opens on Overview with nothing saved or a broken value", () => {
    expect(resolveDetailTab(undefined, "Brant")).toBe("overview");
    expect(resolveDetailTab({}, "Brant")).toBe("overview");
    expect(resolveDetailTab({ liveResultDetailTabByCharacter: { Brant: "nope" } }, "Brant")).toBe("overview");
    expect(resolveDetailTab({ liveResultDetailTabByCharacter: "broken" }, "Brant")).toBe("overview");
  });

  it("saves the tab per character and keeps the rest of the config", () => {
    let config: Record<string, any> = { other: 1 };
    config = withDetailTab(config, "Brant", "rotations");
    config = withDetailTab(config, "Carlotta", "attacks");
    expect(resolveDetailTab(config, "Brant")).toBe("rotations");
    expect(resolveDetailTab(config, "Carlotta")).toBe("attacks");
    expect(resolveDetailTab(config, "Jinhsi")).toBe("overview");
    expect(config.other).toBe(1);
  });

  it("replaces a malformed saved map", () => {
    const config = withDetailTab({ liveResultDetailTabByCharacter: "broken" }, "Brant", "attacks");
    expect(config.liveResultDetailTabByCharacter).toEqual({ Brant: "attacks" });
  });
});

describe("Rotations open state (#734)", () => {
  const first = { isFirst: true, targetRotationId: null };
  const later = { isFirst: false, targetRotationId: null };

  it("opens only the first rotation and the target rotation by default", () => {
    expect(isRotationOpen({}, "Brant", "a", first)).toBe(true);
    expect(isRotationOpen({}, "Brant", "b", later)).toBe(false);
    expect(isRotationOpen({}, "Brant", "b", { isFirst: false, targetRotationId: "b" })).toBe(true);
  });

  it("a saved choice wins over both defaults", () => {
    let config = withRotationsOpen({}, "Brant", ["a"], false);
    config = withRotationsOpen(config, "Brant", ["c"], true);
    expect(isRotationOpen(config, "Brant", "a", { isFirst: true, targetRotationId: "a" })).toBe(false);
    expect(isRotationOpen(config, "Brant", "c", later)).toBe(true);
  });

  it("saves several at once (Expand all / Collapse all) and leaves other characters alone", () => {
    let config = withRotationsOpen({}, "Carlotta", ["x"], true);
    config = withRotationsOpen(config, "Brant", ["a", "b"], true);
    config = withRotationsOpen(config, "Brant", ["a", "b"], false);
    expect(config.rotationsOpenByCharacter).toEqual({ Carlotta: { x: true }, Brant: { a: false, b: false } });
  });

  it("ignores a malformed saved value", () => {
    expect(isRotationOpen({ rotationsOpenByCharacter: { Brant: { a: "yes" } } }, "Brant", "a", later)).toBe(false);
    const config = withRotationsOpen({ rotationsOpenByCharacter: { Brant: "broken" } }, "Brant", ["a"], true);
    expect(config.rotationsOpenByCharacter.Brant).toEqual({ a: true });
  });
});

describe("rotationIdForTarget (#734)", () => {
  it("reads the id of a rotation target only", () => {
    expect(rotationIdForTarget("Rotation:abc-1")).toBe("abc-1");
    expect(rotationIdForTarget("Rotation:")).toBeNull();
    expect(rotationIdForTarget("Attack:basicAttacks|x")).toBeNull();
    expect(rotationIdForTarget(null)).toBeNull();
  });
});
