/** Exercises of "Rekenen met getallen" (1 Mavo and 1 Havo). */
import { draw } from '../../core/bag';
import { trackOf, type LevelId } from '../../core/levels';
import { nearlyEqual } from '../../core/rounding';
import type { Rng } from '../../core/random';
import type { TopicChoices } from '../../core/topic';
import { bin, expressionText, inBrackets, num, operations, pow, valueOf, wrongValue, type Bin, type Expr } from './expression';
import { fromDecimal, gcd, lcm, mixed, ratio, toNumber, type Rational } from './rational';
import type {
  CompleteProblem, FractionProblem, NumMistake, NumPart, NumProblem, PartProblem, PercentProblem, RoundProblem,
  StepsProblem, ToDecimalProblem, ToFractionProblem,
} from './types';

const MAX_ATTEMPTS = 5000;
/** Exercises per round when one part is chosen (as with the equations). */
export const PART_ROUND = 5;

const MAVO: NumPart[] = ['steps', 'decimals', 'rounding', 'part'];
const PARTS: Partial<Record<LevelId, NumPart[]>> = {
  '1-kader': MAVO,
  '1-mavo': MAVO,
  '1-havo': [...MAVO, 'addFractions', 'multiplyFractions', 'percent'],
};
export const partsOf = (level: LevelId): NumPart[] => PARTS[level] ?? [];

export function generateNumbers(level: LevelId, rng: Rng, choices: TopicChoices = {}): NumProblem {
  const parts = partsOf(level);
  const chosen = parts.find((p) => p === choices.part);
  return GENERATE[chosen ?? draw(rng, 'part', parts)](level, rng);
}

const GENERATE: Record<NumPart, (level: LevelId, rng: Rng) => NumProblem> = {
  steps: (level, rng) =>
    generateSteps(level, rng, trackOf(level) === 'havo' ? draw(rng, 'steps', ['decimal', 'plain', 'powerBrackets', 'powerTimes', 'powerSum'] as const) : 'plain'),
  decimals: (level, rng) => {
    const kind = draw(rng, 'decimals', ['toDecimal', 'toDecimal', 'complete', 'toFraction', 'toFraction'] as const);
    return kind === 'toDecimal' ? generateToDecimal(level, rng) : kind === 'complete' ? generateComplete(level, rng) : generateToFraction(level, rng);
  },
  rounding: generateRound,
  part: generatePart,
  addFractions: (level, rng) =>
    generateFractions(level, rng, draw(rng, 'addFractions', ['add', 'subtract', 'addMixed', 'subtractMixed', 'three'] as const)),
  multiplyFractions: (level, rng) =>
    generateFractions(level, rng, draw(rng, 'multiplyFractions', ['times', 'timesMixed', 'timesWhole', 'timesBothMixed', 'timesOrder'] as const)),
  percent: (level, rng) =>
    generatePercent(level, rng, draw(rng, 'percent', ['decimal', 'decimal', 'fraction', 'fraction', 'fraction'] as const)),
};

/** Try until it is an exercise. */
function retry<T>(name: string, make: () => T | null): T {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const result = make();
    if (result) return result;
  }
  throw new Error(`Could not generate an exercise: ${name}`);
}

/** Without mistakes that give the right answer, and every value once. */
function distinct(mistakes: { code: NumMistake['code']; value: number | null }[], answer: Rational): NumMistake[] {
  const result: NumMistake[] = [];
  for (const { code, value } of mistakes) {
    if (value === null || nearlyEqual(value, toNumber(answer)) || result.some((m) => nearlyEqual(m.value, value))) continue;
    result.push({ code, value });
  }
  return result;
}

// --- Rekenen met tussenstapjes -------------------------------------------------

type StepsKind = 'plain' | 'decimal' | 'powerBrackets' | 'powerTimes' | 'powerSum';

