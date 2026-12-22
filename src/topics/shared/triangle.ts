/**
 * Right triangles shared by the topics (Pythagoras, goniometry): vertex
 * names, side names and coordinates for the drawing.
 */
import type { Rng } from '../../core/random';

export interface Point {
  x: number;
  y: number;
}

/** Coordinates of the vertices (in cm, rotated/mirrored) for the drawing. */
export interface TriangleLayout {
  points: Record<string, Point>;
  rotationDeg: number;
  mirrored: boolean;
}

/** Vertex names used for the triangles. */
export const VERTEX_SETS: [string, string, string][] = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['K', 'L', 'M'],
  ['P', 'Q', 'R'],
  ['S', 'T', 'U'],
  ['X', 'Y', 'Z'],
];

/** Side name with the letters in triangle order, e.g. "PQ", "QR", "PR". */
export function sideName(vertices: readonly string[], i: number, j: number): string {
  return i < j ? vertices[i] + vertices[j] : vertices[j] + vertices[i];
}

/**
 * Coordinates for drawing: right angle at the origin, legs along the axes,
 * then optionally mirrored and rotated, and shifted so all coordinates are >= 0.
 */
export function makeFigure(
  rng: Rng,
  vertices: readonly string[],
  rightIndex: number,
  others: number[],
  legs: [number, number],
): TriangleLayout {
  const mirrored = rng.chance(0.5);
  const rotationDeg = rng.int(0, 23) * 15;
  const angle = (rotationDeg * Math.PI) / 180;

  const raw: Point[] = [];
  raw[rightIndex] = { x: 0, y: 0 };
  raw[others[0]] = { x: mirrored ? -legs[0] : legs[0], y: 0 };
  raw[others[1]] = { x: 0, y: legs[1] };

  const rotated = raw.map(({ x, y }) => ({
    x: x * Math.cos(angle) - y * Math.sin(angle),
    y: x * Math.sin(angle) + y * Math.cos(angle),
  }));
  const minX = Math.min(...rotated.map((p) => p.x));
  const minY = Math.min(...rotated.map((p) => p.y));

  const points: Record<string, Point> = {};
  rotated.forEach((p, i) => {
    points[vertices[i]] = { x: p.x - minX, y: p.y - minY };
  });
  return { points, rotationDeg, mirrored };
}

/** A side length: a whole number, or (the given share) a number with one decimal. */
export function randomSide(rng: Rng, decimalShare: number, [min, max]: [number, number]): number {
  if (rng.chance(decimalShare)) {
    // One decimal, and not ending in ,0 (that would just be a whole number).
    let tenths: number;
    do tenths = rng.int(min * 10, max * 10);
    while (tenths % 10 === 0);
    return tenths / 10;
  }
  return rng.int(min, max);
}
