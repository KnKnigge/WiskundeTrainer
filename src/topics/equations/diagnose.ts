/**
 * Common mistakes (CLAUDE.md, paragraph 13): for every exercise the answers
 * that belong to the mistakes are calculated beforehand, in order of priority.
 */
import { matchMistake } from '../../core/mistake-match';
import { INVERSE, apply, solveChain } from './math';
import type { BalanceProblem, ChainStep, EqMistake, EqMistakeCode, EqProblem } from './types';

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

export { solveChain };

/** Which common mistake (if any) explains the student's answer? */
export function diagnose(problem: EqProblem, value: number, typedDecimals: number): EqMistakeCode | null {
  return matchMistake(problem.mistakes, value, typedDecimals);
}
