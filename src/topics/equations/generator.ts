import { trackOf, yearOf, type LevelId } from '../../core/levels';
import { mistakesDistinct } from '../../core/mistake-match';
import type { Rng } from '../../core/random';
import { roundTo } from '../../core/rounding';
import type { TopicChoices } from '../../core/topic';
import { balanceMistakes, chainMistakes, quadraticMistakes, rootMistakes } from './diagnose';
import { graphWindow } from './graph';
import { apply, clampRoots, clampValue, doubleValues, solveChain } from './math';
import type { BalanceProblem, ChainProblem, ChainStep, ClampProblem, ContextId, DoubleProblem, EqPart, EqProblem, Op, QuadraticProblem, RootProblem, StoryId } from './types';

const MAX_ATTEMPTS = 1000;

/** 1st year: arrow chain; 2nd year: balance method and break-even point. */
export const CHAIN_LEVELS: LevelId[] = ['1-kader', '1-mavo'];
export const BALANCE_LEVELS: LevelId[] = ['2-kader', '2-mavo'];
/** 3rd and 4th year: the student chooses a part, or everything mixed. */
export const PART_LEVELS: LevelId[] = ['3-kader', '3-mavo', '4-kader', '4-mavo'];
const THIRD_YEAR_PARTS: EqPart[] = ['balance', 'breakEven', 'chain', 'quadratic', 'clamp'];
/** The parts of a level: the 4th year has the double table as well. */
export const partsOf = (level: LevelId): EqPart[] => (yearOf(level) === 4 ? [...THIRD_YEAR_PARTS, 'double'] : THIRD_YEAR_PARTS);

/**
 * Exercises before the evaluation when one part is chosen (everything mixed:
 * 10). The bags below have the same size, so all variants of a part come by in
 * every round.
 */
export const PART_ROUND = 5;
/** Inklemmen: graphs with about 70% of the a·x² + b·x exercises, and root equations. */
const CLAMP_ROUND = ['graph', 'graph', 'graph', 'bare', 'root'] as const;
const BALANCE_ROUND: ((p: BalanceProblem) => boolean)[] = [
  (p) => p.answer < 0,
  (p) => p.c > p.a,
  (p) => p.c < 0,
  () => true,
  () => true,
];
/** Double table: every shape in each round; the graphs with 3 or 4 of the 5 exercises, so 70%. */
const SHAPES: DoubleProblem['shape'][] = ['cubic', 'root', 'quadratic', 'story'];
const STORY_IDS: StoryId[] = ['candles', 'bracelets', 'shirts'];
/** Arrow chain with brackets: + or − between the brackets, × or ÷ outside. */
const CHAIN_ROUND: [Op, Op][] = [['+', '×'], ['−', '×'], ['+', '÷'], ['−', '÷']];

/** Letters of the balance method change, like in the book. */
const LETTERS = ['x', 'a', 'p', 'x', 'n', 'b', 'x', 't'];

/**
 * Break-even stories: two formulas output = slope · input + start. Numbers
 * chosen to fit the story (e.g. a few euros per hour for a bike).
 */
const CONTEXTS: Record<ContextId, { input: string; output: string; slope: [number, number]; start: [number, number]; answer: [number, number] }> = {
  bike: { input: 't', output: 'K', slope: [2, 9], start: [1, 40], answer: [2, 10] },
  gym: { input: 'b', output: 'K', slope: [2, 9], start: [5, 50], answer: [3, 15] },
  taxi: { input: 'a', output: 'K', slope: [1, 6], start: [2, 30], answer: [3, 20] },
  party: { input: 'p', output: 'K', slope: [8, 20], start: [20, 300], answer: [10, 40] },
};
const CONTEXT_IDS = Object.keys(CONTEXTS) as ContextId[];

/** "Bags" for an even spread, one set per random generator (see goniometry). */
const bags = new WeakMap<Rng, Map<string, unknown[]>>();
function draw<T>(rng: Rng, key: string, items: readonly T[] | (() => T[])): T {
  let perRng = bags.get(rng);
  if (!perRng) bags.set(rng, (perRng = new Map()));
  let bag = perRng.get(key) as T[] | undefined;
  if (!bag || bag.length === 0) {
    bag = [...(typeof items === 'function' ? items() : items)];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    perRng.set(key, bag);
  }
  return bag.pop() as T;
}

