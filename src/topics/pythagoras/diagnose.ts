import { nearlyEqual, roundTo } from '../../core/rounding';
import type { MistakeAnswer, MistakeCode, PythagorasProblem } from './types';

const DECIMALS = 1;

/**
 * Compute the answers that belong to the common mistakes.
 *
 * - Looking for the hypotenuse, with legs a and b given.
 * - Looking for a leg, with hypotenuse c and leg a given.
 *
 * A mistake can lead to more than one answer (e.g. doubling instead of
 * squaring, with or without taking the root); all are returned.
 */
export function computeMistakes(
  askedIsHypotenuse: boolean,
  given: { hypotenuse?: number; legs: number[] },
): MistakeAnswer[] {
  const raw: [MistakeCode, number][] = [];

  if (askedIsHypotenuse) {
    const [a, b] = given.legs;
    raw.push(['PYT_FORGOT_ROOT', a * a + b * b]);
    raw.push(['PYT_NOT_SQUARED', a + b]);
    raw.push(['PYT_SQUARE_AS_DOUBLE', Math.sqrt(2 * a + 2 * b)]);
    raw.push(['PYT_SQUARE_AS_DOUBLE', 2 * a + 2 * b]);
  } else {
    const c = given.hypotenuse!;
    const [a] = given.legs;
    raw.push(['PYT_ADDED_INSTEAD_OF_SUBTRACTED', Math.sqrt(c * c + a * a)]);
    raw.push(['PYT_ADDED_INSTEAD_OF_SUBTRACTED', c * c + a * a]);
    raw.push(['PYT_FORGOT_ROOT', c * c - a * a]);
    raw.push(['PYT_NOT_SQUARED', c - a]);
    raw.push(['PYT_SQUARE_AS_DOUBLE', Math.sqrt(2 * c - 2 * a)]);
    raw.push(['PYT_SQUARE_AS_DOUBLE', 2 * c - 2 * a]);
  }

  // Round like a student would and drop duplicates of the same mistake.
  const result: MistakeAnswer[] = [];
  for (const [code, value] of raw) {
    const rounded = roundTo(value, DECIMALS);
    if (!result.some((m) => m.code === code && nearlyEqual(m.value, rounded))) {
      result.push({ code, value: rounded });
    }
  }
  return result;
}

/**
 * Which common mistake (if any) explains the student's answer?
 * The student's value is rounded to 1 decimal first, so an unrounded
 * mistake answer (e.g. 5,29 instead of 5,3) is still recognised.
 */
export function diagnose(problem: PythagorasProblem, studentValue: number): MistakeCode | null {
  const rounded = roundTo(studentValue, DECIMALS);
  const match = problem.mistakes.find((m) => nearlyEqual(m.value, rounded));
  return match ? match.code : null;
}
