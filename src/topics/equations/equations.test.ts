import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { nl } from '../../i18n/nl';
import { checkEquation, readAnswer, readAnswers } from './check';
import { chainMistakes } from './diagnose';
import { equationFeedback } from './feedback';
import { generateBalance, generateBreakEven, generateChain, generateEquation, generateQuadratic } from './generator';
import { apply, num } from './math';
import { equationAnswerText, equationPrompt, equationText } from './text';
import type { EqProblem } from './types';

const COUNT = 1000;

/** Does the answer make the equation true? */
function solves(p: EqProblem, x: number): boolean {
  if (p.kind === 'chain') return p.steps.reduce((v, s) => apply(s.op, s.n, v), x) === p.result;
  if (p.kind === 'quadratic') return Math.abs(Math.sqrt((p.c - p.b) / p.a) - Math.abs(x)) < 0.05;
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

for (const level of ['3-kader', '3-mavo'] as const) {
  describe(`Equations ${level}`, () => {
    const rng = createRng(20261222);
    const problems = Array.from({ length: COUNT }, () => generateEquation(level, rng, { part: 'all' }));
    const right = (p: EqProblem) =>
      p.kind === 'quadratic' ? `${p.answer}\n-${p.answer}` : p.kind === 'breakEven' ? `${p.answer}\n${p.secondCoordinate}` : String(p.answer);

    it('mixes the parts evenly, and gives only the chosen part', () => {
      for (const part of ['balance', 'breakEven', 'quadratic']) {
        expect(problems.filter((p) => p.kind === part).length).toBeGreaterThan(COUNT / 3 - 2);
        for (let i = 0; i < 20; i++) expect(generateEquation(level, rng, { part }).kind).toBe(part);
      }
    });

    it('has solvable exercises, and the right answer is accepted', () => {
      for (const p of problems) {
        expect(solves(p, p.answer)).toBe(true);
        expect(checkEquation(p, right(p)).status).toBe('correct');
        expect(equationPrompt(p, nl).join(' ')).not.toMatch(/undefined|NaN/);
        expect(equationText(p)).not.toMatch(/\+ −|− −|(^|[^\d])1[a-z]|NaN/);
      }
    });

    it('quadratic: two solutions, whole or clearly rounded', () => {
      const all = problems.filter((p) => p.kind === 'quadratic');
      for (const p of all) {
        expect(p.a === 1).toBe(level === '3-kader');
        expect(p.a * p.square + p.b).toBe(p.c);
        const a = num(p.answer);
        for (const ok of [`-${a}\n${a}`, `${a} en −${a}`, `x = ${a} of x = −${a}`, `±${a}`]) {
          expect(checkEquation(p, ok).status).toBe('correct');
        }
        const mistake = (input: string) => {
          const r = checkEquation(p, input);
          return r.status === 'incorrect' ? r.mistake : r.status;
        };
        expect(mistake(a)).toBe('EQ_ONE_SOLUTION');
        expect(mistake(`-${a}\n`)).toBe('EQ_ONE_SOLUTION');
        expect(mistake(num(p.square / 2))).toBe('EQ_HALVED');
        expect(mistake(`${p.square}\n-${p.square}`)).toBe('EQ_NO_ROOT');
        if (!Number.isInteger(Math.sqrt(p.square))) expect(mistake(Math.sqrt(p.square).toFixed(5))).toBe('EQ_ROUNDING');
      }
      const whole = all.filter((p) => Number.isInteger(p.answer) && p.answer ** 2 === p.square).length;
      expect(Math.abs(whole - all.length / 2)).toBeLessThan(2);
    });

    it('break-even point: both coordinates, swapped or second wrong', () => {
      for (const p of problems) {
        if (p.kind !== 'breakEven') continue;
        const code = (input: string) => checkEquation(p, input);
        expect(code(`${p.secondCoordinate}\n${p.answer}`)).toEqual({ status: 'incorrect', mistake: 'EQ_SWAPPED' });
        expect(code(`${p.answer}\n${p.secondCoordinate + 1}`)).toEqual({ status: 'incorrect', mistake: 'EQ_SECOND_WRONG' });
        expect(code(`${p.answer}\n`)).toEqual({ status: 'unreadable' });
        for (const m of p.mistakes) {
          const r = code(`${m.value}\n${p.secondCoordinate}`);
          expect(r.status).toBe('incorrect');
          if (r.status === 'incorrect') expect(equationFeedback(p, r.mistake, nl)).toBeTruthy();
        }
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

  it('2nd year still asks only the first coordinate', () => {
    const p = generateBreakEven('2-mavo', createRng(3), 'gym');
    expect(checkEquation(p, String(p.answer)).status).toBe('correct');
    expect(checkEquation(p, String(p.secondCoordinate))).toEqual({ status: 'incorrect', mistake: 'EQ_SECOND_COORD' });
  });

  it('writes both solutions, and a second wrong solution of a linear equation is wrong', () => {
    const q = { ...generateQuadratic('3-kader', createRng(4), false), a: 1, b: -2, c: 10, square: 12, answer: 3.5 };
    expect(equationText(q)).toBe('x² − 2 = 10');
    expect(equationAnswerText(q, nl).replace(/\u00A0/g, ' ')).toBe('x ≈ 3,5 en x ≈ −3,5');
    const p = generateBalance('3-mavo', createRng(5));
    expect(checkEquation(p, `${p.answer}\n${-p.answer}`).status).toBe('incorrect');
    expect(readAnswers('5 en iets')).toBeNull();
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
