import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { nearlyEqual } from '../../core/rounding';
import { isAvailable } from '../../core/topic';
import { nl } from '../../i18n/nl';
import { JOIN, SLASH } from '../shared/math-text';
import { checkEquation, readCoordinate, readPoint, unclearPoints } from './check';
import { readOperation } from './explain-frame';
import { equationFeedback } from './feedback';
import { fractionNum, readLinear, withoutFractions } from './fractions';
import { generateEquation, PART_ROUND } from './generator';
import { equationsTopic } from './index';
import { RELATIONS, readInequality, solutionRelation, solveForY } from './linear';
import { num } from './math';
import { createNotation, tidyFormula, tidyNumber } from './notation';
import { equationAnswerText, equationPrompt, givenFormulas } from './text';
import type { LinearProblem, Relation } from './types';

const holds = (l: number, r: Relation, x: number) => ({ '<': l < x, '>': l > x, '≤': l <= x, '≥': l >= x })[r];
const make = (part: string, n: number, level: '2-havo' | '3-havo' = '2-havo') => {
  const rng = createRng(42);
  return Array.from({ length: n }, () => generateEquation(level, rng, { part }) as LinearProblem);
};
/** The book examples of the teacher. */
const book: LinearProblem = {
  topic: 'equations', kind: 'inequality', level: '2-havo', letter: 'x', output: 'y', a: 2, b: 2, c: 1, d: 10,
  answer: 8, secondCoordinate: 18, relation: '<', sources: null, fractions: false, mistakes: [{ code: 'EQ_SECOND_COORD', value: 18 }],
};

describe('reading fractions and formulas', () => {
  it('reads simple fractions', () => {
    for (const [text, value] of [['3/2', '1.5'], ['1 1/2', '1.5'], ['1½', '1.5'], ['−½', '−0.5'], ['6,5', '6,5'], ['1/0', '1/0']]) expect(withoutFractions(text)).toBe(value);
  });
  it('writes ½, ¼ and ¾', () => {
    expect([1.5, -0.5, 0.75, 4, -2, 0.6].map(fractionNum)).toEqual(['1½', '−½', '¾', '4', '−2', '0,6']);
  });
  it('reads a formula', () => {
    for (const [text, coef, constant] of [['2x + 2', 2, 2], ['18 − x', -1, 18], ['y = 0,6x − 3,4', 0.6, -3.4], ['½x+3', 0.5, 3], ['1/2 x + 3', 0.5, 3], ['-x', -1, 0], ['−1½x − 4', -1.5, -4]] as const) {
      expect(readLinear(text, 'x'), text).toEqual({ coef, constant });
    }
    for (const text of ['', '2a + 3', '2x 3 +', 'x²']) expect(readLinear(text, 'x'), text).toBeNull();
  });
  it('reads an action with decimals and fractions', () => {
    expect(readOperation('− 0,6x', 'x')).toEqual({ op: '−', n: 0.6, letter: 'x' });
    expect(readOperation('+ 1½x', 'x')).toEqual({ op: '+', n: 1.5, letter: 'x' });
    expect(readOperation('/ −1,5', 'x')).toEqual({ op: '÷', n: -1.5, letter: '' });
  });
  it('reads a point: with a decimal comma only ";" separates', () => {
    for (const text of ['(1,5 ; −2,5)', '(1,5;-2,5)', '(1.5,-2.5)', '1,5 en -2,5', '(1 1/2, −2 1/2)', '(1 1/2,-2 1/2)', '(3/2,-5/2)', '(1½,−2½)']) {
      expect(readPoint(text)?.map(readCoordinate), text).toEqual([1.5, -2.5]);
      expect(unclearPoints(text), text).toEqual([]);
    }
    for (const text of ['(1,5,-2,5)', '(1,5, -2,5)', '(1,5 -2,5)']) {
      expect(readPoint(text), text).toBeNull();
      expect(unclearPoints(text).map((p) => p.map(readCoordinate)), text).toContainEqual([1.5, -2.5]);
    }
    // (1,5 ; 2) or (1 ; 5,2)?
    expect(unclearPoints('(1,5,2)')).toEqual([['1', '5,2'], ['1,5', '2']]);
    expect(unclearPoints('(2,x)')).toEqual([]);
  });
  it('keeps the notation of the student', () => {
    const f = (s: string) => s.replaceAll(SLASH, '/').replaceAll(JOIN, '_');
    expect(f(tidyFormula('y = -3/5 x+2,8'))).toBe('−3/5x + 2,8');
    expect(f(tidyFormula('5x + 5,5'))).toBe('5x + 5,5');
    expect(f(tidyFormula('18-x'))).toBe('18 − x');
    expect(f(tidyNumber('x = -3 1/2'))).toBe('−3_1/2');
    expect(tidyNumber('+5,5 cm')).toBe('5,5');
    const notation = createNotation(fractionNum);
    expect(notation.style(-3.5)).toBe('−3½');
    notation.remember(tidyNumber('3,5'));
    notation.remember(tidyFormula('-3/5x + 6/3'));
    expect([-3.5, 3.5, 2.5, 0.6, 2].map((n) => f(notation.style(n)))).toEqual(['−3,5', '3,5', '2½', '3/5', '2']);
  });
  it('reads an inequality', () => {
    expect(readInequality('x < 8')).toEqual({ relation: '<', value: ' 8' });
    expect(readInequality('8 > x')?.relation).toBe('<');
    expect(readInequality('x <= 8')?.relation).toBe('≤');
    for (const text of ['x  8', '8', 'x = 8', '']) expect(readInequality(text), text).toBeNull();
  });
});

