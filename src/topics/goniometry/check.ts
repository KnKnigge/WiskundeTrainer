import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { TopicCheckResult } from '../../core/topic';
import { diagnose } from './diagnose';
import type { GonioMistakeCode, GonioProblem } from './types';

/** Allowed deviation from the correct answer; the teacher chose 0 (CLAUDE.md, paragraph 6). */
export const DEFAULT_MARGIN = 0;

/** Check a typed answer. Only the final answer is checked. */
export function checkGoniometry(
  problem: GonioProblem,
  input: string,
  margin: number = DEFAULT_MARGIN,
): TopicCheckResult<GonioMistakeCode> {
  const value = parseNumber(input);
  if (value === null) return { status: 'unreadable' };
  if (nearlyEqual(value, problem.answer, margin)) return { status: 'correct' };
  return { status: 'incorrect', mistake: diagnose(problem, value, countDecimals(input)) };
}
