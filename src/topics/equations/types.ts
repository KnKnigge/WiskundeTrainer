import type { LevelId } from '../../core/levels';
import type { MistakeValue } from '../../core/mistake-match';

/** The four operations of an arrow chain (pijlenketting). */
export type Op = '+' | '−' | '×' | '÷';

/** One arrow of the chain, e.g. "× 3" or "+ 5". */
export interface ChainStep {
  op: Op;
  n: number;
}

/** Fixed codes for the common mistakes (CLAUDE.md, paragraph 13). */
export type EqMistakeCode =
  /** Arrow chain: the order was not reversed, e.g. (20 ÷ 3) − 5 for 3x + 5 = 20. */
  | 'EQ_ORDER'
  /** Arrow chain: an operation was not reversed (+ 5 back instead of − 5, × instead of :). */
  | 'EQ_NOT_INVERTED'
  /** Arrow chain: brackets ignored, 3(x + 5) = 24 solved as 3x + 5 = 24. */
  | 'EQ_BRACKETS'
  /** Arrow chain: stopped after the first step (20 − 5 = 15). */
  | 'EQ_FIRST_STEP'
  /** Balance: sign error when moving the number (3x = 18 + 3). */
  | 'EQ_SIGN'
  /** Balance: letters added instead of removed (7x + 3 = 18). */
  | 'EQ_ADDED_X'
  /** Balance: not divided (x = 15) or divided the wrong way round (x = 3 ÷ 15). */
  | 'EQ_DIVIDE'
  /** Break-even point: the second coordinate given instead of the first. */
  | 'EQ_SECOND_COORD'
  /** Break-even point, both coordinates: given the wrong way round, (29, 5) for (5, 29). */
  | 'EQ_SWAPPED'
  /** Break-even point, both coordinates: the first is right, the second is not. */
  | 'EQ_SECOND_WRONG'
  /** Quadratic: only one of the two solutions (+ and −) given. */
  /** Right numbers, but a comma between coordinates with a decimal comma. */
  | 'EQ_POINT_NOTATION'
  | 'EQ_ONE_SOLUTION'
  /** Quadratic: halved instead of taking the root (x² = 36, x = 18). */
  | 'EQ_HALVED'
  /** Quadratic: root not taken (x² = 25, x = 25). */
  | 'EQ_NO_ROOT'
  /** Quadratic: right, but not (correctly) rounded to one decimal. */
  | 'EQ_ROUNDING'
  /** Inklemmen: one tenth too low or too high. */
  | 'EQ_TENTH'
  /** Inklemmen: only a whole number given. */
  | 'EQ_WHOLE'
  /** Inklemmen with a graph: the solution at the other point of intersection. */
  | 'EQ_OTHER_SIDE'
  /** Root equation: a root again instead of the square (√(x + 5) = 4, x = √4 − 5). */
  | 'EQ_ROOT_AGAIN'
  /** Inequality: the number is right, but the wrong side of the point (x > 8 for x < 8). */
  | 'EQ_WRONG_SIDE'
  /** Inequality: < and ≤ (or > and ≥) mixed up. */
  | 'EQ_STRICT'
  /** Rewriting: the minus of −y forgotten (5x − y = 10 as y = −5x + 10). */
  | 'EQ_MINUS_Y'
  /** Rewriting: only the letters divided (5y = 3x − 17 as y = 0,6x − 17). */
  | 'EQ_PARTLY_DIVIDED';

export type EqMistake = MistakeValue<EqMistakeCode>;

/** 1st year: x → [step 1] → [step 2] → result (arrow chain). */
export interface ChainProblem {
  topic: 'equations';
  kind: 'chain';
  level: LevelId;
  letter: string;
  /** The operations on x, in the order they happen. */
  steps: [ChainStep, ChainStep];
  /** Brackets give the + or − priority, e.g. 3(x + 5) = 24. */
  brackets: boolean;
  result: number;
  answer: number;
  mistakes: EqMistake[];
}

/** Contexts for the break-even point (texts in nl.equations.contexts). */
export type ContextId = 'bike' | 'gym' | 'taxi' | 'party';

/**
 * 2nd year: a·x + b = c·x + d (balance method), either bare or as the first
 * coordinate of a break-even point of two formulas (left = A, right = B).
 */
