import { describe, expect, it } from "vitest";
import { NO_FOLLOW_UP_FACTS, pickFollowUps, starterQuestions } from "../../src/agent/followUps";

const ALL = { hasRotationBreakdown: true, hasSubstatRolls: true, nextSequence: 2 };
const CARLOTTA = { key: "Carlotta", name: "Carlotta" };
const texts = (questions: { text: string }[]) => questions.map((q) => q.text);

describe("pickFollowUps (#781)", () => {
  it("offers the newer kinds of question first, at most three", () => {
    expect(texts(pickFollowUps(CARLOTTA, [], ALL))).toEqual([
      "What does most of my damage?",
      "Which substat should I roll for?",
      "Is S2 worth it for Carlotta?",
    ]);
  });

  it("leaves out questions already asked in this chat, ignoring case and spacing", () => {
    expect(texts(pickFollowUps(CARLOTTA, ["what does most of my  damage?", "Is S2 worth it for Carlotta?"], ALL))).toEqual([
      "Which substat should I roll for?",
      "What should I upgrade next?",
      "Is my weapon good on Carlotta?",
    ]);
  });

  it("only offers a question the snapshot can answer", () => {
    expect(texts(pickFollowUps(CARLOTTA, [], NO_FOLLOW_UP_FACTS))).toEqual([
      "What should I upgrade next?",
      "Is my weapon good on Carlotta?",
      "How does Carlotta work?",
    ]);
    expect(texts(pickFollowUps(CARLOTTA, [], ALL, 10)).some((q) => q.includes("team"))).toBe(false);
    expect(texts(pickFollowUps(CARLOTTA, [], { ...NO_FOLLOW_UP_FACTS, nextSequence: null })).some((q) => q.startsWith("Is S"))).toBe(false);
  });

  it("falls back to general questions without an open character", () => {
    expect(texts(pickFollowUps(null, ["What should I build next?"], ALL))).toEqual(["Which of my characters are the strongest?"]);
  });
});

describe("suggested questions the server can recognise (#782)", () => {
  it("marks only 'How does {name} work?' as a kit summary, for the open character", () => {
    const starters = starterQuestions({ key: "Carlotta", name: "Carlotta" });
    expect(starters[0]).toEqual({ text: "How does Carlotta work?", intent: { kind: "kitSummary", characterKey: "Carlotta" } });
    expect(starters.slice(1).every((q) => !q.intent)).toBe(true);

    const followUp = pickFollowUps(CARLOTTA, [], NO_FOLLOW_UP_FACTS).find((q) => q.intent);
    expect(followUp?.intent).toEqual({ kind: "kitSummary", characterKey: "Carlotta" });
  });

  it("uses the character's key, not the shown name, which can differ", () => {
    const [kit] = starterQuestions({ key: "RoverSpectroFemale", name: "Rover (Spectro)" });
    expect(kit).toEqual({ text: "How does Rover (Spectro) work?", intent: { kind: "kitSummary", characterKey: "RoverSpectroFemale" } });
  });

  it("has no kit question without an open character", () => {
    expect(starterQuestions(null).some((q) => q.intent)).toBe(false);
  });
});
