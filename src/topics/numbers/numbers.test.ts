import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { nearlyEqual } from '../../core/rounding';
import { nl } from '../../i18n/nl';
import { PracticeSession } from '../../practice/session';
import { asksFraction, checkNumbers, isSimplest, readFraction } from './check';
import { bin, expressionText, inBrackets, num, operations, orderMistake, pow, settle, valueOf, wrongValue, type Bin, type Expr } from './expression';
import { generateNumbers, partsOf } from './generator';
import { numbersTopic } from './index';
import { ratio, toNumber } from './rational';
import { numbersAnswerText, numbersFeedback, numbersPrompt } from './text';
import type { NumProblem, RoundProblem } from './types';

const n = (v: number, d = 1) => num(ratio(v, d));
const make = (level: '1-kader' | '1-mavo' | '1-havo', part: string, count: number, seed = 7) => {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => generateNumbers(level, rng, { part }));
};
const mistakeOf = (p: NumProblem, input: string) => {
  const r = checkNumbers(p, input);
  return r.status === 'incorrect' ? r.mistake : r.status;
};

/** Examples of the teacher (photos). */
const book1 = bin(n(12), '−', bin(n(18), '÷', inBrackets(bin(n(2), '+', n(4)))));
const book2 = bin(bin(n(3), '×', n(4)), '−', bin(inBrackets(bin(n(5), '+', n(30))), '÷', n(7)));
const book3 = bin(n(16), '+', bin(bin(n(24), '÷', n(3)), '×', n(5)));
const book4 = bin(pow(n(20), 2), '−', bin(n(2), '×', pow(inBrackets(bin(n(1), '+', n(4))), 3)));

describe('expressions', () => {
  it('writes and calculates the book examples', () => {
    expect([book1, book2, book3, book4].map((e) => expressionText(e))).toEqual(['12 − 18 ÷ (2 + 4)', '3 × 4 − (5 + 30) ÷ 7', '16 + 24 ÷ 3 × 5', '20² − 2 × (1 + 4)³']);
    expect([book1, book2, book3, book4].map((e) => toNumber(valueOf(e)))).toEqual([9, 7, 56, 150]);
    for (const e of [book1, book2, book3, book4]) expect(wrongValue(e, {})).toBe(toNumber(valueOf(e)));
  });
  it('calculates in a wrong way', () => {
    expect(wrongValue(book3, { leftToRight: true })).toBeCloseTo((40 / 3) * 5);
    expect(wrongValue(book3, { timesFirst: true })).toBeCloseTo(16 + 24 / 15);
    expect(wrongValue(book1, { ignoreBrackets: true })).toBe(12 - 9 + 4);
    expect(wrongValue(book4, { powerAsTimes: true })).toBe(40 - 2 * 15);
  });
  it('has a fixed order: brackets, powers, × and ÷, + and −', () => {
    const e = structuredClone(book2) as Bin;
    const right = e.right as Bin;
    expect(orderMistake(e, e.left as Bin)).toBe('brackets');
    expect(orderMistake(e, right)).toBe('brackets');
    expect(orderMistake(e, right.left as Bin)).toBeNull();
    settle(right.left as Bin, ratio(35));
    expect(expressionText(e)).toBe('3 × 4 − 35 ÷ 7');
    expect(orderMistake(e, e)).toBe('timesFirst');
    expect([orderMistake(e, e.left as Bin), orderMistake(e, right)]).toEqual([null, null]);
    expect(orderMistake(book3, (book3 as Bin).right as Bin)).toBe('leftToRight');
    const powers = structuredClone(book4) as Bin;
    const cube = (powers.right as Bin).right as Extract<Expr, { type: 'pow' }>;
    settle(cube.base as Bin, ratio(5));
    expect(orderMistake(powers, powers.right as Bin)).toBe('powers');
    expect(orderMistake(powers, cube)).toBeNull();
  });
});

describe('reading fractions', () => {
  it('reads what a student types', () => {
    expect(readFraction('1 1/14')).toEqual({ whole: 1, n: 1, d: 14 });
    expect(readFraction('15 / 14')).toEqual({ whole: 0, n: 15, d: 14 });
    expect(readFraction('1½')).toEqual({ whole: 1, n: 1, d: 2 });
    expect(readFraction('3')).toEqual({ whole: 3, n: 0, d: 1 });
    for (const text of ['', '0,5', '1/0', 'a/b', '1/2/3']) expect(readFraction(text), text).toBeNull();
    expect(['1/2', '2/4', '5/4', '2 4/8'].map((t) => isSimplest(readFraction(t)!))).toEqual([true, false, false, false]);
  });
});

