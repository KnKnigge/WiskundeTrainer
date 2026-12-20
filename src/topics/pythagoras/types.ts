import type { LevelId } from '../../core/levels';

/** A side named by its two end points, e.g. "PQ". */
export type SideName = string;

export interface GivenSide {
  side: SideName;
  length: number;
}

/** Fixed codes for the common mistakes (see CLAUDE.md, paragraph 13). */
export type MistakeCode =
  /** Looking for a leg (rechthoekszijde) but added the squares anyway. */
  | 'PYT_ADDED_INSTEAD_OF_SUBTRACTED'
  /** Correct sum/difference of squares, but forgot the square root. */
  | 'PYT_FORGOT_ROOT'
  /** Added/subtracted the sides themselves, without squaring. */
  | 'PYT_NOT_SQUARED'
  /** Treated squaring as doubling (6² = 12). */
  | 'PYT_SQUARE_AS_DOUBLE'
  /** Correct calculation, but not or wrongly rounded (6,48 / 6 / 6,4 instead of 6,5). */
  | 'PYT_ROUNDING';
// Note: "kleine min grote" (small minus big) is a known mistake too, but it
// cannot be recognised from the final answer: the calculator gives an error
// (root of a negative number) and dropping the minus sign gives the correct
// answer. It therefore has no code here.

export interface MistakeAnswer {
  code: MistakeCode;
  /** The (rounded to 1 decimal) answer a student would give with this mistake. */
  value: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface PythagorasProblem {
  topic: 'pythagoras';
  level: LevelId;
  /** Vertex names in triangle order, e.g. ["P", "Q", "R"]. */
  vertices: [string, string, string];
  /** The vertex with the right angle. */
  rightAngleAt: string;
  /** The two given sides. */
  given: [GivenSide, GivenSide];
  /** The side to calculate. */
  asked: SideName;
  /** True if the asked side is the hypotenuse (schuine zijde). */
  askedIsHypotenuse: boolean;
  /** Exact (unrounded) length of the asked side. */
  exactAnswer: number;
  /** The answer as the student should give it: rounded to 1 decimal if needed. */
  answer: number;
  /** True when the answer is a whole number (a "nice" triple). */
  wholeAnswer: boolean;
  /** Answers belonging to common mistakes; all differ from `answer` and each other. */
  mistakes: MistakeAnswer[];
  /** Figure: vertex coordinates (in cm, rotated/mirrored) for drawing later. */
  figure: {
    points: Record<string, Point>;
    rotationDeg: number;
    mirrored: boolean;
  };
  /** Unit of length shown to the student. */
  unit: 'cm';
}