export function generateEquation(level: LevelId, rng: Rng, choices: TopicChoices = {}): EqProblem {
  if (CHAIN_LEVELS.includes(level)) return generateChain(level, rng, draw(rng, 'brackets', [false, false, true]));
  if (BALANCE_LEVELS.includes(level)) {
    // Everything mixed (decision of the teacher): per four, two of each.
    const kind = draw(rng, 'kind', ['balance', 'balance', 'breakEven', 'breakEven'] as const);
    return kind === 'balance' ? generateBalance(level, rng) : generateBreakEven(level, rng, draw(rng, 'context', CONTEXT_IDS));
  }
  if (PART_LEVELS.includes(level)) {
    const parts = partsOf(level);
    const part = parts.find((p) => p === choices.part) ?? draw(rng, 'part', parts);
    if (part === 'balance') return until(() => generateBalance(level, rng), draw(rng, 'balance', BALANCE_ROUND));
    if (part === 'breakEven') return generateBreakEven(level, rng, draw(rng, 'context', [...CONTEXT_IDS, rng.pick(CONTEXT_IDS)]), true);
    // The same exercises with brackets as in the 1st year.
    if (part === 'chain') {
      const [first, second] = draw(rng, 'chain', [...CHAIN_ROUND, rng.pick(CHAIN_ROUND)]);
      return until(() => generateChain(level, rng, true), (p) => p.steps[0].op === first && p.steps[1].op === second);
    }
    if (part === 'double') {
      const shape = draw(rng, 'shape', [...SHAPES, rng.pick(SHAPES)]);
      const graph = draw(rng, 'doubleGraph', () => [true, true, true, false, draw(rng, 'extraGraph', [true, false])]);
      return generateDouble(level, rng, shape, graph);
    }
    if (part === 'clamp') {
      const variant = draw(rng, 'clamp', CLAMP_ROUND);
      if (variant === 'root') return generateRoot(level, rng);
      return generateClamp(level, rng, variant === 'graph' ? draw(rng, 'side', ['left', 'right'] as const) : null);
    }
    return generateQuadratic(level, rng, draw(rng, 'whole', [true, false]));
  }
  throw new Error(`Equations are not offered at level ${level}`);
}

/** Generate until the exercise is of the wanted variant. */
function until<P>(generate: () => P, wanted: (p: P) => boolean): P {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const p = generate();
    if (wanted(p)) return p;
  }
  throw new Error('Could not generate the wanted variant');
}

/**
 * 1st year: two operations, whole positive answer, everything stays whole and
 * positive along the way. Without brackets: × or : first, then + or −. With
 * brackets: + or − first (3(x + 5) = 24, (x − 2) ÷ 4 = 3).
 */
export function generateChain(level: LevelId, rng: Rng, brackets: boolean): ChainProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const timesOrDivide: ChainStep = { op: rng.pick(['×', '÷'] as const), n: rng.int(2, 9) };
    const plusOrMinus: ChainStep = { op: rng.pick(['+', '−'] as const), n: rng.int(1, 20) };
    const steps: [ChainStep, ChainStep] = brackets ? [plusOrMinus, timesOrDivide] : [timesOrDivide, plusOrMinus];
    // Dividing first: x is a multiple of the divisor.
    const x = rng.int(1, 15) * (steps[0].op === '÷' ? steps[0].n : 1);
    let value = x;
    let ok = true;
    for (const s of steps) {
      value = apply(s.op, s.n, value);
      if (!Number.isInteger(value) || value <= 0) ok = false;
    }
    if (!ok || value > 200) continue;
    if (solveChain(steps, value) !== x) continue;
    const mistakes = chainMistakes(steps, brackets, value);
    if (!mistakesDistinct(mistakes, x, 0)) continue;
    return { topic: 'equations', kind: 'chain', level, letter: 'x', steps, brackets, result: value, answer: x, mistakes };
  }
  throw new Error('Could not generate an arrow chain equation');
}

/**
 * 2nd year: a·x + b = c·x + d with a whole solution, sometimes negative.
 * Sometimes more letters on the right (4x + 9 = 6x − 5) or a negative
 * number of letters on the right (3p + 8 = −2p − 12).
 */
export function generateBalance(level: LevelId, rng: Rng): BalanceProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const letter = rng.pick(LETTERS);
    const a = rng.int(1, 9);
    const c = rng.chance(0.2) ? -rng.int(1, 5) : rng.int(1, 9);
    const k = a - c;
    // Dividing by 1 is no step: at least 2 letters remain.
    if (Math.abs(k) < 2) continue;
    const x = rng.chance(0.25) ? -rng.int(1, 9) : rng.int(2, 12);
    const b = rng.chance(0.25) ? -rng.int(1, 20) : rng.int(1, 30);
    const d = b + k * x;
    if (d === 0 || Math.abs(d) > 60) continue;
    const mistakes = balanceMistakes({ a, b, c, d, kind: 'balance' });
    if (!mistakesDistinct(mistakes, x, 0)) continue;
    return { topic: 'equations', kind: 'balance', level, letter, a, b, c, d, answer: x, context: null, output: '', secondCoordinate: 0, bothCoordinates: false, mistakes };
  }
  throw new Error('Could not generate a balance equation');
}

