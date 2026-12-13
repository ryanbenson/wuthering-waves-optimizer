import { describe, expect, it } from "vitest";
import { NO_FOLLOW_UP_FACTS, pickFollowUps } from "../../src/agent/followUps";

const ALL = { hasRotationBreakdown: true, hasSubstatRolls: true, nextSequence: 2 };

describe("pickFollowUps (#781)", () => {
  it("offers the newer kinds of question first, at most three", () => {
    expect(pickFollowUps("Carlotta", [], ALL)).toEqual([
      "What does most of my damage?",
      "Which substat should I roll for?",
      "Is S2 worth it for Carlotta?",
    ]);
  });

  it("leaves out questions already asked in this chat, ignoring case and spacing", () => {
    expect(pickFollowUps("Carlotta", ["what does most of my  damage?", "Is S2 worth it for Carlotta?"], ALL)).toEqual([
      "Which substat should I roll for?",
      "What should I upgrade next?",
      "Is my weapon good on Carlotta?",
    ]);
  });

  it("only offers a question the snapshot can answer", () => {
    expect(pickFollowUps("Carlotta", [], NO_FOLLOW_UP_FACTS)).toEqual([
      "What should I upgrade next?",
      "Is my weapon good on Carlotta?",
      "How does Carlotta work?",
    ]);
    expect(pickFollowUps("Carlotta", [], ALL, 10).some((q) => q.includes("team"))).toBe(false);
    expect(pickFollowUps("Carlotta", [], { ...NO_FOLLOW_UP_FACTS, nextSequence: null }).some((q) => q.startsWith("Is S"))).toBe(false);
  });

  it("falls back to general questions without an open character", () => {
    expect(pickFollowUps(null, ["What should I build next?"], ALL)).toEqual(["Which of my characters are the strongest?"]);
  });
});
