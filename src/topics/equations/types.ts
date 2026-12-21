import type { LevelId } from '../../core/levels';
import type { MistakeValue } from '../../core/mistake-match';

/** The four operations of an arrow chain (pijlenketting). */
export type Op = '+' | '−' | '×' | ':';

/** One arrow of the chain, e.g. "× 3" or "+ 5". */
export interface ChainStep {
  op: Op;
  n: number;
}

/** Fixed codes for the common mistakes (CLAUDE.md, paragraph 13). */
export type EqMistakeCode =
  /** Arrow chain: the order was not reversed, e.g. (20 : 3) − 5 for 3x + 5 = 20. */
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
  /** Balance: not divided (x = 15) or divided the wrong way round (x = 3 : 15). */
  | 'EQ_DIVIDE'
  /** Break-even point: the second coordinate given instead of the first. */
  | 'EQ_SECOND_COORD';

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
  mistakes: EqMistake[];
}

export type EqProblem = ChainProblem | BalanceProblem;