/**
 * The break-even point of two formulas in a story. 2nd year: only the first
 * coordinate; 3rd year (`both`): the first and the second.
 */
export function generateBreakEven(level: LevelId, rng: Rng, context: ContextId, both = false): BalanceProblem {
  const ctx = CONTEXTS[context];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const a = rng.int(...ctx.slope);
    const c = rng.int(...ctx.slope);
    const k = a - c;
    if (Math.abs(k) < 2) continue;
    const x = rng.int(...ctx.answer);
    const b = rng.int(...ctx.start);
    const d = b + k * x;
    if (d < ctx.start[0] || d > ctx.start[1]) continue;
    const y = a * x + b;
    const mistakes = balanceMistakes({ a, b, c, d, kind: 'breakEven', secondCoordinate: both ? undefined : y });
    // Swapped coordinates must be recognisable.
    if (both && y === x) continue;
    if (!mistakesDistinct(mistakes, x, 0)) continue;
    return {
      topic: 'equations', kind: 'breakEven', level, letter: ctx.input, a, b, c, d, answer: x,
      context, output: ctx.output, secondCoordinate: y, bothCoordinates: both, mistakes,
    };
  }
  throw new Error('Could not generate a break-even exercise');
}

/**
 * 3rd year: a·x² + b = c. 3 Kader: x² + a = b; 3 Mavo: a number in front of
 * x². Half of the answers are whole, half are rounded to one decimal.
 */
export function generateQuadratic(level: LevelId, rng: Rng, whole: boolean): QuadraticProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const a = trackOf(level) === 'mavo' ? rng.int(2, 6) : 1;
    const square = whole ? rng.int(2, 12) ** 2 : rng.int(5, 150);
    const root = Math.sqrt(square);
    // Rounded answers look rounded: not √145 ≈ 12,0.
    if (!whole && Number.isInteger(roundTo(root, 1))) continue;
    const b = rng.chance(0.4) ? -rng.int(1, 30) : rng.int(1, 40);
    const c = a * square + b;
    if (c <= 0 || c > 500) continue;
    const answer = roundTo(root, 1);
    const mistakes = quadraticMistakes(square);
    // x² = 4: halving gives the right answer.
    if (!mistakesDistinct(mistakes, answer, 1)) continue;
    return { topic: 'equations', kind: 'quadratic', level, letter: 'x', a, b, c, square, answer, mistakes };
  }
  throw new Error('Could not generate a quadratic equation');
}

/**
 * 3rd year: a·x² + b·x = c, to one decimal. The x with the outcome closest to
 * c (how the student decides) is always the correctly rounded solution too.
 */
export function generateClamp(level: LevelId, rng: Rng, side: ClampProblem['side']): ClampProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const a = rng.int(1, 4);
    const b = rng.int(1, 9) * (rng.chance(0.35) ? -1 : 1);
    const c = rng.int(5, 120);
    const roots = clampRoots({ a, b, c });
    if (!roots.every((root) => isClear({ a, b, c }, root))) continue;
    const { xMin, xMax } = graphWindow({ a, b, c });
    if (xMax - xMin > 14) continue;
    const root = side === 'left' ? roots[0] : roots[1];
    return { topic: 'equations', kind: 'clamp', level, letter: 'x', a, b, c, side, root, answer: roundTo(root, 1), mistakes: [] };
  }
  throw new Error('Could not generate an exercise for inklemmen');
}

/** Not whole, not exact, and the outcome at the answer is clearly the closest one. */
function isClear(p: { a: number; b: number; c: number }, root: number): boolean {
  const answer = roundTo(root, 1);
  if (Math.abs(root) < 1 || Number.isInteger(answer)) return false;
  const distance = (x: number) => Math.abs(clampValue(p, roundTo(x, 1)) - p.c);
  const own = distance(answer);
  return own > 0.001 && [answer - 0.1, answer + 0.1].every((x) => distance(x) > own + 0.05);
}

/** 3rd year: √(x + a) = b with whole numbers, so the solution is whole too. */
export function generateRoot(level: LevelId, rng: Rng): RootProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const a = rng.int(1, 20) * (rng.chance(0.4) ? -1 : 1);
    const b = rng.int(2, 10);
    const x = b * b - a;
    if (x <= 0) continue;
    const mistakes = rootMistakes(a, b);
    if (!mistakesDistinct(mistakes, x, 0)) continue;
    return { topic: 'equations', kind: 'root', level, letter: 'x', a, b, answer: x, mistakes };
  }
  throw new Error('Could not generate a root equation');
}

