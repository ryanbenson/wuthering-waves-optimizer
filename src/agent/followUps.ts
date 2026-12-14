/**
 * Suggested questions in the build assistant: the starters on an empty chat
 * and the follow-ups under the latest answer (#781), for players who don't
 * know what to ask. Picked in the browser from a fixed list about the open
 * character, so they cost no model call. A follow-up is only offered when
 * the snapshot has what answers it. No teammate question until there's a
 * team data source (#768); typed questions still work.
 */
import type { AgentIntent } from "./protocol";

export const FOLLOW_UP_LIMIT = 3;

/**
 * A question to offer. `intent` lets the server recognise it without reading
 * the wording: "How does {name} work?" is answered from a shared cache (#782).
 */
export type SuggestedQuestion = { text: string; intent?: AgentIntent };

export type SuggestionCharacter = { key: string; name: string };

/** What the current snapshot can answer, beyond the basics. */
export type FollowUpFacts = {
  /** The rotation breakdown exists (a rotation, not a single attack, is measured). */
  hasRotationBreakdown: boolean;
  hasSubstatRolls: boolean;
  /** The next sequence node's number, or null at max sequence / nothing to measure. */
  nextSequence: number | null;
};

export const NO_FOLLOW_UP_FACTS: FollowUpFacts = { hasRotationBreakdown: false, hasSubstatRolls: false, nextSequence: null };

const NO_CHARACTER: SuggestedQuestion[] = [{ text: "What should I build next?" }, { text: "Which of my characters are the strongest?" }];

const normalize = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

/** "How does {name} work?", marked so the server can answer it from the shared cache. */
export function kitSummaryQuestion(character: SuggestionCharacter): SuggestedQuestion {
  return { text: `How does ${character.name} work?`, intent: { kind: "kitSummary", characterKey: character.key } };
}

/** The questions on an empty chat. */
export function starterQuestions(character: SuggestionCharacter | null): SuggestedQuestion[] {
  if (!character) return NO_CHARACTER;
  return [
    kitSummaryQuestion(character),
    { text: "What should I upgrade next?" },
    { text: "Which substat should I roll for?" },
    { text: `Is my weapon good on ${character.name}?` },
  ];
}

/**
 * Up to `limit` questions not yet asked in this chat. The newer kinds of
 * question (rotation, substats, sequence) come first, since players are least
 * likely to think of them; then the basics.
 */
export function pickFollowUps(
  character: SuggestionCharacter | null,
  askedQuestions: string[],
  facts: FollowUpFacts,
  limit = FOLLOW_UP_LIMIT,
): SuggestedQuestion[] {
  const asked = new Set(askedQuestions.map(normalize));
  const candidates: SuggestedQuestion[] = character
    ? [
        ...(facts.hasRotationBreakdown ? [{ text: "What does most of my damage?" }] : []),
        ...(facts.hasSubstatRolls ? [{ text: "Which substat should I roll for?" }] : []),
        ...(facts.nextSequence !== null ? [{ text: `Is S${facts.nextSequence} worth it for ${character.name}?` }] : []),
        { text: "What should I upgrade next?" },
        { text: `Is my weapon good on ${character.name}?` },
        kitSummaryQuestion(character),
      ]
    : NO_CHARACTER;
  return candidates.filter((question) => !asked.has(normalize(question.text))).slice(0, limit);
}