export interface BalanceProblem {
  topic: 'equations';
  kind: 'balance' | 'breakEven';
  level: LevelId;
  letter: string;
  a: number;
  b: number;
  c: number;
  d: number;
  answer: number;
  /** Break-even point only: the story and the second coordinate. */
  context: ContextId | null;
  output: string;
  secondCoordinate: number;
  /** 3rd year: the first and the second coordinate are both asked. */
  bothCoordinates: boolean;
  mistakes: EqMistake[];
}

/**
 * 3rd year: a·x² + b = c, always with a + and a − solution. 3 Kader: a = 1;
 * 3 Mavo: a ≥ 2. The answer is whole or rounded to one decimal.
 */
export interface QuadraticProblem {
  topic: 'equations';
  kind: 'quadratic';
  level: LevelId;
  letter: string;
  a: number;
  b: number;
  c: number;
  /** x² = square. */
  square: number;
  /** The positive solution, rounded to one decimal; −answer is the other one. */
  answer: number;
  mistakes: EqMistake[];
}

/**
 * 3rd year: a·x² + b·x = c, solved by "inklemmen" to one decimal. With a graph
 * the solution at the left or right point of intersection is asked; without
 * one either solution is right.
 */
export interface ClampProblem {
  topic: 'equations';
  kind: 'clamp';
  level: LevelId;
  letter: string;
  a: number;
  b: number;
  c: number;
  /** The asked point of intersection; null: no graph, either solution. */
  side: 'left' | 'right' | null;
  /** The exact solution at that side (without a graph the right one). */
  root: number;
  /** Its value to one decimal. */
  answer: number;
  mistakes: EqMistake[];
}

/** 3rd year, part of "inklemmen": √(x + a) = b, always with a whole solution. */
export interface RootProblem {
  topic: 'equations';
  kind: 'root';
  level: LevelId;
  letter: string;
  a: number;
  b: number;
  answer: number;
  mistakes: EqMistake[];
}

/** Stories with a revenue and a costs formula (texts in nl.equations.stories). */
export type StoryId = 'candles' | 'bracelets' | 'shirts';

/**
 * 4th year: the first coordinate of the point of intersection of two formulas,
 * by "inklemmen" with a double table (photos of the teacher). The exercise
 * always shows both graphs. The second
 * formula is always the line y = m·x + n. The first one, by shape:
 * - cubic:     y = a·x³
 * - root:      y = √(x + a)
 * - quadratic: y = a·x² + b·x (two points of intersection)
 * - story:     b = p × (a·p + b), revenue, and the line is the costs
 */
export interface DoubleProblem {
  topic: 'equations';
  kind: 'double';
  level: LevelId;
  shape: 'cubic' | 'root' | 'quadratic' | 'story';
  /** Input and output of the formulas: x and y, or p and b in a story. */
  letter: string;
  output: string;
  a: number;
  b: number;
  m: number;
  n: number;
  /** Quadratic: which point of intersection is asked. */
  side: 'left' | 'right' | null;
  story: StoryId | null;
  /** The exact first coordinates of all points of intersection, the left one first. */
  roots: number[];
  root: number;
  answer: number;
  mistakes: EqMistake[];
}

/** The signs of an inequality. */
export type Relation = '<' | '>' | '≤' | '≥';

/** A formula that has to be rewritten: p·x + q·y = r. */
export interface LineSource {
  p: number;
  q: number;
  r: number;
}

/**
 * Havo: two lines y = a·x + b and y = c·x + d. Asked is the point of
 * intersection (also after rewriting the formulas), or the solution of the
 * inequality a·x + b < c·x + d.
 */
export interface LinearProblem {
  topic: 'equations';
  kind: 'intersection' | 'rewrite' | 'inequality';
  level: LevelId;
  letter: string;
  output: string;
  a: number;
  b: number;
  c: number;
  d: number;
  /** The point of intersection. */
  answer: number;
  secondCoordinate: number;
  /** Inequality only. */
  relation: Relation | null;
  /** Rewriting only: the formulas as given; null: already "y = ...". */
  sources: [LineSource | null, LineSource | null] | null;
  /** Numbers are written as ½ and 1¾ instead of 0,5 and 1,75. */
  fractions: boolean;
  mistakes: EqMistake[];
}

/** The parts of the 3rd and 4th year (Kader, Mavo) and of Havo a student can choose (or everything mixed). */
export type EqPart = 'balance' | 'breakEven' | 'chain' | 'quadratic' | 'clamp' | 'double' | 'intersection' | 'rewrite' | 'inequality';

export type EqProblem = ChainProblem | BalanceProblem | QuadraticProblem | ClampProblem | RootProblem | DoubleProblem | LinearProblem;