describe('linear equations for Havo', () => {
  it('is offered at 2 and 3 Havo, under its own name', () => {
    for (const level of ['2-havo', '3-havo'] as const) {
      expect(isAvailable(equationsTopic, level)).toBe(true);
      expect(equationsTopic.title(nl, level)).toBe('Lineaire vergelijkingen');
      expect(equationsTopic.options!(level)[0].choices.map((c) => c.id)).toEqual(['all', 'balance', 'intersection', 'inequality', 'rewrite']);
    }
    expect(isAvailable(equationsTopic, '4-havo')).toBe(false);
    expect(equationsTopic.title(nl, '3-mavo')).toBe('Vergelijkingen oplossen');
  });

  it('the balance method is the same as in 2 Mavo: one field', () => {
    const p = generateEquation('2-havo', createRng(1), { part: 'balance' });
    expect(p.kind).toBe('balance');
    expect(equationsTopic.answerFields!(p, nl)).toBeNull();
  });

  it('2 and 3 Havo get the same exercises', () => {
    for (const part of ['intersection', 'inequality', 'rewrite']) {
      expect(make(part, 20).map((p) => equationPrompt(p, nl))).toEqual(make(part, 20, '3-havo').map((p) => equationPrompt(p, nl)));
    }
  });

  for (const part of ['intersection', 'inequality', 'rewrite']) {
    it(`1000 exercises ${part}: right answers, no rounding, recognisable mistakes`, () => {
      for (const p of make(part, 1000)) {
        const name = equationPrompt(p, nl).join(' ');
        expect(nearlyEqual(p.a * p.answer + p.b, p.secondCoordinate), name).toBe(true);
        expect(nearlyEqual(p.c * p.answer + p.d, p.secondCoordinate), name).toBe(true);
        for (const v of [p.answer, p.secondCoordinate]) expect(nearlyEqual(v * 10, Math.round(v * 10)), name).toBe(true);
        expect(checkEquation(p, equationAnswerText(p, nl)), name).toEqual({ status: 'correct' });
        for (const m of p.mistakes) {
          const input = p.kind === 'inequality' ? `x ${solutionRelation(p)} ${num(m.value)}` : `(${num(m.value)} ; 99)`;
          const result = checkEquation(p, input);
          expect(result.status, name).toBe('incorrect');
          if (result.status === 'incorrect') expect(equationFeedback(p, result.mistake, nl)).not.toMatch(/undefined|NaN|null|\d\.\d/);
        }
      }
    });
  }

  it('the solution of an inequality holds on the right side only', () => {
    for (const p of make('inequality', 1000)) {
      for (const x of [p.answer - 1, p.answer, p.answer + 1]) {
        const inequality = holds(roundTo6(p.a * x + p.b), p.relation!, roundTo6(p.c * x + p.d));
        expect(holds(x, solutionRelation(p), p.answer), equationPrompt(p, nl)[0]).toBe(inequality);
      }
    }
  });

  it('rewriting gives the formulas y = ...', () => {
    for (const p of make('rewrite', 1000)) {
      p.sources!.forEach((s, i) => {
        if (s) expect(solveForY(s)).toEqual(i === 0 ? { m: p.a, n: p.b } : { m: p.c, n: p.d });
      });
      expect(p.sources!.some((s) => s !== null)).toBe(true);
      // Easy to divide by: at most one decimal.
      expect(nearlyEqual((p.a - p.c) * 10, Math.round((p.a - p.c) * 10))).toBe(true);
      // Written like the book, without "+ −".
      expect(givenFormulas(p).join(' ')).not.toMatch(/\+ −|− −|1x|1y/);
    }
  });

  it('every round of 5 has a formula with fractions and both kinds of numbers', () => {
    for (const part of ['intersection', 'inequality', 'rewrite']) {
      const all = make(part, 50);
      for (let i = 0; i < 50; i += PART_ROUND) expect(all.slice(i, i + PART_ROUND).filter((p) => p.fractions).length).toBe(1);
    }
    expect(new Set(make('inequality', 8).map((p) => p.relation))).toEqual(new Set(RELATIONS));
  });

  it('recognises the mistakes with an inequality', () => {
    const check = (input: string) => checkEquation(book, input);
    expect(check('x < 8')).toEqual({ status: 'correct' });
    expect(check('8 > x')).toEqual({ status: 'correct' });
    expect(check('x < 16/2')).toEqual({ status: 'correct' });
    expect(check('x > 8')).toEqual({ status: 'incorrect', mistake: 'EQ_WRONG_SIDE' });
    expect(check('x ≤ 8')).toEqual({ status: 'incorrect', mistake: 'EQ_STRICT' });
    expect(check('x < 18')).toEqual({ status: 'incorrect', mistake: 'EQ_SECOND_COORD' });
    for (const text of ['x  8', 'x < ', '8']) expect(check(text)).toEqual({ status: 'unreadable' });
  });

  it('recognises the mistakes with rewriting (example of the teacher)', () => {
    // 5x − y = 10 and −3x + 5y = −17: (1,5 ; −2,5).
    const p: LinearProblem = {
      ...book, kind: 'rewrite', relation: null, a: 5, b: -10, c: 0.6, d: -3.4, answer: 1.5, secondCoordinate: -2.5,
      sources: [{ p: 5, q: -1, r: 10 }, { p: -3, q: 5, r: -17 }], mistakes: [{ code: 'EQ_MINUS_Y', value: 13.4 / 5.6 }, { code: 'EQ_PARTLY_DIVIDED', value: -7 / 4.4 }],
    };
    expect(givenFormulas(p)).toEqual(['5x − y = 10', '−3x + 5y = −17']);
    for (const text of ['(1,5 ; −2,5)', '(3/2 ; -5/2)', '(1 1/2 ; -2 1/2)', '(1½, −2½)']) expect(checkEquation(p, text), text).toEqual({ status: 'correct' });
    const mistake = (text: string) => { const r = checkEquation(p, text); return r.status === 'incorrect' ? r.mistake : r.status; };
    expect(mistake('(1,5,−2,5)')).toBe('EQ_POINT_NOTATION');
    expect(mistake('(1,5,2,5)')).toBe('EQ_SECOND_WRONG');
    expect(mistake('(−2,5 ; 1,5)')).toBe('EQ_SWAPPED');
    expect(mistake('(1,5 ; 2,5)')).toBe('EQ_SECOND_WRONG');
    expect(mistake('(2,39 ; 1)')).toBe('EQ_MINUS_Y');
    expect(mistake('(−1,6 ; 1)')).toBe('EQ_PARTLY_DIVIDED');
    expect(equationFeedback(p, 'EQ_MINUS_Y', nl)).toBe('Let op het minteken bij 5x − y = 10. Links blijft −y over. Deel daarna beide kanten door −1.');
  });
});

function roundTo6(v: number): number {
  return Math.round(v * 1e6) / 1e6;
}
