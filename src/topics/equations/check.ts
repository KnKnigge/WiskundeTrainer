import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual, roundTo } from '../../core/rounding';
import type { TopicCheckResult } from '../../core/topic';
import { diagnose, diagnoseClamp, diagnosePoint, diagnoseQuadratic } from './diagnose';
import { clampSolutions } from './math';
import type { EqMistakeCode, EqProblem } from './types';

/** Allowed deviation from the correct answer; the teacher chose 0 (CLAUDE.md, paragraph 6). */
export const DEFAULT_MARGIN = 0;

/** Accept "x = 5", "5 = x", "5", "−4" and "4 uur". */
export function readAnswer(input: string): number | null {
  const swapped = input.trim().replace(/^([−–-]?\s*[\d.,]+)\s*=\s*[a-z]$/i, '$1');
  return parseNumber(swapped);
}

/**
 * All solutions a student gave. The practice screen joins its answer fields
 * with a new line; "5 en −5", "5 of −5", "5; −5" and "±5" in one field are
 * fine too. Null when a part cannot be read.
 */
export function readAnswers(input: string): { value: number; decimals: number }[] | null {
  const result: { value: number; decimals: number }[] = [];
  for (const part of input.split(/[\n;]|\s(?:en|of)\s/i)) {
    if (!part.trim()) continue;
    const both = part.includes('±');
    const value = readAnswer(part.replace('±', ''));
    if (value === null) return null;
    const decimals = countDecimals(part);
    result.push({ value, decimals });
    if (both) result.push({ value: -value, decimals });
  }
  return result.length > 0 ? result : null;
}

/** Check a typed answer. Only the final answer is checked. */
export function checkEquation(problem: EqProblem, input: string, margin = DEFAULT_MARGIN): TopicCheckResult<EqMistakeCode> {
  if (problem.kind === 'breakEven' && problem.bothCoordinates) {
    const fields = input.split('\n').map(readAnswer);
    const [x, y] = fields;
    if (fields.length !== 2 || x === null || y === null) return { status: 'unreadable' };
    if (nearlyEqual(x, problem.answer, margin) && nearlyEqual(y, problem.secondCoordinate, margin)) return { status: 'correct' };
    return { status: 'incorrect', mistake: diagnosePoint(problem, x, y, countDecimals(input.split('\n')[0])) };
  }

  const values = readAnswers(input);
  if (values === null) return { status: 'unreadable' };
  if (problem.kind === 'quadratic') {
    const solutions = [problem.answer, -problem.answer];
    const isSolution = (v: number) => solutions.some((s) => nearlyEqual(v, s, margin));
    const complete = solutions.every((s) => values.some((v) => nearlyEqual(v.value, s, margin)));
    if (complete && values.every((v) => isSolution(v.value))) return { status: 'correct' };
    return { status: 'incorrect', mistake: diagnoseQuadratic(problem, values) };
  }

  if (problem.kind === 'clamp' || problem.kind === 'double') {
    // With a graph one point of intersection is asked, without one either solution is right.
    const all = problem.kind === 'double' ? problem.roots.map((r) => roundTo(r, 1)) : clampSolutions(problem);
    const solutions = problem.side ? [problem.answer] : all;
    const wrong = values.find((v) => !solutions.some((s) => nearlyEqual(v.value, s, margin)));
    if (!wrong) return { status: 'correct' };
    return { status: 'incorrect', mistake: diagnoseClamp(problem, wrong.value, wrong.decimals) };
  }

  // One solution: every value the student gave has to be right.
  const wrong = values.find((v) => !nearlyEqual(v.value, problem.answer, margin));
  if (!wrong) return { status: 'correct' };
  return { status: 'incorrect', mistake: diagnose(problem, wrong.value, wrong.decimals) };
}
