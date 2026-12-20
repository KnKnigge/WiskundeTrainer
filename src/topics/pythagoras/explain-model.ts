/**
 * The numbers of the squares table (kwadratenschema) for one exercise.
 * Order of the rows is always RHZ, RHZ, LZ (CLAUDE.md, paragraph 13).
 */
import { roundTo } from '../../core/rounding';
import type { PythagorasProblem } from './types';

export type Role = 'RHZ' | 'LZ';

export interface TableRow {
  role: Role;
  side: string;
  /** Length of the side, or null for the unknown side. */
  length: number | null;
  /** Square of the length, or null for the unknown side. */
  square: number | null;
}

export interface ExplainModel {
  rows: [TableRow, TableRow, TableRow];
  /** LZ asked: add the squares. RHZ asked: subtract (LZ² − RHZ²). */
  operation: 'add' | 'subtract';
  /** The two numbers of the sum or difference, in the order they are written. */
  terms: [number, number];
  /** Result of the sum or difference: the square of the unknown side. */
  result: number;
  /** Role of the asked side. */
  askedRole: Role;
  /** True when the square root is a whole number or has one decimal (no rounding). */
  exactRoot: boolean;
}

/** Square of a length with at most one decimal, without floating-point noise. */
export function square(length: number): number {
  return roundTo(length * length, 2);
}

export function explainModel(problem: PythagorasProblem): ExplainModel {
  const [a, b, c] = problem.vertices;
  const r = problem.rightAngleAt;
  const sides = [a + b, b + c, a + c];
  const legs = sides.filter((s) => s.includes(r));
  const hypotenuse = sides.find((s) => !s.includes(r))!;

  const row = (side: string, role: Role): TableRow => {
    const given = problem.given.find((g) => g.side === side);
    const length = given ? given.length : null;
    return { role, side, length, square: length === null ? null : square(length) };
  };
  const rows: [TableRow, TableRow, TableRow] = [row(legs[0], 'RHZ'), row(legs[1], 'RHZ'), row(hypotenuse, 'LZ')];

  let terms: [number, number];
  let operation: 'add' | 'subtract';
  if (problem.askedIsHypotenuse) {
    operation = 'add';
    terms = [rows[0].square!, rows[1].square!];
  } else {
    operation = 'subtract';
    const knownLeg = rows[0].square ?? rows[1].square!;
    terms = [rows[2].square!, knownLeg];
  }
  const result = roundTo(operation === 'add' ? terms[0] + terms[1] : terms[0] - terms[1], 2);
  const root = Math.sqrt(result);

  return {
    rows,
    operation,
    terms,
    result,
    askedRole: problem.askedIsHypotenuse ? 'LZ' : 'RHZ',
    exactRoot: Math.abs(root * 10 - Math.round(root * 10)) < 1e-9,
  };
}
