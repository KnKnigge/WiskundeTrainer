import type { LevelId } from '../../core/levels';
import type { MistakeValue } from '../../core/mistake-match';
import type { Expr } from './expression';
import type { Rational } from './rational';

/** Fixed codes of the common mistakes (CLAUDE.md, paragraph 7); the names are in the language file. */
export type NumMistakeCode =
  /** 16 + 24 ÷ 3 × 5 in a wrong order, or brackets ignored. */
  | 'NUM_ORDER'
  /** 5³ as 5 × 3. */
  | 'NUM_POWER'
  /** Cut off, or up instead of down. */
  | 'NUM_ROUNDING'
  /** Rounded to another number of decimals (also 2,4 for 2,40). */
  | 'NUM_DECIMALS'
  /** 5/7 of 42: only 42 ÷ 7. */
  | 'NUM_PART_HALF'
  /** 5/7 of 42 as 42 ÷ 5 × 7. */
  | 'NUM_PART_SWAPPED'
  /** Right value, but not simplified or the wholes not taken out. */
  | 'NUM_NOT_SIMPLE'
  /** 2/7 + 3/5 as 5/12. */
  | 'NUM_TOPS_BOTTOMS'
  /** Wholes and fractions multiplied separately. */
  | 'NUM_WHOLES'
  /** 9/100 as 0,9. */
  | 'NUM_PLACE';

export type NumMistake = MistakeValue<NumMistakeCode>;

interface Base {
  topic: 'numbers';
  level: LevelId;
  answer: Rational;
  mistakes: NumMistake[];
}
/** Rekenen met tussenstapjes. */
export interface StepsProblem extends Base {
  kind: 'steps';
  expression: Expr;
}
/** +, − and × with fractions. */
export interface FractionProblem extends Base {
  kind: 'fractions';
  expression: Expr;
}
/** 46/100 as a decimal number. */
export interface ToDecimalProblem extends Base {
  kind: 'toDecimal';
  n: number;
  zeros: number;
}
/** 3/40 = …/1000; the answer is the new numerator. */
export interface CompleteProblem extends Base {
  kind: 'complete';
  n: number;
  d: number;
  target: number;
}
/** 5,04 as a fraction. */
export interface ToFractionProblem extends Base {
  kind: 'toFraction';
  decimals: number;
}
/** 0,2627 to two decimals. */
export interface RoundProblem extends Base {
  kind: 'round';
  /** Digits before and after the comma. */
  whole: string;
  digits: string;
  decimals: number;
}
/** 5/7 of 42. */
export interface PartProblem extends Base {
  kind: 'part';
  n: number;
  d: number;
  amount: number;
}
/** 26% as a decimal number or as a fraction. */
export interface PercentProblem extends Base {
  kind: 'percent';
  percent: number;
  as: 'decimal' | 'fraction';
}
export type NumProblem =
  | StepsProblem | FractionProblem | ToDecimalProblem | CompleteProblem | ToFractionProblem | RoundProblem | PartProblem | PercentProblem;

/** The parts of the choice screen. */
export type NumPart = 'steps' | 'decimals' | 'rounding' | 'part' | 'addFractions' | 'multiplyFractions' | 'percent';
