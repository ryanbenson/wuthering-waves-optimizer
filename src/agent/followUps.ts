/**
 * Follow-up questions shown under the build assistant's latest answer (#781),
 * for players who don't know what to ask next. Picked in the browser from a
 * fixed list about the open character, so they cost no model call. A question
 * is only offered when the snapshot has what answers it. No teammate question
 * until there's a team data source (#768); typed questions still work.
 */

export const FOLLOW_UP_LIMIT = 3;

/** What the current snapshot can answer, beyond the basics. */
export type FollowUpFacts = {
  /** The rotation breakdown exists (a rotation, not a single attack, is measured). */
  hasRotationBreakdown: boolean;
  hasSubstatRolls: boolean;
  /** The next sequence node's number, or null at max sequence / nothing to measure. */
  nextSequence: number | null;
};

export const NO_FOLLOW_UP_FACTS: FollowUpFacts = { hasRotationBreakdown: false, hasSubstatRolls: false, nextSequence: null };

const normalize = (text: string) => text.trim().toLowerCase().replace(/\s+/g, " ");

/**
 * Up to `limit` questions not yet asked in this chat. The newer kinds of
 * question (rotation, substats, sequence) come first, since players are least
 * likely to think of them; then the basics.
 */
export function pickFollowUps(
  characterName: string | null,
  askedQuestions: string[],
  facts: FollowUpFacts,
  limit = FOLLOW_UP_LIMIT,
): string[] {
  const asked = new Set(askedQuestions.map(normalize));
  const candidates: string[] = characterName
    ? [
        ...(facts.hasRotationBreakdown ? ["What does most of my damage?"] : []),
        ...(facts.hasSubstatRolls ? ["Which substat should I roll for?"] : []),
        ...(facts.nextSequence !== null ? [`Is S${facts.nextSequence} worth it for ${characterName}?`] : []),
        "What should I upgrade next?",
        `Is my weapon good on ${characterName}?`,
        `How does ${characterName} work?`,
      ]
    : ["What should I build next?", "Which of my characters are the strongest?"];
  return candidates.filter((question) => !asked.has(normalize(question))).slice(0, limit);
}
