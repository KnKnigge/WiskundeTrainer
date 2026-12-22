import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { TopicCheckResult } from '../../core/topic';
import { withoutFractions } from './fractions';
import { isLess, readInequality, solutionRelation } from './linear';
import { diagnose, diagnoseClamp, diagnosePoint, diagnoseQuadratic } from './diagnose';
import { clampSolutions } from './math';
import type { EqMistakeCode, EqProblem } from './types';

/** Allowed deviation from the correct answer; the teacher chose 0 (CLAUDE.md, paragraph 6). */
export const DEFAULT_MARGIN = 0;

/** Accept "x = 5", "5 = x", "5", "−4" and "4 uur". */
export function readAnswer(input: string): number | null {
  const swapped = input.trim().replace(/^([−–-]?\s*[\d.,]+)\s*[=≈]\s*[a-z]$/i, '$1');
  return parseNumber(swapped);
}

/**
 * Between two solutions: a new line, ";", "&", "en" or "of"; a comma or "/" only
 * before a sign or a letter ("8,4, −8,4", not "8,4"); a space only before a
 * sign with its number attached ("5 −5", but not the sum "5 − 3").
 */
const SEPARATOR = /[\n;&]|\s(?:en|of)\s|[,/]\s*(?=[-−–+±]|[a-z]\s*=)|(?<=\d)\s+(?=[-−–+]\d)/i;

/**
 * All solutions a student gave. The practice screen joins its answer fields
 * with a new line; "5 en −5", "5 of −5", "5; −5", "5, −5", "5 −5" and "±5" in
 * one field are fine too. Null when a part cannot be read.
 */
export function readAnswers(input: string): { value: number; decimals: number }[] | null {
  const result: { value: number; decimals: number }[] = [];
  for (const part of input.split(SEPARATOR)) {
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

/**
 * The two coordinates of a point in one field: "(2,32)", "(2 , 32)", "2, 32",
 * "(2; 32)", "2 en 32". With one comma it separates the coordinates; a decimal
 * comma works too when the separator is clear: "(2,5 ; 32)", "(2,5, 32)".
 * Null when there are not exactly two numbers.
 */
export function readPoint(input: string): [string, string] | null {
  const text = input.trim().replace(/^[([]\s*|\s*[)\]]$/g, '');
  let parts: string[];
  if (/[\n;|]|\sen\s/i.test(text)) parts = text.split(/[\n;|]|\sen\s/i);
  else if (/\d\s+[-−–]?\d/.test(text)) parts = text.split(/\s+/);
  else if (text.split(',').length === 2) parts = text.split(',');
  // "(1,5,−2)": the comma before a sign separates; "(1,5,2,5)" can only be two decimals.
  else if (text.split(/,(?=\s*[-−–])/).length === 2) parts = text.split(/,(?=\s*[-−–])/);
  else if (/^[-−–]?\d+,\d+,\d+,\d+$/.test(text)) parts = text.match(/[-−–]?\d+,\d+/g)!;
  else parts = text.split(/,\s+|\s+,/);
  parts = parts.map((part) => part.trim());
  return parts.length === 2 && parts.every((part) => readAnswer(part) !== null) ? [parts[0], parts[1]] : null;
}

/** Check a typed answer. Only the final answer is checked. */
export function checkEquation(problem: EqProblem, input: string, margin = DEFAULT_MARGIN): TopicCheckResult<EqMistakeCode> {
  if (problem.kind === 'inequality') {
    const read = readInequality(input);
    const text = read ? withoutFractions(read.value) : '';
    const value = readAnswer(text);
    if (!read || value === null) return { status: 'unreadable' };
    if (!nearlyEqual(value, problem.answer, margin)) return { status: 'incorrect', mistake: diagnose(problem, value, countDecimals(text)) };
    const right = solutionRelation(problem);
    if (read.relation === right) return { status: 'correct' };
    return { status: 'incorrect', mistake: isLess(read.relation) === isLess(right) ? 'EQ_STRICT' : 'EQ_WRONG_SIDE' };
  }

  if (problem.kind === 'intersection' || problem.kind === 'rewrite' || (problem.kind === 'breakEven' && problem.bothCoordinates)) {
    const point = readPoint(problem.kind === 'breakEven' ? input : withoutFractions(input));
    if (!point) return { status: 'unreadable' };
    const [x, y] = point.map((part) => readAnswer(part)!);
    if (nearlyEqual(x, problem.answer, margin) && nearlyEqual(y, problem.secondCoordinate, margin)) return { status: 'correct' };
    return { status: 'incorrect', mistake: diagnosePoint(problem, x, y, countDecimals(point[0])) };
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
    const solutions = problem.kind === 'double' || problem.side ? [problem.answer] : clampSolutions(problem);
    const wrong = values.find((v) => !solutions.some((s) => nearlyEqual(v.value, s, margin)));
    if (!wrong) return { status: 'correct' };
    return { status: 'incorrect', mistake: diagnoseClamp(problem, wrong.value, wrong.decimals) };
  }

  // One solution: every value the student gave has to be right.
  const wrong = values.find((v) => !nearlyEqual(v.value, problem.answer, margin));
  if (!wrong) return { status: 'correct' };
  return { status: 'incorrect', mistake: diagnose(problem, wrong.value, wrong.decimals) };
}
