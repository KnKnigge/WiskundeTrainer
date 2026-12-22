import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/random';
import { nl } from '../../i18n/nl';
import { checkEquation, readAnswer, readAnswers, readPoint } from './check';
import { chainMistakes } from './diagnose';
import { equationFeedback } from './feedback';
import { generateBalance, generateBreakEven, generateChain, generateClamp, generateDouble, generateEquation, generateQuadratic, generateRoot, PART_ROUND, partsOf } from './generator';
import { doubleWindow, graphWindow } from './graph';
import { apply, clampRoots, clampSolutions, clampValue, doubleValues, num } from './math';
import { doubleFormulas, equationAnswerText, equationPrompt, equationText } from './text';
import { readOperation } from './explain-frame';
import type { BalanceProblem, ChainStep, EqProblem } from './types';

const COUNT = 1000;

/** Does the answer make the equation true? */
function solves(p: EqProblem, x: number): boolean {
  if (p.kind === 'chain') return p.steps.reduce((v, s) => apply(s.op, s.n, v), x) === p.result;
  if (p.kind === 'quadratic') return Math.abs(Math.sqrt((p.c - p.b) / p.a) - Math.abs(x)) < 0.05;
  if (p.kind === 'clamp') return Math.abs(p.root - x) < 0.05 && Math.abs(p.a * p.root ** 2 + p.b * p.root - p.c) < 1e-6;
  if (p.kind === 'double') {
    const [y, line] = doubleValues(p, p.root);
    return Math.abs(p.root - x) <= 0.05 && Math.abs(y! - line) < 1e-4;
  }
  if (p.kind === 'root') return Math.sqrt(x + p.a) === p.b;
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

for (const level of ['3-kader', '3-mavo', '4-kader', '4-mavo'] as const) {
  describe(`Equations ${level}`, () => {
    const rng = createRng(20261222);
    const PARTS = partsOf(level);
    const problems = Array.from({ length: COUNT }, () => generateEquation(level, rng, { part: 'all' }));
    const right = (p: EqProblem) =>
      p.kind === 'quadratic' ? `${p.answer}\n-${p.answer}` : p.kind === 'breakEven' ? `${p.answer}\n${p.secondCoordinate}` : String(p.answer);

    it('mixes the parts evenly, and gives only the chosen part', () => {
      const partOf = (p: EqProblem) => (p.kind === 'root' ? 'clamp' : p.kind);
      for (const part of PARTS) {
        expect(problems.filter((p) => partOf(p) === part).length).toBeGreaterThan(COUNT / PARTS.length - 2);
        for (let i = 0; i < 20; i++) expect(partOf(generateEquation(level, rng, { part }))).toBe(part);
      }
    });

    it('has solvable exercises, and the right answer is accepted', () => {
      for (const p of problems) {
        expect(solves(p, p.answer)).toBe(true);
        expect(checkEquation(p, right(p)).status).toBe('correct');
        expect(equationPrompt(p, nl).join(' ')).not.toMatch(/undefined|NaN/);
        expect(equationText(p)).not.toMatch(/\+ −|− −|(^|[^\d,])1[a-z]|NaN/);
      }
    });

    it('quadratic: two solutions, whole or clearly rounded', () => {
      const all = problems.filter((p) => p.kind === 'quadratic');
      for (const p of all) {
        expect(p.a === 1).toBe(level.endsWith('kader'));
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
        const [x, y] = [p.answer, p.secondCoordinate];
        for (const ok of [`(${x},${y})`, `(${x} , ${y})`, `( ${x}, ${y} )`, `(${x} ,${y})`, `${x},${y}`, `(${x};${y})`, `(${x} ${y})`, `${x} en ${y}`, ` (${x},${y}`]) {
          expect(code(ok), ok).toEqual({ status: 'correct' });
        }
        expect(code(`(${y},${x})`)).toEqual({ status: 'incorrect', mistake: 'EQ_SWAPPED' });
        for (const bad of ['', '()', String(x), `(${x},)`, `(${x},${y},1)`]) expect(code(bad), bad).toEqual({ status: 'unreadable' });
        for (const m of p.mistakes) {
          const r = code(`${m.value}\n${p.secondCoordinate}`);
          expect(r.status).toBe('incorrect');
          if (r.status === 'incorrect') expect(equationFeedback(p, r.mistake, nl)).toBeTruthy();
        }
      }
    });
  });
}

describe('Equations: inklemmen and roots', () => {
  const mistake = (p: EqProblem, input: string) => {
    const r = checkEquation(p, input);
    if (r.status !== 'incorrect') return r.status;
    expect(equationFeedback(p, r.mistake, nl)).toBeTruthy();
    return r.mistake;
  };

  it('every round of one part has all its variants', () => {
    const variants: Record<string, ((p: EqProblem) => boolean)[]> = {
      clamp: [(p) => p.kind === 'root', (p) => p.kind === 'clamp' && !p.side, (p) => p.kind === 'clamp' && p.side === 'left', (p) => p.kind === 'clamp' && p.side === 'right'],
      quadratic: [true, false].map((whole) => (p: EqProblem) => p.kind === 'quadratic' && Number.isInteger(Math.sqrt(p.square)) === whole),
      chain: [['+', '×'], ['−', '×'], ['+', '÷'], ['−', '÷']].map(([a, b]) => (p: EqProblem) => p.kind === 'chain' && p.brackets && p.steps[0].op === a && p.steps[1].op === b),
      breakEven: ['bike', 'gym', 'taxi', 'party'].map((c) => (p: EqProblem) => p.kind === 'breakEven' && p.context === c),
      balance: [(p) => p.kind === 'balance' && p.answer < 0, (p) => p.kind === 'balance' && p.c > p.a, (p) => p.kind === 'balance' && p.c < 0],
    };
    variants.double = ['cubic', 'root', 'quadratic', 'story'].map((shape) => (p: EqProblem) => p.kind === 'double' && p.shape === shape);
    for (const part of partsOf('4-mavo')) {
      const rng = createRng(11);
      for (let round = 0; round < 100; round++) {
        const problems = Array.from({ length: PART_ROUND }, () => generateEquation('4-mavo', rng, { part }));
        for (const variant of variants[part]) expect(problems.some(variant)).toBe(true);
      }
    }
  });

  it('writes and reads the division sign', () => {
    const p = { ...generateChain('1-mavo', createRng(1), false), steps: [{ op: '÷', n: 4 }, { op: '+', n: 9 }] as [ChainStep, ChainStep], result: 12 };
    expect(equationText(p)).toBe('x ÷ 4 + 9 = 12');
    for (const typed of [': 4', '/4', '÷ 4']) expect(readOperation(typed)).toEqual({ op: '÷', n: 4, letter: '' });
  });

  it('inklemmen: closest outcome is the answer, and the mistakes are recognised', () => {
    const rng = createRng(12);
    for (let i = 0; i < COUNT; i++) {
      const side = ([null, 'left', 'right'] as const)[i % 3];
      const p = generateClamp('3-kader', rng, side);
      for (const [j, answer] of clampSolutions(p).entries()) {
        const candidates = [-0.2, -0.1, 0, 0.1, 0.2].map((d) => Math.round((answer + d) * 10) / 10);
        const best = candidates.reduce((m, x) => (Math.abs(clampValue(p, x) - p.c) < Math.abs(clampValue(p, m) - p.c) ? x : m));
        expect(best).toBe(answer);
        const asked = side === null || (side === 'left' ? 0 : 1) === j;
        expect(mistake(p, num(answer))).toBe(asked ? 'correct' : 'EQ_OTHER_SIDE');
        if (!asked) continue;
        const root = clampRoots(p)[j];
        expect(mistake(p, num(Math.floor(root)))).toBe('EQ_WHOLE');
        expect(mistake(p, num(Math.ceil(root)))).toBe('EQ_WHOLE');
        expect(mistake(p, (answer + 0.1).toFixed(1))).toBe('EQ_TENTH');
        expect(mistake(p, (answer - 0.1).toFixed(1))).toBe('EQ_TENTH');
        expect(mistake(p, root.toFixed(6))).toBe('EQ_ROUNDING');
      }
      // The graph shows both points of intersection and the line y = c.
      const w = graphWindow(p);
      const [left, right] = clampRoots(p);
      expect(w.xMin <= left && right <= w.xMax && w.yMax > p.c && w.yMin <= 0).toBe(true);
    }
  });

  it('double table: smallest difference is the answer, mistakes recognised, graph shows the intersections', () => {
    const rng = createRng(14);
    const all = Array.from({ length: COUNT }, () => generateEquation('4-kader', rng, { part: 'double' }));
    for (const p of all) {
      // Always with the graphs, so with two intersections one side is asked.
      expect(p.kind === 'double' && (p.side !== null) === (p.roots.length === 2)).toBe(true);
      if (p.kind !== 'double') throw new Error('wrong part');
      const w = doubleWindow(p);
      for (const root of p.roots) {
        const answer = Math.sign(root) * (Math.round(Math.abs(root) * 10) / 10);
        const difference = (x: number) => {
          const [y, line] = doubleValues(p, Math.round(x * 10) / 10);
          return Math.abs(Number(y!.toFixed(2)) - Number(line.toFixed(2)));
        };
        expect(difference(answer)).toBeLessThan(Math.min(difference(answer - 0.1), difference(answer + 0.1)));
        const y = doubleValues(p, root)[1];
        expect(w.xMin < root && root < w.xMax && w.yMin < y && y < w.yMax).toBe(true);
        const asked = !p.side || root === p.root;
        expect(mistake(p, num(answer))).toBe(asked ? 'correct' : 'EQ_OTHER_SIDE');
        if (!asked) continue;
        expect(mistake(p, (answer + 0.1).toFixed(1))).toBe('EQ_TENTH');
        expect(mistake(p, (answer - 0.1).toFixed(1))).toBe('EQ_TENTH');
        expect(mistake(p, String(Math.floor(root)))).toBe('EQ_WHOLE');
      }
    }
  });

  it('writes the formulas like the book', () => {
    const p = generateDouble('4-mavo', createRng(1), 'cubic');
    expect(doubleFormulas({ ...p, a: 0.5, m: 0.5, n: -2 })).toEqual(['y = 0,5x³', 'y = 0,5x − 2']);
    expect(doubleFormulas({ ...p, shape: 'root', a: 2, m: -1, n: 3 })).toEqual(['y = √(x + 2)', 'y = 3 − x']);
    expect(doubleFormulas({ ...p, shape: 'story', letter: 'p', output: 'b', a: 0.2, b: 0.4, m: 5, n: 20 }))
      .toEqual(['b = p × (0,2p + 0,4)', 'b = 5p + 20']);
  });

  it('roots: whole numbers, and a root again is recognised', () => {
    const rng = createRng(13);
    for (let i = 0; i < COUNT; i++) {
      const p = generateRoot('3-mavo', rng);
      expect(Number.isInteger(p.answer) && p.answer > 0).toBe(true);
      expect(mistake(p, String(p.answer))).toBe('correct');
      expect(mistake(p, num(Math.sqrt(p.b) - p.a))).toBe('EQ_ROOT_AGAIN');
      expect(mistake(p, (Math.sqrt(p.b) - p.a).toFixed(2))).toBe('EQ_ROOT_AGAIN');
    }
  });

  it('writes the exercises', () => {
    const p = { ...generateClamp('3-mavo', createRng(1), 'left'), a: 1, b: -1, c: 50 };
    expect(equationText(p)).toBe('x² − x = 50');
    expect(equationText({ ...generateRoot('3-mavo', createRng(1)), a: 5, b: 4 })).toBe('√(x + 5) = 4');
  });
});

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

  it('reads two solutions in one field, but no sums or fractions', () => {
    for (const text of ['8,4, −8,4', '8,4,-8,4', '8,4 -8,4', '8,4 / -8,4', '8,4 & -8,4', 'x=8,4, x=-8,4', '±8,4']) {
      expect(readAnswers(text)?.map((v) => v.value), text).toEqual([8.4, -8.4]);
    }
    expect(readAnswers('6, 5')?.map((v) => v.value)).toEqual([6.5]);
    for (const text of ['5 - 3', '1/2', '3 + 5']) expect(readAnswers(text), text).toBeNull();
  });

  it('a negative letter on the right gets its own tip: add, do not take away', () => {
    const p = { ...generateEquation('2-mavo', createRng(1)), kind: 'balance', letter: 'p', a: 4, b: 25, c: -5, d: -20 } as BalanceProblem;
    expect(equationFeedback(p, 'EQ_ADDED_X', nl)).toBe('Let op: rechts staat −5p. Dat krijg je op 0 door aan beide kanten 5p op te tellen.');
    expect(equationFeedback({ ...p, c: 5 }, 'EQ_ADDED_X', nl)).toContain('Je telt ze niet op');
  });

  it('reads a point, also with decimals', () => {
    expect(readPoint('(2,5 ; 32)')).toEqual(['2,5', '32']);
    expect(readPoint('(2,5, 32)')).toEqual(['2,5', '32']);
    expect(readPoint('(2.5,32)')).toEqual(['2.5', '32']);
    expect(readPoint('(−2,−32)')).toEqual(['−2', '−32']);
    expect(readPoint('t = 2, K = 32')).toEqual(['t = 2', 'K = 32']);
    expect(readPoint('(2,x)')).toBeNull();
  });

  it('reads answers with a real minus sign', () => {
    expect(readAnswer('−4')).toBe(-4);
    expect(readAnswer('p = −4')).toBe(-4);
    expect(readAnswer('−4 = p')).toBe(-4);
    expect(readAnswer('4 uur')).toBe(4);
    expect(readAnswer('x')).toBeNull();
  });

  it('recognises the examples of the teacher', () => {
    // 3x + 5 = 20: (20 ÷ 3) − 5 is the wrong order; 20 − 5 = 15 only the first step.
    const p = generateChain('1-mavo', createRng(1), false);
    const example: EqProblem = { ...p, steps: [{ op: '×', n: 3 }, { op: '+', n: 5 }], brackets: false, result: 20, answer: 5 };
    example.mistakes = chainMistakes(example.steps, false, 20);
    expect(checkEquation(example, '1,67')).toEqual({ status: 'incorrect', mistake: 'EQ_ORDER' });
    expect(checkEquation(example, '15')).toEqual({ status: 'incorrect', mistake: 'EQ_FIRST_STEP' });
    expect(checkEquation(example, '8,33')).toEqual({ status: 'incorrect', mistake: 'EQ_NOT_INVERTED' });
  });
});