export function generateSteps(level: LevelId, rng: Rng, kind: StepsKind): StepsProblem {
  const plain = [quotientBrackets, timesMinusQuotient, quotientTimes, timesBetween, bracketsTimes];
  const shape = kind === 'plain' || kind === 'decimal' ? draw(rng, `steps-${kind}`, plain) : { powerBrackets, powerTimes, powerSum }[kind];
  return retry(`steps ${kind}`, () => {
    /** A whole number, with one decimal in an exercise with decimals. */
    const free = (min: number, max: number) => rng.int(min, max) + (kind === 'decimal' && rng.chance(0.6) ? rng.int(1, 9) / 10 : 0);
    const expression = shape(rng, free);
    const all = operations(expression).map((o) => toNumber(valueOf(o)));
    // In between never negative, never long numbers, and nothing to round.
    if (all.some((v) => v < 0 || v > (kind === 'powerBrackets' ? 1000 : 500) || !nearlyEqual(v * 10, Math.round(v * 10)))) return null;
    const text = expressionText(expression);
    // Decimals in the exercise itself, and only then in between.
    if ((kind === 'decimal') !== text.includes(',') || (kind !== 'decimal' && !all.every(Number.isInteger))) return null;
    const answer = valueOf(expression);
    if (answer.n === 0) return null;
    const mistakes = distinct([
      { code: 'NUM_ORDER', value: wrongValue(expression, { leftToRight: true }) },
      { code: 'NUM_ORDER', value: wrongValue(expression, { ignoreBrackets: true }) },
      { code: 'NUM_ORDER', value: wrongValue(expression, { ignoreBrackets: true, leftToRight: true }) },
      { code: 'NUM_ORDER', value: wrongValue(expression, { timesFirst: true }) },
      { code: 'NUM_POWER', value: wrongValue(expression, { powerAsTimes: true }) },
    ], answer);
    // The order has to matter.
    if (!mistakes.some((m) => m.code === 'NUM_ORDER')) return null;
    return { topic: 'numbers', kind: 'steps', level, expression, answer, mistakes };
  });
}

type Free = (min: number, max: number) => number;
const n = (value: number): Expr => num(fromDecimal(value));
const group = (left: number, op: '+' | '−', right: number): Bin => inBrackets(bin(n(left), op, n(right)));

/** 12 − 18 ÷ (2 + 4) */
function quotientBrackets(rng: Rng, free: Free): Expr {
  const [c, d] = [rng.int(1, 9), rng.int(1, 9)];
  const plus = rng.chance(0.6) || c - d < 2;
  const divisor = plus ? c + d : c - d;
  return bin(n(free(5, 40)), rng.chance(0.7) ? '−' : '+', bin(n(divisor * free(2, 9)), '÷', group(c, plus ? '+' : '−', d)));
}
/** 3 × 4 − (5 + 30) ÷ 7 */
function timesMinusQuotient(rng: Rng, free: Free): Expr {
  const divisor = rng.int(2, 9);
  const sum = divisor * free(2, 9);
  const first = rng.int(2, Math.max(2, Math.floor(sum) - 2));
  return bin(bin(n(rng.int(2, 9)), '×', n(rng.int(3, 12))), '−', bin(group(first, '+', sum - first), '÷', n(divisor)));
}
/** 16 + 24 ÷ 3 × 5 */
function quotientTimes(rng: Rng, free: Free): Expr {
  const divisor = rng.int(2, 9);
  return bin(n(free(5, 60)), rng.chance(0.6) ? '+' : '−', bin(bin(n(divisor * free(2, 9)), '÷', n(divisor)), '×', n(rng.int(2, 9))));
}
/** 40 − 3 × 8 + 5 */
function timesBetween(rng: Rng, free: Free): Expr {
  const minusFirst = rng.chance(0.5);
  return bin(bin(n(free(5, 60)), minusFirst ? '−' : '+', bin(n(free(2, 9)), '×', n(rng.int(2, 9)))), minusFirst ? '+' : '−', n(rng.int(2, 25)));
}
/** (3 + 5) × 6 − 7 and 4 × (9 − 3) + 8 */
function bracketsTimes(rng: Rng, free: Free): Expr {
  const inside = group(free(2, 12), rng.chance(0.5) ? '+' : '−', rng.int(1, 9));
  const factor = n(rng.int(2, 9));
  return bin(rng.chance(0.5) ? bin(inside, '×', factor) : bin(factor, '×', inside), rng.chance(0.5) ? '+' : '−', n(rng.int(2, 30)));
}
/** 20² − 2 × (1 + 4)³ */
function powerBrackets(rng: Rng): Expr {
  return bin(pow(n(rng.int(5, 20)), 2), rng.chance(0.7) ? '−' : '+', bin(n(rng.int(2, 5)), '×', pow(group(rng.int(1, 5), '+', rng.int(1, 4)), rng.int(2, 3))));
}
/** 3 × 5² − 12 and 90 − 2 × 3³ */
function powerTimes(rng: Rng): Expr {
  const cube = rng.chance(0.4);
  const product = bin(n(rng.int(2, 6)), '×', pow(n(cube ? rng.int(2, 5) : rng.int(3, 9)), cube ? 3 : 2));
  return rng.chance(0.5) ? bin(product, rng.chance(0.5) ? '+' : '−', n(rng.int(3, 60))) : bin(n(rng.int(20, 200)), '−', product);
}
/** (3 + 4)² − 5 × 6 */
function powerSum(rng: Rng): Expr {
  const base = group(rng.int(4, 9), rng.chance(0.6) ? '+' : '−', rng.int(1, 5));
  return bin(pow(base, 2), rng.chance(0.6) ? '−' : '+', bin(n(rng.int(2, 9)), '×', n(rng.int(2, 9))));
}