/** Search area for the points of intersection, per shape. */
const DOMAIN: Record<DoubleProblem['shape'], [number, number]> = {
  cubic: [-8, 8], root: [-9, 30], quadratic: [-12, 12], story: [0, 60],
};

/** 4th year: two formulas, the first coordinate of their point of intersection to one decimal. */
export function generateDouble(level: LevelId, rng: Rng, shape: DoubleProblem['shape'], graph: boolean): DoubleProblem {
  const story = shape === 'story' ? draw(rng, 'story', STORY_IDS) : null;
  const side = shape === 'quadratic' && graph ? draw(rng, 'doubleSide', ['left', 'right'] as const) : null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const f = { shape, ...doubleNumbers(shape, rng) };
    if (f.n === 0 || f.m === 0) continue;
    // A parabola and a line through the same height at x = 0 would meet there.
    const roots = findRoots((x) => { const [y, line] = doubleValues(f, x); return y === null ? null : y - line; }, ...DOMAIN[shape]);
    if (roots.length !== (shape === 'quadratic' ? 2 : 1)) continue;
    if (!roots.every((root) => isClearDouble(f, root))) continue;
    // The curves only touching almost: hard to see in the graph.
    if (shape === 'cubic' && f.m > 0 && 27 * f.n ** 2 * f.a < 8 * f.m ** 3) continue;
    if (roots.some((x) => Math.abs(doubleValues(f, x)[1]) > (story ? 300 : 40))) continue;
    if (shape === 'quadratic' && !(roots[0] < 0 && roots[1] > 0 && roots[1] - roots[0] < 10)) continue;
    if (story && (roots[0] < 5 || roots[0] > 35)) continue;
    const root = side === 'left' ? roots[0] : roots[roots.length - 1];
    return {
      topic: 'equations', kind: 'double', level, ...f, letter: story ? 'p' : 'x', output: story ? 'b' : 'y',
      graph, side, story, roots, root, answer: roundTo(root, 1), mistakes: [],
    };
  }
  throw new Error('Could not generate an exercise with a double table');
}

function doubleNumbers(shape: DoubleProblem['shape'], rng: Rng): Pick<DoubleProblem, 'a' | 'b' | 'm' | 'n'> {
  const sign = () => (rng.chance(0.5) ? 1 : -1);
  switch (shape) {
    case 'cubic':
      return { a: rng.pick([0.5, 1, 1.5, 2]), b: 0, m: rng.pick([0.5, 1, 2, 3]) * sign(), n: rng.int(1, 10) * sign() };
    case 'root':
      return { a: rng.int(1, 8), b: 0, m: -rng.pick([0.5, 1, 1, 2]), n: rng.int(1, 9) };
    case 'quadratic':
      return { a: rng.pick([0.5, 1, 2, 3]), b: rng.int(1, 6) * sign(), m: rng.pick([0.5, 1, 2, 3]) * sign(), n: rng.int(2, 15) };
    case 'story':
      return { a: rng.pick([0.1, 0.2, 0.3, 0.4, 0.5]), b: rng.int(2, 15) / 10, m: rng.int(2, 8), n: rng.int(2, 12) * 5 };
  }
}

/** All zeros of `d` between lo and hi (d may be null where it does not exist). */
function findRoots(d: (x: number) => number | null, lo: number, hi: number): number[] {
  const roots: number[] = [];
  const step = 0.0501;
  for (let x = lo; x < hi; x += step) {
    let [left, right] = [x, x + step];
    const [start, end] = [d(left), d(right)];
    if (start === null || end === null || start * end > 0) continue;
    for (let i = 0; i < 60; i++) {
      const middle = (left + right) / 2;
      if (d(middle)! * start > 0) left = middle;
      else right = middle;
    }
    roots.push((left + right) / 2);
  }
  return roots;
}

/** Like isClear: the smallest difference in the table, also when rounded to two decimals, is at the answer. */
function isClearDouble(p: Pick<DoubleProblem, 'shape' | 'a' | 'b' | 'm' | 'n'>, root: number): boolean {
  const answer = roundTo(root, 1);
  if (Math.abs(root) < 0.8 || Number.isInteger(answer)) return false;
  const difference = (x: number) => {
    const [y, line] = doubleValues(p, roundTo(x, 1));
    return y === null ? null : Math.abs(roundTo(y, 2) - roundTo(line, 2));
  };
  const [before, own, after] = [answer - 0.1, answer, answer + 0.1].map(difference);
  return before !== null && own !== null && after !== null && own > 0.001 && before > own + 0.015 && after > own + 0.015;
}
