import { parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import { diagnose } from './diagnose';
import type { MistakeCode, PythagorasProblem } from './types';

/**
 * Allowed deviation from the correct (rounded) answer. The teacher chose 0:
 * the answer must be rounded exactly right, otherwise rounding is not
 * practised. Kept as a setting so it can be changed later.
 */
export const DEFAULT_MARGIN = 0;

export type CheckResult =
  | { status: 'correct'; value: number }
  | { status: 'incorrect'; value: number; mistake: MistakeCode | null }
  | { status: 'unreadable' };

/** Check a typed answer against the problem. Only the final answer is checked. */
export function checkPythagoras(
  problem: PythagorasProblem,
  input: string,
  margin: number = DEFAULT_MARGIN,
): CheckResult {
  const value = parseNumber(input);
  if (value === null) return { status: 'unreadable' };
  if (nearlyEqual(value, problem.answer, margin)) return { status: 'correct', value };
  return { status: 'incorrect', value, mistake: diagnose(problem, value) };
}
