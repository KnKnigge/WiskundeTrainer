import type { LevelId } from '../../core/levels';
import type { TriangleLayout } from '../shared/triangle';

export type Ratio = 'sin' | 'cos' | 'tan';
/** Sides seen from the angle: O = overstaande, A = aanliggende, L = langste zijde. */
export type SideRole = 'O' | 'A' | 'L';
/** "Only tangent" or "sine, cosine and tangent mixed" (student's choice, 4 Mavo). */
export type RatioSet = 'tan' | 'all';
export type Target = 'angle' | 'side';

/** SOL CAL TOA: which side is above and which below the line. */
export const RATIO_PARTS: Record<Ratio, [SideRole, SideRole]> = {
  sin: ['O', 'L'],
  cos: ['A', 'L'],
  tan: ['O', 'A'],
};

/** Fixed codes for the common mistakes (CLAUDE.md, paragraph 13). */
export type GonioMistakeCode =
  /** tan instead of tan⁻¹ for an angle, or tan⁻¹ instead of tan for a side. */
  | 'GON_INVERSE_SWAP'
  /** Division the wrong way round: tan 35° : 6 instead of 6 : tan 35°. */
  | 'GON_FLIPPED_DIVISION'
  /** Multiplied instead of divided, or the other way round. */
  | 'GON_TIMES_DIVIDE'
  /** O and A swapped (for an angle: 90° minus the correct angle). */
  | 'GON_SWAPPED_OA'
  /** Used another ratio (sin/cos/tan) than the right one. Only when all three are practised. */
  | 'GON_WRONG_RATIO'
  /** Calculator in radians instead of degrees. */
  | 'GON_RADIANS'
  /** Correct calculation, but not or wrongly rounded. */
  | 'GON_ROUNDING';

export interface GonioMistake {
  code: GonioMistakeCode;
  /** The exact (unrounded) value a student gets with this mistake. */
  value: number;
}

export interface GonioProblem {
  topic: 'goniometry';
  level: LevelId;
  ratioSet: RatioSet;
  target: Target;
  /** The ratio to use (SOL CAL TOA). */
  ratio: Ratio;
  /** Vertex names in triangle order, e.g. ["A", "B", "C"]. */
  vertices: [string, string, string];
  rightAngleAt: string;
  /** The vertex of the angle that is given or asked. */
  angleAt: string;
  /** Names of the sides seen from the angle, e.g. { O: "BC", A: "AB", L: "AC" }. */
  sides: Record<SideRole, string>;
  /** Exact lengths of all three sides. */
  lengths: Record<SideRole, number>;
  /** Exact size of the angle in degrees (a whole number when it is given). */
  angle: number;
  /** The given sides (one for a side question, two for an angle question). */
  given: SideRole[];
  /** The asked side (null for an angle question). */
  asked: SideRole | null;
  exactAnswer: number;
  /** The answer as the student should give it: angle whole, side 1 decimal. */
  answer: number;
  decimals: 0 | 1;
  /** Answers belonging to common mistakes, in order of priority. */
  mistakes: GonioMistake[];
  figure: TriangleLayout;
  unit: 'cm';
}
