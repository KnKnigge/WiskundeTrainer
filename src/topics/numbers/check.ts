import { matchMistake } from '../../core/mistake-match';
import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual, roundTo } from '../../core/rounding';
import type { TopicCheckResult } from '../../core/topic';
import { gcd, toNumber } from './rational';
import type { NumMistakeCode, NumProblem, RoundProblem } from './types';

const GLYPHS: Record<string, string> = { '½': '1/2', '¼': '1/4', '¾': '3/4', '⅓': '1/3', '⅔': '2/3' };

export interface TypedFraction {
  whole: number;
  n: number;
  d: number;
}

/** "1 1/14", "15/14", "1½", "3" and "= 3/4". Null: not written as a fraction. */
export function readFraction(input: string): TypedFraction | null {
  const text = input.replace(/[½¼¾⅓⅔]/g, (g) => ` ${GLYPHS[g]}`).replace(/⁄/g, '/').replace(/^\s*=/, '').trim();
  const match = text.match(/^(?:(\d+)(?:\s+|\s*(?:\+|en)\s*))?(\d+)\s*\/\s*(\d+)$/i);
  if (match) return Number(match[3]) === 0 ? null : { whole: Number(match[1] ?? 0), n: Number(match[2]), d: Number(match[3]) };
  return /^\d+$/.test(text) ? { whole: Number(text), n: 0, d: 1 } : null;
}

/** As simple as possible and the wholes taken out. */
export const isSimplest = (f: TypedFraction) => f.n < f.d && gcd(f.n, f.d) === 1;

/** True when the answer has to be a fraction. */
export function asksFraction(p: NumProblem): boolean {
  return p.kind === 'fractions' || p.kind === 'toFraction' || (p.kind === 'percent' && p.as === 'fraction');
}

export function checkNumbers(p: NumProblem, input: string): TopicCheckResult<NumMistakeCode> {
  if (asksFraction(p)) {
    const typed = readFraction(input);
    if (!typed) return { status: 'unreadable' };
    const value = typed.whole + typed.n / typed.d;
    if (nearlyEqual(value, toNumber(p.answer))) return isSimplest(typed) ? { status: 'correct' } : { status: 'incorrect', mistake: 'NUM_NOT_SIMPLE' };
    return { status: 'incorrect', mistake: p.mistakes.find((m) => nearlyEqual(m.value, value))?.code ?? null };
  }
  const value = parseNumber(input);
  if (value === null) return { status: 'unreadable' };
  if (p.kind === 'round') return checkRound(p, value, countDecimals(input));
  if (nearlyEqual(value, toNumber(p.answer))) return { status: 'correct' };
  return { status: 'incorrect', mistake: matchMistake(p.mistakes, value, countDecimals(input)) };
}

function checkRound(p: RoundProblem, value: number, typedDecimals: number): TopicCheckResult<NumMistakeCode> {
  const answer = toNumber(p.answer);
  if (nearlyEqual(value, answer) && typedDecimals === p.decimals) return { status: 'correct' };
  const given = Number(`${p.whole}.${p.digits}`);
  // 2,4 for 2,40, or rounded to one decimal more or fewer.
  if (typedDecimals !== p.decimals && (nearlyEqual(value, answer) || nearlyEqual(value, roundTo(given, typedDecimals)))) {
    return { status: 'incorrect', mistake: 'NUM_DECIMALS' };
  }
  return { status: 'incorrect', mistake: p.mistakes.find((m) => nearlyEqual(m.value, value))?.code ?? null };
}
