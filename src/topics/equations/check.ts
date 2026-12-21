import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { TopicCheckResult } from '../../core/topic';
import { diagnose } from './diagnose';
import type { EqMistakeCode, EqProblem } from './types';

/** Allowed deviation from the correct answer; the teacher chose 0 (CLAUDE.md, paragraph 6). */
export const DEFAULT_MARGIN = 0;

/** Accept "x = 5", "5 = x", "5", "−4" and "4 uur". */
export function readAnswer(input: string): number | null {
  const swapped = input.trim().replace(/^([−–-]?\s*[\d.,]+)\s*=\s*[a-z]$/i, '$1');
  return parseNumber(swapped);
}

/** Check a typed answer. Only the final answer is checked. */
export function checkEquation(problem: EqProblem, input: string, margin = DEFAULT_MARGIN): TopicCheckResult<EqMistakeCode> {
  const value = readAnswer(input);
  if (value === null) return { status: 'unreadable' };
  if (nearlyEqual(value, problem.answer, margin)) return { status: 'correct' };
  return { status: 'incorrect', mistake: diagnose(problem, value, countDecimals(input)) };
}