// --- Breuken en decimale getallen ----------------------------------------------

function generateToDecimal(level: LevelId, rng: Rng): ToDecimalProblem {
  const zeros = draw(rng, 'zeros', [1, 2, 3]);
  return retry('fraction to decimal', () => {
    // Often with a 0 right after the comma: 4/1000, 16/1000, 9/100.
    const n = rng.int(1, zeros > 1 && rng.chance(0.55) ? 10 ** (zeros - 1) - 1 : 10 ** zeros - 1);
    if (n % 10 === 0) return null;
    const answer = ratio(n, 10 ** zeros);
    const v = toNumber(answer);
    return { topic: 'numbers', kind: 'toDecimal', level, n, zeros, answer, mistakes: distinct([v * 10, v / 10, v * 100].map((value) => ({ code: 'NUM_PLACE', value })), answer) };
  });
}

/** Denominators that fit in 10, 100 and 1000. */
const FITS: Record<number, number[]> = { 10: [2, 5], 100: [4, 20, 25, 50, 5], 1000: [8, 40, 125, 200, 250, 500, 50, 25] };

function generateComplete(level: LevelId, rng: Rng): CompleteProblem {
  const target = draw(rng, 'target', [10, 100, 1000]);
  return retry('fraction to complete', () => {
    const d = rng.pick(FITS[target]);
    const n = rng.int(1, Math.min(d - 1, 12));
    if (gcd(n, d) !== 1) return null;
    return { topic: 'numbers', kind: 'complete', level, n, d, target, answer: ratio((n * target) / d), mistakes: [] };
  });
}

function generateToFraction(level: LevelId, rng: Rng): ToFractionProblem {
  const decimals = draw(rng, 'fractionDecimals', [1, 2, 2, 3]);
  const simplify = rng.chance(0.75);
  return retry('decimal to fraction', () => {
    const scale = 10 ** decimals;
    const n = rng.int(1, decimals === 3 && rng.chance(0.5) ? 25 : scale - 1);
    if (n % 10 === 0 || gcd(n, scale) > 1 !== simplify) return null;
    const whole = rng.chance(0.4) ? 0 : rng.int(1, 20);
    const answer = ratio(whole * scale + n, scale);
    const places = [n / scale * 10, n / scale / 10].map((value) => ({ code: 'NUM_PLACE' as const, value: whole + value }));
    return { topic: 'numbers', kind: 'toFraction', level, decimals, answer, mistakes: distinct(places, answer) };
  });
}

