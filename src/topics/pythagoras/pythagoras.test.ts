import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../core/levels';
import { createRng } from '../../core/random';
import { distanceToRoundingBoundary, isExactAt, roundTo } from '../../core/rounding';
import { nl } from '../../i18n/nl';
import { checkPythagoras } from './check';
import { pythagorasFeedback } from './feedback';
import { generatePythagoras } from './generator';
import { pythagorasPrompt } from './text';
import type { PythagorasProblem } from './types';

const COUNT = 1000;

function lengthOf(problem: PythagorasProblem, side: string): number {
  const found = problem.given.find((g) => g.side === side);
  if (!found) throw new Error(`side ${side} not given`);
  return found.length;
}

function distance(problem: PythagorasProblem, side: string): number {
  const p = problem.figure.points[side[0]];
  const q = problem.figure.points[side[1]];
  return Math.hypot(p.x - q.x, p.y - q.y);
}

for (const level of LEVELS) {
  describe(`Pythagoras generator, level ${level}`, () => {
    const rng = createRng(20261220);
    const problems = Array.from({ length: COUNT }, () => generatePythagoras(level, rng));

    it('every exercise is consistent and solvable', () => {
      for (const p of problems) {
        const r = p.rightAngleAt;
        const sides = [p.asked, ...p.given.map((g) => g.side)];
        // Three different sides, each made of two different vertices of this triangle.
        expect(new Set(sides).size).toBe(3);
        for (const s of sides) {
          expect(s).toHaveLength(2);
          expect(p.vertices).toContain(s[0]);
          expect(p.vertices).toContain(s[1]);
        }
        // The hypotenuse is the side opposite the right angle.
        const hypotenuse = sides.find((s) => !s.includes(r))!;
        expect(p.askedIsHypotenuse).toBe(p.asked === hypotenuse);

        // Given lengths are positive, whole or with one decimal.
        for (const g of p.given) {
          expect(g.length).toBeGreaterThan(0);
          expect(isExactAt(g.length, 1)).toBe(true);
        }
        // Hypotenuse is the longest side.
        if (!p.askedIsHypotenuse) {
          const legGiven = p.given.find((g) => g.side !== hypotenuse)!;
          expect(lengthOf(p, hypotenuse)).toBeGreaterThan(legGiven.length);
        }
      }
    });

    it('the answer is correct according to Pythagoras', () => {
      for (const p of problems) {
        const [g1, g2] = p.given;
        const expected = p.askedIsHypotenuse
          ? Math.sqrt(g1.length ** 2 + g2.length ** 2)
          : Math.sqrt(Math.abs(g1.length ** 2 - g2.length ** 2));
        expect(p.exactAnswer).toBeCloseTo(expected, 9);
        expect(p.answer).toBe(roundTo(expected, 1));
      }
    });

    it('the rounded answer is unambiguous', () => {
      for (const p of problems) {
        if (!isExactAt(p.exactAnswer, 1)) {
          expect(distanceToRoundingBoundary(p.exactAnswer, 1)).toBeGreaterThanOrEqual(0.05);
        }
      }
    });

    it('mistake answers differ from the correct answer and from each other', () => {
      for (const p of problems) {
        expect(p.mistakes.length).toBeGreaterThan(0);
        const values = p.mistakes.map((m) => m.value);
        expect(values).not.toContain(p.answer);
        expect(new Set(values).size).toBe(values.length);
        // "Added instead of subtracted" only applies when a leg is asked.
        if (p.askedIsHypotenuse) {
          expect(p.mistakes.map((m) => m.code)).not.toContain('PYT_ADDED_INSTEAD_OF_SUBTRACTED');
        }
      }
    });

    it('roughly a third of the exercises has a whole answer', () => {
      const share = problems.filter((p) => p.wholeAnswer).length / COUNT;
      expect(share).toBeGreaterThan(0.25);
      expect(share).toBeLessThan(0.42);
    });

    it('asks both the hypotenuse and the legs', () => {
      const share = problems.filter((p) => p.askedIsHypotenuse).length / COUNT;
      expect(share).toBeGreaterThan(0.4);
      expect(share).toBeLessThan(0.6);
    });

    it('the figure matches the side lengths', () => {
      for (const p of problems) {
        for (const g of p.given) expect(distance(p, g.side)).toBeCloseTo(g.length, 6);
        expect(distance(p, p.asked)).toBeCloseTo(p.exactAnswer, 6);
      }
    });

    it('the exercise text mentions the triangle, the given sides and the question', () => {
      for (const p of problems.slice(0, 50)) {
        const text = pythagorasPrompt(p, nl).join(' ');
        expect(text).toContain(`driehoek ${p.vertices.join('')}`);
        expect(text).toContain(`∠${p.rightAngleAt} = 90°`);
        expect(text).toContain(`Bereken ${p.asked}.`);
      }
    });

    it('the checker accepts the correct answer and recognises every mistake', () => {
      for (const p of problems) {
        const answerText = String(p.answer).replace('.', ',');
        expect(checkPythagoras(p, answerText).status).toBe('correct');
        expect(checkPythagoras(p, `${answerText} cm`).status).toBe('correct');
        for (const m of p.mistakes) {
          const result = checkPythagoras(p, String(m.value));
          expect(result).toEqual({ status: 'incorrect', value: m.value, mistake: m.code });
        }
      }
    });
  });
}

