import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { nl } from '../../i18n/nl';
import { checkEquation, readAnswer } from './check';
import { chainMistakes } from './diagnose';
import { equationFeedback } from './feedback';
import { generateBalance, generateChain, generateEquation } from './generator';
import { apply, num } from './math';
import { equationAnswerText, equationPrompt, equationText } from './text';
import type { EqProblem } from './types';

const COUNT = 1000;

/** Does the answer make the equation true? */
function solves(p: EqProblem, x: number): boolean {
  if (p.kind === 'chain') return p.steps.reduce((v, s) => apply(s.op, s.n, v), x) === p.result;
  return p.a * x + p.b === p.c * x + p.d;
}

for (const level of ['1-kader', '1-mavo', '2-kader', '2-mavo'] as const) {
  describe(`Equations ${level}`, () => {
    const rng = createRng(20261221);
    const problems = Array.from({ length: COUNT }, () => generateEquation(level, rng));

    it('gives the right kind of exercise', () => {
      const kinds = new Set(problems.map((p) => p.kind));
      if (level.startsWith('1-')) expect([...kinds]).toEqual(['chain']);
      else expect([...kinds].sort()).toEqual(['balance', 'breakEven']);
    });

    it('has a whole answer that solves the equation', () => {
      for (const p of problems) {
        expect(Number.isInteger(p.answer)).toBe(true);
        expect(solves(p, p.answer)).toBe(true);
        expect(p.answer).not.toBe(0);
        if (p.kind !== 'balance') expect(p.answer).toBeGreaterThan(0);
      }
    });

    it('accepts the answer in several forms', () => {
      for (const p of problems) {
        expect(checkEquation(p, String(p.answer)).status).toBe('correct');
        expect(checkEquation(p, `${p.letter} = ${num(p.answer)}`).status).toBe('correct');
        expect(checkEquation(p, `${num(p.answer)} = ${p.letter}`).status).toBe('correct');
      }
    });

    it('recognises every mistake, and the mistakes differ from the answer', () => {
      for (const p of problems) {
        for (const m of p.mistakes) {
          expect(Math.abs(m.value - p.answer)).toBeGreaterThan(0.05);
          const typed = Number.isInteger(m.value) ? String(m.value) : m.value.toFixed(2).replace('.', ',');
          const result = checkEquation(p, typed);
          expect(result.status).toBe('incorrect');
          // The first mistake in the list with this value wins.
          if (result.status === 'incorrect') {
            const exact = p.mistakes.find((other) => other.value === m.value);
            const first = Number.isInteger(m.value) ? exact : p.mistakes.find((other) => Math.abs(other.value - m.value) < 0.005);
            expect(result.mistake).toBe(first!.code);
            expect(equationFeedback(p, result.mistake, nl)).toBeTruthy();
          }
        }
      }
    });

    it('writes a prompt and an answer', () => {
      for (const p of problems) {
        expect(equationPrompt(p, nl).join(' ')).not.toContain('undefined');
        expect(equationAnswerText(p, nl)).toContain(p.letter);
        expect(equationText(p)).not.toMatch(/\+ −|− −|(^|[^\d])1[a-z]|NaN/);
      }
    });
  });
}

describe('Equations: details', () => {
  it('arrow chain with brackets gives + or − priority', () => {
    const rng = createRng(7);
    for (let i = 0; i < 200; i++) {
      const p = generateChain('1-mavo', rng, true);
      expect(['+', '−']).toContain(p.steps[0].op);
      expect(equationText(p)).toMatch(/\(/);
      expect(p.mistakes.some((m) => m.code === 'EQ_BRACKETS')).toBe(true);
    }
  });

  it('balance method: sometimes a negative solution and sometimes more letters on the right', () => {
    const rng = createRng(8);
    const problems = Array.from({ length: 500 }, () => generateBalance('2-mavo', rng));
    expect(problems.some((p) => p.answer < 0)).toBe(true);
    expect(problems.some((p) => p.c > p.a)).toBe(true);
    expect(problems.some((p) => p.c < 0)).toBe(true);
    for (const p of problems) expect(Math.abs(p.a - p.c)).toBeGreaterThanOrEqual(2);
  });

  it('reads answers with a real minus sign', () => {
    expect(readAnswer('−4')).toBe(-4);
    expect(readAnswer('p = −4')).toBe(-4);
    expect(readAnswer('−4 = p')).toBe(-4);
    expect(readAnswer('4 uur')).toBe(4);
    expect(readAnswer('x')).toBeNull();
  });

  it('recognises the examples of the teacher', () => {
    // 3x + 5 = 20: (20 : 3) − 5 is the wrong order; 20 − 5 = 15 only the first step.
    const p = generateChain('1-mavo', createRng(1), false);
    const example: EqProblem = { ...p, steps: [{ op: '×', n: 3 }, { op: '+', n: 5 }], brackets: false, result: 20, answer: 5 };
    example.mistakes = chainMistakes(example.steps, false, 20);
    expect(checkEquation(example, '1,67')).toEqual({ status: 'incorrect', mistake: 'EQ_ORDER' });
    expect(checkEquation(example, '15')).toEqual({ status: 'incorrect', mistake: 'EQ_FIRST_STEP' });
    expect(checkEquation(example, '8,33')).toEqual({ status: 'incorrect', mistake: 'EQ_NOT_INVERTED' });
  });
});