// --- Afronden --------------------------------------------------------------------

function generateRound(level: LevelId, rng: Rng): RoundProblem {
  const decimals = draw(rng, 'decimalsAsked', [1, 2, 2, 3]);
  // Now and then a 9 becomes 10: 2,396 is 2,40 (1 in 10).
  const carry = draw(rng, 'carry', [true, false, false, false, false, false, false, false, false, false]);
  const up = carry || draw(rng, 'up', [true, false]);
  const digit = (min = 0, max = 9) => String(rng.int(min, max));
  return retry('rounding', () => {
    const before = Array.from({ length: decimals - 1 }, () => digit()).join('');
    const last = carry ? '9' : digit(0, up ? 8 : 9);
    const decider = up ? digit(5, 9) : digit(0, 4);
    const rest = Array.from({ length: rng.int(decimals === 1 ? 1 : 0, decimals === 3 ? 1 : 2) }, () => digit()).join('');
    const digits = before + last + decider + rest;
    if (digits.endsWith('0')) return null;
    const whole = String(rng.chance(0.4) ? 0 : rng.int(1, 40));
    const cut = Number(whole + before + last);
    const answer = ratio(cut + (up ? 1 : 0), 10 ** decimals);
    if (answer.n === 0) return null;
    // Cut off, or up instead of down.
    return { topic: 'numbers', kind: 'round', level, whole, digits, decimals, answer, mistakes: [{ code: 'NUM_ROUNDING', value: (cut + (up ? 0 : 1)) / 10 ** decimals }] };
  });
}

// --- Deel van een hoeveelheid ------------------------------------------------------

function generatePart(level: LevelId, rng: Rng): PartProblem {
  const unit = draw(rng, 'unitFraction', [true, false, false, false, false]);
  return retry('part of an amount', () => {
    const d = rng.int(unit ? 2 : 3, 12);
    const n = unit ? 1 : rng.int(2, d - 1);
    const share = rng.int(2, 12);
    const amount = d * share;
    if (gcd(n, d) !== 1 || share === n || amount > 120) return null;
    const answer = ratio(share * n);
    const mistakes = distinct([{ code: 'NUM_PART_HALF', value: unit ? null : share }, { code: 'NUM_PART_SWAPPED', value: (amount / n) * d }], answer);
    return { topic: 'numbers', kind: 'part', level, n, d, amount, answer, mistakes };
  });
}

// --- Rekenen met breuken --------------------------------------------------------------

type FractionKind = 'add' | 'subtract' | 'addMixed' | 'subtractMixed' | 'three' | 'times' | 'timesMixed' | 'timesWhole' | 'timesBothMixed' | 'timesOrder';
const DENOMINATORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15];

