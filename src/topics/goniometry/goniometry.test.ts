import { describe, expect, it } from 'vitest';
import { formatNumber } from '../../core/parse-number';
import { createRng } from '../../core/random';
import { distanceToRoundingBoundary, isExactAt, roundTo } from '../../core/rounding';
import { nl } from '../../i18n/nl';
import { checkGoniometry } from './check';
import { diagnose } from './diagnose';
import { goniometryFeedback } from './feedback';
import { generateGoniometry } from './generator';
import { inverseDeg, ratioDeg } from './math';
import { goniometryPrompt } from './text';
import { RATIO_PARTS, type GonioProblem } from './types';

const COUNT = 1000;

const CASES = [
  { level: '3-mavo', choices: { target: 'both' } },
  { level: '3-mavo', choices: { target: 'angle' } },
  { level: '3-mavo', choices: { target: 'side' } },
  // 3 Mavo does only tangent, even when "all" is stored.
  { level: '3-mavo', choices: { ratios: 'all', target: 'both' } },
  { level: '4-mavo', choices: { ratios: 'all', target: 'both' } },
  { level: '4-mavo', choices: { ratios: 'all', target: 'side' } },
  { level: '4-mavo', choices: { ratios: 'all', target: 'angle' } },
  { level: '4-mavo', choices: { ratios: 'tan', target: 'both' } },
  { level: '3-kader', choices: { ratios: 'all', target: 'both' } },
  { level: '4-kader', choices: { ratios: 'all', target: 'both' } },
] as const;

/** Side length between two vertices in the drawing. */
function drawn(p: GonioProblem, side: string): number {
  const a = p.figure.points[side[0]];
  const b = p.figure.points[side[1]];
  return Math.hypot(a.x - b.x, a.y - b.y);
}

for (const { level, choices } of CASES) {
  describe(`Goniometry ${level} ${JSON.stringify(choices)}`, () => {
    const rng = createRng(20261220);
    const problems = Array.from({ length: COUNT }, () => generateGoniometry(level, rng, choices));

    it('follows the choices', () => {
      const onlyTan = level.startsWith('3-') || ('ratios' in choices && choices.ratios === 'tan');
      for (const p of problems) {
        if (onlyTan) expect(p.ratio).toBe('tan');
        if (choices.target !== 'both') expect(p.target).toBe(choices.target);
      }
      if (!onlyTan) {
        for (const r of ['sin', 'cos', 'tan']) expect(problems.some((p) => p.ratio === r)).toBe(true);
      }
    });

    it('spreads angles and sides evenly (2 of each per 4)', () => {
      if (choices.target !== 'both') return;
      for (let i = 0; i + 4 <= problems.length; i += 4) {
        expect(problems.slice(i, i + 4).filter((p) => p.target === 'angle')).toHaveLength(2);
      }
    });

    it('every exercise is a consistent right triangle', () => {
      for (const p of problems) {
        const { O, A, L } = p.lengths;
        expect(O * O + A * A).toBeCloseTo(L * L, 6);
        expect(ratioDeg('tan', p.angle)).toBeCloseTo(O / A, 9);
        expect(p.angle).toBeGreaterThanOrEqual(10);
        expect(p.angle).toBeLessThanOrEqual(80);
        // Side names: O does not touch the angle, A and L do; L is opposite the right angle.
        expect(p.sides.O).not.toContain(p.angleAt);
        expect(p.sides.A).toContain(p.angleAt);
        expect(p.sides.A).toContain(p.rightAngleAt);
        expect(p.sides.L).not.toContain(p.rightAngleAt);
        // The drawing has the same shape.
        const scale = drawn(p, p.sides.L) / L;
        expect(drawn(p, p.sides.O) / scale).toBeCloseTo(O, 6);
        expect(drawn(p, p.sides.A) / scale).toBeCloseTo(A, 6);
        // Given numbers: whole angle, sides whole or one decimal.
        if (p.target === 'side') expect(Number.isInteger(p.angle)).toBe(true);
        for (const g of p.given) expect(isExactAt(p.lengths[g], 1)).toBe(true);
        // The asked and given sides belong to the ratio.
        const parts = RATIO_PARTS[p.ratio];
        for (const g of p.given) expect(parts).toContain(g);
        if (p.asked) expect(parts).toContain(p.asked);
      }
    });

    it('the answer is correct and the rounding unambiguous', () => {
      for (const p of problems) {
        const [top, bottom] = RATIO_PARTS[p.ratio];
        if (p.target === 'angle') {
          const expected = inverseDeg(p.ratio, p.lengths[top] / p.lengths[bottom]);
          expect(p.exactAnswer).toBeCloseTo(expected, 9);
          expect(p.answer).toBe(roundTo(expected, 0));
          expect(distanceToRoundingBoundary(p.exactAnswer, 0)).toBeGreaterThanOrEqual(0.05);
        } else {
          const r = ratioDeg(p.ratio, p.angle);
          const expected = p.asked === top ? r * p.lengths[bottom] : p.lengths[top] / r;
          expect(p.exactAnswer).toBeCloseTo(expected, 9);
          expect(p.answer).toBe(roundTo(expected, 1));
          if (!isExactAt(expected, 1)) expect(distanceToRoundingBoundary(expected, 1)).toBeGreaterThanOrEqual(0.05);
        }
      }
    });

    it('the correct answer is accepted, also with unit or degree sign', () => {
      for (const p of problems) {
        const shown = formatNumber(p.answer, p.decimals);
        expect(checkGoniometry(p, shown).status).toBe('correct');
        expect(checkGoniometry(p, p.target === 'angle' ? `${shown}°` : `${shown} cm`).status).toBe('correct');
      }
    });

    it('mistake answers differ from the correct answer and are recognised', () => {
      for (const p of problems) {
        expect(p.mistakes.length).toBeGreaterThan(0);
        for (const m of p.mistakes) {
          const typed = formatNumber(roundTo(m.value, p.decimals), p.decimals);
          if (m.code !== 'GON_ROUNDING') {
            expect(roundTo(m.value, p.decimals)).not.toBe(p.answer);
          }
          // Typed with 2 decimals, the mistake is recognised as itself.
          const two = roundTo(m.value, 2);
          const result = checkGoniometry(p, two.toFixed(2).replace('.', ','));
          if (result.status !== 'incorrect') throw new Error(`${m.code} ${typed} accepted for ${p.answer}`);
          expect(result.mistake).toBe(m.code);
        }
      }
    });

    it('every exercise has a text and every mistake a tip', () => {
      for (const p of problems.slice(0, 50)) {
        expect(goniometryPrompt(p, nl).join(' ')).not.toMatch(/undefined|NaN/);
        for (const m of p.mistakes) expect(goniometryFeedback(p, m.code, nl)).toBeTruthy();
        expect(goniometryFeedback(p, null, nl)).toBe(nl.goniometry.tips.unknown);
      }
    });
  });
}

