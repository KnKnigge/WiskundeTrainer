/**
 * Recognising a common mistake from a typed answer, shared by the topics.
 * Each mistake has an exact value; a student may copy it rounded or cut off.
 */
import { nearlyEqual, roundTo } from './rounding';

export interface MistakeValue<Code extends string = string> {
  code: Code;
  /** The exact (unrounded) value a student gets with this mistake. */
  value: number;
}

/** Value cut off (not rounded) to d decimals, like reading a calculator. */
export function cutTo(value: number, d: number): number {
  return Math.trunc(value * 10 ** d + Math.sign(value) * 1e-9) / 10 ** d;
}

/**
 * True when the mistakes can be told apart: none gives the correct answer,
 * and different mistakes give different answers (to 2 decimals, rounded or
 * cut off, the way a student may copy them).
 */
export function mistakesDistinct(mistakes: MistakeValue[], answer: number, decimals: number): boolean {
  const forms = (v: number) => [roundTo(v, 2), cutTo(v, 2)];
  for (let i = 0; i < mistakes.length; i++) {
    const own = [mistakes[i].value, ...forms(mistakes[i].value)];
    if (own.some((v) => nearlyEqual(roundTo(v, decimals), answer))) return false;
    for (let j = i + 1; j < mistakes.length; j++) {
      if (mistakes[i].code === mistakes[j].code) continue;
      const a = forms(mistakes[i].value);
      const b = forms(mistakes[j].value);
      if (a.some((x) => b.some((y) => nearlyEqual(x, y)))) return false;
    }
  }
  return true;
}

/**
 * The mistake that explains the student's answer. An exact match wins (e.g.
 * 15 for "not divided"); otherwise the first mistake (in order of priority)
 * whose value equals the answer after rounding or cutting off to as many
 * decimals as the student typed.
 */
export function matchMistake<Code extends string>(
  mistakes: MistakeValue<Code>[],
  value: number,
  typedDecimals: number,
): Code | null {
  const exact = mistakes.find((m) => nearlyEqual(m.value, value, 1e-9));
  if (exact) return exact.code;
  const d = Math.min(typedDecimals, 6);
  const match = mistakes.find((m) => nearlyEqual(roundTo(m.value, d), value) || nearlyEqual(cutTo(m.value, d), value));
  return match ? match.code : null;
}
