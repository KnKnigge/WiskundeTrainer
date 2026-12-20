/**
 * Drawing of a Pythagoras exercise: the given lengths and a "?" at the asked
 * side (see ../shared/triangle-figure.ts for the drawing itself).
 */
import { formatNumber } from '../../core/parse-number';
import { triangleFigure } from '../shared/triangle-figure';
import type { PythagorasProblem } from './types';

export { makeSidesTappable, markSide, setSideLabel } from '../shared/triangle-figure';

/** The label text shown at a side in the exercise: "6 cm" or "?". */
export function sideLengthLabel(problem: PythagorasProblem, side: string): string {
  if (side === problem.asked) return '?';
  const given = problem.given.find((g) => g.side === side)!;
  return `${formatNumber(given.length)} ${problem.unit}`;
}

export function pythagorasFigure(problem: PythagorasProblem, ariaLabel: string): SVGSVGElement {
  return triangleFigure({
    vertices: problem.vertices,
    rightAngleAt: problem.rightAngleAt,
    points: problem.figure.points,
    label: (side) => sideLengthLabel(problem, side),
  }, ariaLabel);
}
