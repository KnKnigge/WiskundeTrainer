/**
 * Common mistakes (CLAUDE.md, paragraph 13): for every exercise the answers
 * that belong to the mistakes are calculated beforehand, in order of priority.
 */
import { matchMistake } from '../../core/mistake-match';
import { nearlyEqual, roundTo } from '../../core/rounding';
import { INVERSE, apply, clampRoots, solveChain } from './math';
import type { BalanceProblem, ChainStep, ClampProblem, DoubleProblem, EqMistake, EqMistakeCode, EqProblem, QuadraticProblem } from './types';

export function chainMistakes(steps: [ChainStep, ChainStep], brackets: boolean, result: number): EqMistake[] {
  const [first, second] = steps;
  const undo = (s: ChainStep, v: number, inverted = true) => apply(inverted ? INVERSE[s.op] : s.op, s.n, v);
  const mistakes: EqMistake[] = [];
  // Undone in the order of the chain instead of the reverse order. With
  // brackets this is the same as ignoring them: 3(x + 5) = 24 as 3x + 5 = 24.
  mistakes.push({ code: brackets ? 'EQ_BRACKETS' : 'EQ_ORDER', value: undo(second, undo(first, result)) });
  // An operation not reversed (the last one, the first one, or both).
  mistakes.push({ code: 'EQ_NOT_INVERTED', value: undo(first, undo(second, result, false)) });
  mistakes.push({ code: 'EQ_NOT_INVERTED', value: undo(first, undo(second, result), false) });
  mistakes.push({ code: 'EQ_NOT_INVERTED', value: undo(first, undo(second, result, false), false) });
  // Stopped after the first step back.
  mistakes.push({ code: 'EQ_FIRST_STEP', value: undo(second, result) });
  return mistakes;
}

/** a·x + b = c·x + d; the right letter goes to 0, then the number on the left. */
export function balanceMistakes(p: Pick<BalanceProblem, 'a' | 'b' | 'c' | 'd' | 'kind'> & { secondCoordinate?: number }): EqMistake[] {
  const { a, b, c, d } = p;
  const k = a - c;
  const r = d - b;
  const mistakes: EqMistake[] = [];
  // Sign error when moving the number: kx = d + b.
  mistakes.push({ code: 'EQ_SIGN', value: (d + b) / k });
  // Letters added: (a + c)x + b = d.
  if (a + c !== 0) mistakes.push({ code: 'EQ_ADDED_X', value: r / (a + c) });
  // Not divided, or divided the wrong way round.
  mistakes.push({ code: 'EQ_DIVIDE', value: r });
  if (r !== 0) mistakes.push({ code: 'EQ_DIVIDE', value: k / r });
  if (p.kind === 'breakEven' && p.secondCoordinate !== undefined) {
    mistakes.push({ code: 'EQ_SECOND_COORD', value: p.secondCoordinate });
  }
  return mistakes;
}

/** a·x² + b = c, so x² = square: halved instead of the root, or no root at all. */
export function quadraticMistakes(square: number): EqMistake[] {
  return [
    { code: 'EQ_HALVED', value: square / 2 },
    { code: 'EQ_NO_ROOT', value: square },
  ];
}

/** Quadratic: `values` are all solutions the student gave (at least one is wrong or missing). */
export function diagnoseQuadratic(p: QuadraticProblem, values: { value: number; decimals: number }[]): EqMistakeCode | null {
  const wrong = values.filter((v) => !nearlyEqual(Math.abs(v.value), p.answer));
  if (wrong.length === 0) return 'EQ_ONE_SOLUTION';
  // The sign does not matter here: 18 and −18 are the same mistake.
  const first = wrong[0];
  const known = matchMistake(p.mistakes, Math.abs(first.value), first.decimals);
  if (known) return known;
  return matchMistake([{ code: 'EQ_ROUNDING', value: Math.sqrt(p.square) }], Math.abs(first.value), first.decimals);
}

/** √(x + a) = b: a root again instead of the square, with or without the number undone. */
export function rootMistakes(a: number, b: number): EqMistake[] {
  return [
    { code: 'EQ_ROOT_AGAIN', value: Math.sqrt(b) - a },
    { code: 'EQ_ROOT_AGAIN', value: Math.sqrt(b) },
  ];
}

/** Inklemmen: the student's value compared with the asked solution (or both, without a graph). */
export function diagnoseClamp(p: ClampProblem | DoubleProblem, value: number, typedDecimals: number): EqMistakeCode | null {
  const roots = p.kind === 'double' ? p.roots : clampRoots(p);
  for (const root of p.side ? [p.root] : roots) {
    if (typedDecimals === 0 && Math.abs(value - root) < 1) return 'EQ_WHOLE';
    if (typedDecimals > 1 && matchMistake([{ code: 'EQ_ROUNDING', value: root }], value, typedDecimals)) return 'EQ_ROUNDING';
    if (nearlyEqual(Math.abs(value - roundTo(root, 1)), 0.1)) return 'EQ_TENTH';
  }
  if (p.side) {
    const other = roots[p.side === 'left' ? 1 : 0];
    if (Math.abs(value - other) < 0.11) return 'EQ_OTHER_SIDE';
  }
  return null;
}

/** Break-even point with both coordinates. */
export function diagnosePoint(p: Pick<BalanceProblem, 'answer' | 'secondCoordinate' | 'mistakes'>, x: number, y: number, typedDecimals: number): EqMistakeCode | null {
  if (nearlyEqual(x, p.secondCoordinate) && nearlyEqual(y, p.answer)) return 'EQ_SWAPPED';
  if (nearlyEqual(x, p.answer)) return 'EQ_SECOND_WRONG';
  return matchMistake(p.mistakes, x, typedDecimals);
}

export { solveChain };

/** Which common mistake (if any) explains the student's answer? */
export function diagnose(problem: EqProblem, value: number, typedDecimals: number): EqMistakeCode | null {
  return matchMistake(problem.mistakes, value, typedDecimals);
}
