import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../core/levels';
import { createRng } from '../../core/random';
import { roundTo } from '../../core/rounding';
import { explainModel } from './explain-model';
import { generatePythagoras } from './generator';

// The model is used by both explanation modes (table and formula), on every level.
describe('Pythagoras explanation model', () => {
  const rng = createRng(99);
  const problems = LEVELS.flatMap((level) => Array.from({ length: 1000 }, () => generatePythagoras(level, rng)));

  it('rows are always RHZ, RHZ, LZ with exactly one unknown', () => {
    for (const p of problems) {
      const m = explainModel(p);
      expect(m.rows.map((r) => r.role)).toEqual(['RHZ', 'RHZ', 'LZ']);
      expect(m.rows.filter((r) => r.length === null)).toHaveLength(1);
      const unknown = m.rows.find((r) => r.length === null)!;
      expect(unknown.side).toBe(p.asked);
      expect(unknown.role).toBe(p.askedIsHypotenuse ? 'LZ' : 'RHZ');
      // The right-angle vertex lies on both RHZ, not on the LZ.
      expect(m.rows[0].side).toContain(p.rightAngleAt);
      expect(m.rows[1].side).toContain(p.rightAngleAt);
      expect(m.rows[2].side).not.toContain(p.rightAngleAt);
    }
  });

  it('LZ asked: add; RHZ asked: LZ² minus RHZ²', () => {
    for (const p of problems) {
      const m = explainModel(p);
      if (p.askedIsHypotenuse) {
        expect(m.operation).toBe('add');
      } else {
        expect(m.operation).toBe('subtract');
        expect(m.terms[0]).toBe(m.rows[2].square);
        expect(m.terms[0]).toBeGreaterThan(m.terms[1]);
      }
    }
  });

  it('the square root of the result gives the correct answer', () => {
    for (const p of problems) {
      const m = explainModel(p);
      expect(m.result).toBeCloseTo(p.exactAnswer ** 2, 6);
      expect(roundTo(Math.sqrt(m.result), 1)).toBe(p.answer);
      expect(m.exactRoot).toBe(Number.isInteger(p.answer * 10) && Math.abs(Math.sqrt(m.result) - p.answer) < 1e-9);
    }
  });
});
