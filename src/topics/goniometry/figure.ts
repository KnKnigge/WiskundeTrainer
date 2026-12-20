/** Drawing of a goniometry exercise: given lengths, the angle and a "?" at what is asked. */
import { formatNumber } from '../../core/parse-number';
import { triangleFigure } from '../shared/triangle-figure';
import type { GonioProblem, SideRole } from './types';

/** Role of a side by its name, e.g. "BC" -> "O". */
export function roleOf(p: GonioProblem, side: string): SideRole {
  return (Object.keys(p.sides) as SideRole[]).find((r) => p.sides[r] === side)!;
}

/** Label at a side in the exercise: "6 cm", "?" or nothing. */
export function gonioSideLabel(p: GonioProblem, side: string): string {
  const role = roleOf(p, side);
  if (role === p.asked) return '?';
  if (p.given.includes(role)) return `${formatNumber(p.lengths[role])} ${p.unit}`;
  return '';
}

export function goniometryFigure(p: GonioProblem): SVGSVGElement {
  return triangleFigure({
    vertices: p.vertices,
    rightAngleAt: p.rightAngleAt,
    points: p.figure.points,
    label: (side) => gonioSideLabel(p, side),
    angle: { vertex: p.angleAt, label: p.asked ? `${formatNumber(p.angle, 0)}°` : '?' },
  }, `Driehoek ${p.vertices.join('')}`);
}