describe('Goniometry mistakes (examples of the teacher)', () => {
  /** Find a tangent side question with the unknown below the line. */
  function find(pred: (p: GonioProblem) => boolean): GonioProblem {
    const rng = createRng(7);
    for (let i = 0; i < 5000; i++) {
      const p = generateGoniometry('3-mavo', rng, { target: 'both' });
      if (pred(p)) return p;
    }
    throw new Error('not found');
  }

  it('tan 35° ÷ 6 instead of 6 ÷ tan 35° is a flipped division', () => {
    const p = find((q) => q.asked === 'A');
    const r = ratioDeg('tan', p.angle);
    const wrong = r / p.lengths.O;
    expect(diagnose(p, roundTo(wrong, 2), 2)).toBe('GON_FLIPPED_DIVISION');
    expect(diagnose(p, roundTo(p.lengths.O * r, 1), 1)).toBe('GON_TIMES_DIVIDE');
  });

  it('tan instead of tan⁻¹ for an angle, and 90° − angle for O and A swapped', () => {
    const p = find((q) => q.target === 'angle');
    const q = p.lengths.O / p.lengths.A;
    expect(diagnose(p, roundTo(ratioDeg('tan', q), 2), 2)).toBe('GON_INVERSE_SWAP');
    expect(diagnose(p, 90 - p.answer, 0)).toBe('GON_SWAPPED_OA');
  });

  it('more decimals or a cut-off answer is a rounding mistake', () => {
    const p = find((q) => q.target === 'angle' && q.exactAnswer % 1 > 0.6);
    expect(diagnose(p, roundTo(p.exactAnswer, 1), 1)).toBe('GON_ROUNDING');
    expect(diagnose(p, Math.trunc(p.exactAnswer), 0)).toBe('GON_ROUNDING');
  });
});
