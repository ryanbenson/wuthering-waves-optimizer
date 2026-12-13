/**
 * What the timing engine is expected to reproduce from each wuwalab reference
 * rotation (tests/calculator/rotationTimingReference.test.ts). Our own
 * analysis only: row numbers and reasons, never the rotations' contents,
 * which stay in the gitignored reference/ folder (ADR 0047).
 *
 * Every gap between two rows matches the engine to the frame except the rows
 * listed under `differences`. Reasons:
 * - post-swap wait: the next character starts later than the swap frame.
 *   The frame data doesn't record why (swap cooldowns, landing, positioning).
 * - 1-frame trim: the author's gap is one frame off the ability's length.
 * - echo cast: an echo whose cast takes field time; echo frames aren't in the
 *   character snapshots, so the engine counts it as 0.
 * - instant dash: an "idash" cancel, which isn't always the +22 frames of a dash.
 * - author timing: a gap the author set by hand that no frame-data rule explains.
 *
 * Re-record after `npm run fixtures:wuwalab` brings an edited rotation (the
 * test skips it and says so): list the rows whose gap differs and give each
 * the first reason that fits, in the order above but with "echo cast" before
 * "1-frame trim" for rows without frame data. Last recorded 2026-12-13 on
 * the copies fetched 2026-12-09.
 */
export type GapReason = "post-swap wait" | "1-frame trim" | "echo cast" | "instant dash" | "author timing";

export interface ReferenceExpectation {
  /**
   * `referenceFingerprint` of the rotation these were recorded on. wuwalab's
   * community edits rotations, so a refetch can change the rows; the test
   * skips a rotation whose fingerprint no longer matches.
   */
  fingerprint: string;
  /** Gaps between rows (rows − 1). */
  gaps: number;
  /** Gaps the engine reproduces to the frame. */
  exact: number;
  /** Row index → why that row's gap differs. */
  differences: Record<number, GapReason>;
}

export const referenceExpectations: Record<number, ReferenceExpectation> = {
  484: {
    fingerprint: "2e0882e0cef1350b",
    gaps: 248,
    exact: 230,
    differences: {
      5: "post-swap wait",
      9: "post-swap wait",
      15: "post-swap wait",
      23: "post-swap wait",
      26: "post-swap wait",
      51: "post-swap wait",
      54: "post-swap wait",
      73: "1-frame trim",
      75: "post-swap wait",
      103: "post-swap wait",
      106: "post-swap wait",
      127: "post-swap wait",
      155: "post-swap wait",
      158: "post-swap wait",
      179: "post-swap wait",
      207: "post-swap wait",
      210: "post-swap wait",
      231: "post-swap wait",
    },
  },
  647: {
    fingerprint: "6df3b4fd6dc6bc15",
    gaps: 320,
    exact: 261,
    differences: {
      4: "echo cast",
      25: "post-swap wait",
      26: "author timing",
      39: "post-swap wait",
      44: "post-swap wait",
      50: "post-swap wait",
      58: "post-swap wait",
      65: "post-swap wait",
      71: "author timing",
      80: "post-swap wait",
      81: "author timing",
      87: "author timing",
      91: "post-swap wait",
      97: "post-swap wait",
      100: "echo cast",
      105: "author timing",
      106: "post-swap wait",
      111: "post-swap wait",
      116: "author timing",
      125: "post-swap wait",
      126: "post-swap wait",
      130: "post-swap wait",
      137: "post-swap wait",
      151: "post-swap wait",
      159: "post-swap wait",
      160: "author timing",
      166: "post-swap wait",
      170: "author timing",
      175: "1-frame trim",
      181: "post-swap wait",
      186: "post-swap wait",
      192: "post-swap wait",
      197: "post-swap wait",
      203: "post-swap wait",
      205: "post-swap wait",
      209: "author timing",
      216: "author timing",
      219: "author timing",
      226: "post-swap wait",
      230: "echo cast",
      236: "post-swap wait",
      243: "post-swap wait",
      248: "post-swap wait",
      253: "post-swap wait",
      254: "post-swap wait",
      263: "post-swap wait",
      267: "post-swap wait",
      272: "post-swap wait",
      283: "post-swap wait",
      286: "author timing",
      291: "post-swap wait",
      292: "post-swap wait",
      293: "echo cast",
      299: "post-swap wait",
      304: "post-swap wait",
      307: "post-swap wait",
      310: "post-swap wait",
      315: "post-swap wait",
      319: "post-swap wait",
    },
  },
  1097: {
    fingerprint: "3a91839ca226d6e7",
    gaps: 254,
    exact: 223,
    differences: {
      4: "echo cast",
      12: "post-swap wait",
      13: "post-swap wait",
      21: "post-swap wait",
      34: "post-swap wait",
      41: "echo cast",
      54: "post-swap wait",
      56: "post-swap wait",
      59: "echo cast",
      65: "post-swap wait",
      66: "author timing",
      67: "post-swap wait",
      78: "instant dash",
      83: "author timing",
      96: "echo cast",
      109: "author timing",
      113: "post-swap wait",
      116: "post-swap wait",
      122: "echo cast",
      133: "author timing",
      147: "echo cast",
      159: "author timing",
      163: "post-swap wait",
      172: "echo cast",
      183: "author timing",
      197: "echo cast",
      209: "author timing",
      213: "post-swap wait",
      217: "post-swap wait",
      225: "echo cast",
      239: "author timing",
    },
  },
  1119: {
    fingerprint: "1578fc37157f487d",
    gaps: 227,
    exact: 208,
    differences: {
      7: "1-frame trim",
      21: "post-swap wait",
      41: "1-frame trim",
      52: "1-frame trim",
      53: "post-swap wait",
      68: "post-swap wait",
      79: "1-frame trim",
      99: "1-frame trim",
      100: "post-swap wait",
      115: "post-swap wait",
      122: "1-frame trim",
      146: "1-frame trim",
      147: "post-swap wait",
      162: "post-swap wait",
      169: "1-frame trim",
      193: "1-frame trim",
      194: "post-swap wait",
      209: "post-swap wait",
      216: "1-frame trim",
    },
  },
  1177: {
    fingerprint: "41fe04e3bf940f80",
    gaps: 181,
    exact: 155,
    differences: {
      7: "author timing",
      8: "post-swap wait",
      9: "post-swap wait",
      15: "post-swap wait",
      19: "post-swap wait",
      22: "echo cast",
      29: "1-frame trim",
      45: "post-swap wait",
      49: "post-swap wait",
      60: "echo cast",
      67: "1-frame trim",
      84: "post-swap wait",
      88: "post-swap wait",
      91: "echo cast",
      97: "echo cast",
      104: "1-frame trim",
      121: "post-swap wait",
      125: "post-swap wait",
      128: "echo cast",
      134: "echo cast",
      141: "1-frame trim",
      158: "post-swap wait",
      162: "post-swap wait",
      165: "echo cast",
      171: "echo cast",
      178: "1-frame trim",
    },
  },
};