describe('recognised mistakes', () => {
  const base = { topic: 'numbers', level: '1-havo' } as const;
  it('rounding', () => {
    const p: RoundProblem = { ...base, kind: 'round', whole: '2', digits: '396', decimals: 2, answer: ratio(240, 100), mistakes: [{ code: 'NUM_ROUNDING', value: 2.39 }] };
    expect(numbersAnswerText(p)).toBe('2,40');
    expect(['2,40', '2.40', '2,4', '2,39', '2,396', '2', '7'].map((t) => mistakeOf(p, t))).toEqual(['correct', 'correct', 'NUM_DECIMALS', 'NUM_ROUNDING', 'NUM_DECIMALS', 'NUM_DECIMALS', null]);
  });
  it('part of an amount', () => {
    const p = make('1-mavo', 'part', 50).find((q) => q.kind === 'part' && q.n > 1 && q.mistakes.length === 2)!;
    if (p.kind !== 'part') throw new Error();
    expect(mistakeOf(p, String(p.amount / p.d))).toBe('NUM_PART_HALF');
    expect(mistakeOf(p, String(Math.round((p.amount / p.n) * p.d * 10) / 10))).toBe('NUM_PART_SWAPPED');
  });
  it('fractions: the tops and bottoms added, wholes apart, not simplified', () => {
    const find = (part: string, test: (p: NumProblem) => boolean) => make('1-havo', part, 200).find(test)!;
    const sum = find('addFractions', (p) => p.mistakes[0]?.code === 'NUM_TOPS_BOTTOMS');
    expect(sum.mistakes[0].value).not.toBe(toNumber(sum.answer));
    expect(find('multiplyFractions', (p) => p.mistakes[0]?.code === 'NUM_WHOLES')).toBeTruthy();
    const { n: top, d } = sum.answer;
    expect(mistakeOf(sum, `${top * 2}/${d * 2}`)).toBe('NUM_NOT_SIMPLE');
    expect(mistakeOf(sum, '0,5')).toBe('unreadable');
  });
});

for (const level of ['1-kader', '1-mavo', '1-havo'] as const) {
  for (const part of partsOf(level)) {
    it(`${level} ${part}: 1000 exercises`, () => {
      for (const p of make(level, part, 1000)) {
        const name = numbersPrompt(p, nl).join(' ');
        const answer = numbersAnswerText(p).replaceAll('\u2064', ' ');
        expect(name).not.toMatch(/undefined|NaN|\d\.\d/);
        expect(checkNumbers(p, answer), `${name} ${answer}`).toEqual({ status: 'correct' });
        expect(toNumber(p.answer), name).toBeGreaterThan(0);
        for (const m of p.mistakes) {
          expect(nearlyEqual(m.value, toNumber(p.answer)), name).toBe(false);
          expect(numbersFeedback(p, m.code, nl)).not.toMatch(/undefined|NaN/);
        }
        expect(numbersFeedback(p, null, nl)).toMatch(/^Helaas/);
        if (p.kind === 'steps') {
          for (const o of operations(p.expression)) expect(toNumber(valueOf(o)), name).toBeGreaterThanOrEqual(0);
          expect(p.mistakes.some((m) => m.code === 'NUM_ORDER'), name).toBe(true);
          if (level !== '1-havo') expect(name).not.toMatch(/[²³]|\d,\d/);
        }
        if (asksFraction(p)) expect(isSimplest(readFraction(answer)!), name).toBe(true);
      }
    });
  }
}

it('Havo: one in five tussenstapjes has decimals, three in five powers', () => {
  const texts = make('1-havo', 'steps', 500).map((p) => numbersPrompt(p, nl)[0]);
  expect(texts.filter((t) => /\d,\d/.test(t)).length).toBe(100);
  expect(texts.filter((t) => /[²³]/.test(t)).length).toBe(300);
});

it('one in ten roundings turns a 9 into 10', () => {
  const carry = make('1-mavo', 'rounding', 500).filter((p) => p.kind === 'round' && p.digits[p.decimals - 1] === '9' && Number(p.digits[p.decimals]) >= 5);
  expect(carry.length).toBe(50);
});

it('rounds of 5 for one part, of 10 for everything', () => {
  const session = (part: string) => new PracticeSession(numbersTopic, numbersTopic.methods[0], '1-havo', createRng(1), { part });
  expect([session('steps').roundLength, session('all').roundLength]).toEqual([5, 10]);
  const kinds = new Set(make('1-havo', 'all', 7).map((p) => (p.kind === 'fractions' ? operations(p.expression).some((o) => o.type === 'pow' || o.op === '×') : p.kind)));
  expect(kinds.size).toBeGreaterThanOrEqual(6);
});