export function generateFractions(level: LevelId, rng: Rng, kind: FractionKind): FractionProblem {
  const largest = kind === 'three' || kind === 'timesOrder' ? 8 : 15;
  const denominators = DENOMINATORS.filter((d) => d <= largest);
  const shape = kind === 'three' || kind === 'timesOrder' ? rng.int(0, 2) : 0;
  return retry(`fractions ${kind}`, () => {
    const proper = (): Rational => {
      const d = rng.pick(denominators);
      return ratio(rng.int(1, d - 1), d);
    };
    const f = (whole = 0) => {
      const p = proper();
      return num(ratio(whole * p.d + p.n, p.d));
    };
    const w = () => rng.int(1, 5);
    const expression = ((): Expr => {
      switch (kind) {
        case 'add': return bin(f(), '+', f());
        case 'subtract': return bin(f(), '−', f());
        case 'addMixed': return rng.chance(0.5) ? bin(f(w()), '+', f(w())) : rng.chance(0.5) ? bin(f(w()), '+', f()) : bin(f(), '+', f(w()));
        case 'subtractMixed': return bin(f(rng.int(2, 7)), '−', f(rng.chance(0.6) ? w() : 0));
        case 'three':
          if (shape === 0) return bin(bin(f(), '−', f()), '+', f());
          return shape === 1 ? bin(f(), '−', inBrackets(bin(f(), '+', f()))) : bin(bin(f(), '+', f()), '−', f());
        case 'times': return bin(f(), '×', f());
        case 'timesMixed': return rng.chance(0.5) ? bin(f(w()), '×', f()) : bin(f(), '×', f(w()));
        case 'timesWhole': return bin(num(ratio(rng.int(2, 9))), '×', f(w()));
        case 'timesBothMixed': return bin(f(rng.int(1, 6)), '×', f(rng.int(1, 5)));
        case 'timesOrder':
          if (shape === 0) return bin(f(), rng.chance(0.5) ? '+' : '−', bin(f(), '×', f()));
          if (shape === 1) return bin(inBrackets(bin(f(), '+', f())), '×', inBrackets(bin(f(), '−', f())));
          return bin(bin(num(ratio(rng.int(2, 6))), '×', f()), '+', pow(f(), 2));
      }
    })();
    const steps = operations(expression);
    // Always positive and never a whole number, so every step is with fractions.
    if (steps.some((s) => { const v = valueOf(s); return v.n <= 0 || v.d === 1; })) return null;
    for (const s of steps) {
      if (s.type === 'pow') continue;
      const [a, b] = [valueOf(s.left), valueOf(s.right)];
      if (s.op === '×' ? a.d * b.d > 180 || a.n * b.n > 700 : lcm(a.d, b.d) > (steps.length > 1 ? 120 : 60)) return null;
      // Different denominators: there has to be something to calculate.
      if (s.op !== '×' && a.d === b.d) return null;
    }
    const answer = valueOf(expression);
    return { topic: 'numbers', kind: 'fractions', level, expression, answer, mistakes: fractionMistakes(expression, answer) };
  });
}

function fractionMistakes(e: Expr, answer: Rational): NumMistake[] {
  if (e.type !== 'bin' || e.left.type !== 'num' || e.right.type !== 'num') return [];
  const [a, b] = [mixed(e.left.value), mixed(e.right.value)];
  if (e.op === '×') {
    const apart = a.whole > 0 && b.whole > 0 && (a.n > 0 || b.n > 0);
    // 2⅕ × 5½ as 2 × 5 and ⅕ × ½; 3 × 2¼ as 3 × 2 and ¼.
    const fractions = a.n > 0 && b.n > 0 ? (a.n * b.n) / (a.d * b.d) : a.n > 0 ? a.n / a.d : b.n / b.d;
    return distinct([{ code: 'NUM_WHOLES', value: apart ? a.whole * b.whole + fractions : null }], answer);
  }
  const sign = e.op === '+' ? 1 : -1;
  const bottom = a.d + sign * b.d;
  const value = bottom === 0 ? null : a.whole + sign * b.whole + (a.n + sign * b.n) / bottom;
  return distinct([{ code: 'NUM_TOPS_BOTTOMS', value }], answer);
}

// --- Procenten en breuken ----------------------------------------------------------------

function generatePercent(level: LevelId, rng: Rng, as: PercentProblem['as']): PercentProblem {
  const small = draw(rng, `small-${as}`, [true, false, false]);
  const simplify = as === 'decimal' || rng.chance(0.85);
  return retry('percent', () => {
    const percent = small ? rng.int(1, 9) : rng.int(10, 99);
    if (as === 'fraction' && gcd(percent, 100) > 1 !== simplify) return null;
    const answer = ratio(percent, 100);
    const mistakes = distinct([percent / 10, percent / 1000].map((value) => ({ code: 'NUM_PLACE', value })), answer);
    return { topic: 'numbers', kind: 'percent', level, percent, as, answer, mistakes };
  });
}
