/**
 * Exercises for Havo with two lines y = a·x + b and y = c·x + d (decisions of
 * the teacher): the point of intersection, the same after rewriting the
 * formulas to "y = ...", and linear inequalities. Coordinates are whole
 * numbers or have one decimal; rounding is never needed.
 */
import { draw } from '../../core/bag';
import type { LevelId } from '../../core/levels';
import { mistakesDistinct } from '../../core/mistake-match';
import type { Rng } from '../../core/random';
import { isExactAt, nearlyEqual, roundTo } from '../../core/rounding';
import { balanceMistakes } from './diagnose';
import type { EqMistake, LineSource, LinearProblem, Relation } from './types';

const MAX_ATTEMPTS = 20000;

export const RELATIONS: Relation[] = ['<', '>', '≤', '≥'];

/** Every round of 5 has whole, negative and half coordinates and a formula with fractions. */
const LINE_ROUND = ['whole', 'whole', 'negative', 'half', 'fraction'] as const;
type LineVariant = (typeof LINE_ROUND)[number];

/**
 * How a formula is given: p·x + y = r, p·x − y = r, p·x + q·y = r, already
 * as "y = 18 − x", or with a fraction in front of x. Pairs per round of 5.
 */
type Shape = 'plus' | 'minus' | 'divide' | 'solved' | 'fraction';
const REWRITE_ROUND: [Shape, Shape][] = [
  ['minus', 'divide'],
  ['plus', 'solved'],
  ['minus', 'plus'],
  ['divide', 'solved'],
  ['fraction', 'minus'],
];

type Lines = Pick<LinearProblem, 'a' | 'b' | 'c' | 'd'>;

/** The mistakes of the balance method; with 1x left over there is nothing to divide. */
function lineMistakes(p: Lines, secondCoordinate?: number): EqMistake[] {
  const all = balanceMistakes({ ...p, kind: 'breakEven', secondCoordinate });
  return p.a - p.c === 1 ? all.filter((m) => m.code !== 'EQ_DIVIDE') : all;
}

const intersection = (p: Lines) => (p.d - p.b) / (p.a - p.c);

const nonZero = (rng: Rng, min: number, max: number) => {
  let n: number;
  do n = rng.int(min, max);
  while (n === 0);
  return n;
};

/** Checks that hold for every pair of lines. */
function finish(
  p: Lines,
  base: Pick<LinearProblem, 'kind' | 'level' | 'relation' | 'sources' | 'fractions'>,
  extra: EqMistake[] = [],
): LinearProblem | null {
  if ([p.a, p.b, p.c, p.d].some((n) => n === 0) || p.a === p.c) return null;
  const answer = roundTo(intersection(p), 6);
  const y = roundTo(p.a * answer + p.b, 6);
  if (answer === 0 || answer === y || Math.abs(answer) > 12 || Math.abs(y) > 40) return null;
  if (!isExactAt(answer, 1) || !isExactAt(y, 1)) return null;
  const mistakes = [...extra, ...lineMistakes(p, base.kind === 'inequality' ? y : undefined)];
  if (!mistakesDistinct(mistakes, answer, 1)) return null;
  return { topic: 'equations', letter: 'x', output: 'y', ...base, ...p, answer, secondCoordinate: y, mistakes };
}

export function generateLines(level: LevelId, rng: Rng, kind: 'intersection' | 'inequality', variant: LineVariant = draw(rng, `${kind}-lines`, LINE_ROUND)): LinearProblem {
  const relation = kind === 'inequality' ? draw(rng, 'relation', RELATIONS) : null;
  const fractions = variant === 'fraction';
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const slope = () => (fractions && rng.chance(0.6) ? rng.pick([0.25, 0.5, 0.75, 1.5, -0.5]) : nonZero(rng, -5, 8));
    const start = () => (fractions && rng.chance(0.3) ? nonZero(rng, -5, 9) + 0.5 : nonZero(rng, -12, 20));
    const p = { a: slope(), b: start(), c: slope(), d: start() };
    const k = p.a - p.c;
    // Easy to divide by, and in the graph clearly different lines.
    if (!isExactAt(k * 2, 0) || Math.abs(k) < (kind === 'inequality' ? 1 : 0.5)) continue;
    if (fractions === [p.a, p.b, p.c, p.d].every(Number.isInteger)) continue;
    const x = intersection(p);
    if (variant === 'negative' && x >= 0) continue;
    if (variant === 'whole' && x <= 0) continue;
    if (!fractions && Number.isInteger(x) !== (variant !== 'half')) continue;
    if (!isExactAt(x * 2, 0)) continue;
    const problem = finish(p, { kind, level, relation, sources: null, fractions });
    if (problem) return problem;
  }
  throw new Error('Could not generate two lines');
}