describe('Pythagoras checker examples', () => {
  // Fixed exercise: triangle PQR, right angle at Q, PQ = 6, QR = 8, asked PR = 10.
  const rng = createRng(1);
  let p = generatePythagoras('3-mavo', rng);
  p = {
    ...p,
    vertices: ['P', 'Q', 'R'],
    rightAngleAt: 'Q',
    given: [{ side: 'PQ', length: 6 }, { side: 'QR', length: 8 }],
    asked: 'PR',
    askedIsHypotenuse: true,
    exactAnswer: 10,
    answer: 10,
    mistakes: [
      { code: 'PYT_FORGOT_ROOT', value: 100 },
      { code: 'PYT_NOT_SQUARED', value: 14 },
      { code: 'PYT_SQUARE_AS_DOUBLE', value: 5.3 },
      { code: 'PYT_SQUARE_AS_DOUBLE', value: 28 },
    ],
  };

  it('accepts equivalent notations', () => {
    for (const input of ['10', '10,0', '10.0', ' 10 cm', 'PR = 10']) {
      expect(checkPythagoras(p, input).status).toBe('correct');
    }
  });

  it('recognises an unrounded mistake answer', () => {
    expect(checkPythagoras(p, '5,29')).toMatchObject({ mistake: 'PYT_SQUARE_AS_DOUBLE' });
  });

  it('rejects an unrounded correct answer when the margin is 0', () => {
    const q = { ...p, answer: 6.5, exactAnswer: Math.sqrt(42) };
    expect(checkPythagoras(q, '6,48')).toMatchObject({ status: 'incorrect', mistake: 'PYT_ROUNDING' });
    expect(checkPythagoras(q, '6,5').status).toBe('correct');
  });

  it('gives a tip for every mistake and for an unrecognised answer', () => {
    const codes = Object.keys(nl.pythagoras.mistakeNames) as (keyof typeof nl.pythagoras.mistakeNames)[];
    for (const code of [...codes, null]) {
      expect(pythagorasFeedback(p, code, nl.pythagoras.tips).length).toBeGreaterThan(10);
    }
    expect(pythagorasFeedback(p, 'PYT_SQUARE_AS_DOUBLE', nl.pythagoras.formulaTips)).toContain('6² is niet 6 × 2');
    expect(pythagorasFeedback(p, 'PYT_SQUARE_AS_DOUBLE', nl.pythagoras.tips)).toContain('6² is niet 6 × 2, maar 6 × 6');
  });

  it('reports unreadable input', () => {
    expect(checkPythagoras(p, 'weet ik niet').status).toBe('unreadable');
  });
});