/** The formula y = m·x + n that belongs to p·x + q·y = r. */
export const solveForY = (s: LineSource) => ({ m: roundTo(-s.p / s.q, 6), n: roundTo(s.r / s.q, 6) });

function makeLine(rng: Rng, shape: Shape): { source: LineSource | null; m: number; n: number } {
  if (shape === 'solved') return { source: null, m: nonZero(rng, -5, 5), n: nonZero(rng, -10, 20) };
  const q = { plus: 1, minus: -1, fraction: 1, divide: rng.pick([2, 2, 4, 5, 5, -2]) }[shape];
  const p = shape === 'fraction' ? rng.pick([0.5, 1.5, -0.5, -1.5]) : nonZero(rng, -6, 8);
  const source = { p, q, r: nonZero(rng, -20, 30) };
  return { source, ...solveForY(source) };
}

/** Mistakes while rewriting: the minus of −y forgotten, or only the letters divided. */
function rewriteMistakes(lines: ReturnType<typeof makeLine>[]): EqMistake[] {
  const mistakes: EqMistake[] = [];
  lines.forEach((line, i) => {
    const { source } = line;
    if (!source) return;
    const other = lines[1 - i];
    const add = (code: EqMistake['code'], m: number, n: number) => {
      if (!nearlyEqual(m, other.m)) mistakes.push({ code, value: (other.n - n) / (m - other.m) });
    };
    if (source.q < 0) add('EQ_MINUS_Y', -line.m, -line.n);
    if (Math.abs(source.q) > 1) add('EQ_PARTLY_DIVIDED', line.m, source.r);
  });
  return mistakes;
}

export function generateRewrite(level: LevelId, rng: Rng, shapes: [Shape, Shape] = draw(rng, 'rewrite', REWRITE_ROUND)): LinearProblem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const lines = shapes.map((shape) => makeLine(rng, shape));
    const [first, second] = lines;
    // 2x + 4y = 6 can be made simpler first; and the slopes stay readable.
    if (lines.some(({ source: s, m, n }) => !isExactAt(m, 1) || !isExactAt(n, 1) || (s && Math.abs(s.q) > 1 && Number.isInteger(m) && Number.isInteger(n) && rng.chance(0.5)))) continue;
    if (Math.abs(first.m - second.m) < 0.5) continue;
    const p = { a: first.m, b: first.n, c: second.m, d: second.n };
    if (!isExactAt(intersection(p) * 2, 0)) continue;
    const problem = finish(
      p,
      { kind: 'rewrite', level, relation: null, sources: [first.source, second.source], fractions: shapes.includes('fraction') },
      rewriteMistakes(lines),
    );
    if (problem) return problem;
  }
  throw new Error('Could not generate formulas to rewrite');
}

/** The relation of the solution: 2x + 2 < x + 10 gives x < 8, but 2x + 2 < 5x − 1 gives x > 1. */
export function solutionRelation(p: LinearProblem): Relation {
  return p.a > p.c ? p.relation! : flip(p.relation!);
}

/** The same relation read from right to left. */
export const flip = (r: Relation): Relation => ({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' } as const)[r];
/** With or without "or equal": < and ≤, > and ≥. */
export const isLess = (r: Relation) => r === '<' || r === '≤';

/** Read "x < 8", "8 > x", "x <= 8". Null when the sign or the number is missing. */
export function readInequality(input: string): { relation: Relation; value: string } | null {
  const text = input.replace(/<\s*=|=\s*</, '≤').replace(/>\s*=|=\s*>/, '≥');
  const match = text.match(/^([^<>≤≥]*)([<>≤≥])([^<>≤≥]*)$/);
  if (!match) return null;
  const [, left, sign, right] = match;
  const isLetter = (s: string) => /^\s*x?\s*$/i.test(s);
  if (isLetter(left)) return { relation: sign as Relation, value: right };
  if (/^\s*x\s*$/i.test(right)) return { relation: flip(sign as Relation), value: left };
  return null;
}
