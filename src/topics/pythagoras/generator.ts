import type { LevelId } from '../../core/levels';
import type { Rng } from '../../core/random';
import { distanceToRoundingBoundary, isExactAt, nearlyEqual, roundTo } from '../../core/rounding';
import { computeMistakes } from './diagnose';
import type { GivenSide, Point, PythagorasProblem } from './types';

/** Settings per level. Add a new level by adding an entry here. */
interface LevelSettings {
  /** Share of exercises built from a Pythagorean triple (whole answer). */
  tripleShare: number;
  /** Share of exercises where the hypotenuse is asked (rest: a leg). */
  hypotenuseShare: number;
  /** Share of given sides with one decimal (rest: whole numbers). */
  decimalSideShare: number;
  /** Range of the leg lengths. */
  legRange: [number, number];
  /** Range of the hypotenuse length when it is given. */
  hypotenuseRange: [number, number];
  /** Longest leg divided by shortest leg may not exceed this (no needle-thin triangles). */
  maxLegRatio: number;
}

/** 2 Mavo, 2 Havo and 3 Mavo: the same exercises (decision of the teacher). */
const BASIC: LevelSettings = {
  tripleShare: 1 / 3,
  hypotenuseShare: 0.5,
  decimalSideShare: 0.3,
  legRange: [2, 20],
  hypotenuseRange: [5, 30],
  maxLegRatio: 4,
};

export const LEVEL_SETTINGS: Record<LevelId, LevelSettings> = {
  '2-mavo': BASIC,
  '2-havo': BASIC,
  '3-mavo': BASIC,
  // 3 Havo: a bit harder: more decimals, larger numbers, fewer triples.
  '3-havo': {
    tripleShare: 0.2,
    hypotenuseShare: 0.5,
    decimalSideShare: 0.5,
    legRange: [2, 40],
    hypotenuseRange: [5, 50],
    maxLegRatio: 4,
  },
};

/** Vertex names used for the triangles. */
const VERTEX_SETS: [string, string, string][] = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['K', 'L', 'M'],
  ['P', 'Q', 'R'],
  ['S', 'T', 'U'],
  ['X', 'Y', 'Z'],
];

/** Primitive Pythagorean triples (leg, leg, hypotenuse). */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [12, 35, 37],
  [9, 40, 41],
];
const TRIPLE_SCALES = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
const TRIPLE_MAX_SIDE = 50;
const TRIPLE_MIN_SIDE = 1.5;

const DECIMALS = 1;
/** Reject answers whose second decimal lies this close to a ...5 rounding boundary. */
const MIN_BOUNDARY_DISTANCE = 0.05;
const MAX_ATTEMPTS = 1000;

interface Lengths {
  /** The two legs, in order. */
  legs: [number, number];
  hypotenuse: number;
  askedIsHypotenuse: boolean;
  /** For a leg question: which leg (0 or 1) is asked. */
  askedLeg: 0 | 1;
}

/** Generate one Pythagoras exercise for the given level. */
export function generatePythagoras(level: LevelId, rng: Rng): PythagorasProblem {
  const settings = LEVEL_SETTINGS[level];
  const useTriple = rng.chance(settings.tripleShare);
  const askedIsHypotenuse = rng.chance(settings.hypotenuseShare);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const lengths = useTriple
      ? tripleLengths(rng, askedIsHypotenuse)
      : randomLengths(rng, settings, askedIsHypotenuse);
    if (!lengths) continue;
    const problem = buildProblem(level, rng, lengths);
    if (problem) return problem;
  }
  throw new Error(`Could not generate a Pythagoras exercise for level ${level}`);
}

/** Lengths from a scaled triple, such that the asked side is a whole number. */
function tripleLengths(rng: Rng, askedIsHypotenuse: boolean): Lengths | null {
  const [p, q, r] = rng.pick(TRIPLES);
  const k = rng.pick(TRIPLE_SCALES);
  const a = p * k;
  const b = q * k;
  const c = r * k;
  if (Math.max(a, b, c) > TRIPLE_MAX_SIDE || Math.min(a, b, c) < TRIPLE_MIN_SIDE) return null;

  const legs: [number, number] = rng.chance(0.5) ? [a, b] : [b, a];
  const askedLeg: 0 | 1 = rng.chance(0.5) ? 0 : 1;
  const asked = askedIsHypotenuse ? c : legs[askedLeg];
  if (!Number.isInteger(asked)) return null;
  return { legs, hypotenuse: c, askedIsHypotenuse, askedLeg };
}

/** Lengths from random given sides; the answer must need rounding. */
function randomLengths(rng: Rng, s: LevelSettings, askedIsHypotenuse: boolean): Lengths | null {
  let legs: [number, number];
  let hypotenuse: number;
  const askedLeg: 0 | 1 = rng.chance(0.5) ? 0 : 1;

  if (askedIsHypotenuse) {
    legs = [randomSide(rng, s, s.legRange), randomSide(rng, s, s.legRange)];
    hypotenuse = Math.hypot(legs[0], legs[1]);
  } else {
    hypotenuse = randomSide(rng, s, s.hypotenuseRange);
    const knownLeg = randomSide(rng, s, s.legRange);
    if (knownLeg >= hypotenuse) return null;
    const unknownLeg = Math.sqrt(hypotenuse * hypotenuse - knownLeg * knownLeg);
    legs = askedLeg === 0 ? [unknownLeg, knownLeg] : [knownLeg, unknownLeg];
  }

  const ratio = Math.max(...legs) / Math.min(...legs);
  if (ratio > s.maxLegRatio || Math.min(...legs) < TRIPLE_MIN_SIDE) return null;

  const asked = askedIsHypotenuse ? hypotenuse : legs[askedLeg];
  if (isExactAt(asked, DECIMALS)) return null; // must actually need rounding
  return { legs, hypotenuse, askedIsHypotenuse, askedLeg };
}

/** A side length: a whole number, or a number with one decimal. */
function randomSide(rng: Rng, s: LevelSettings, [min, max]: [number, number]): number {
  if (rng.chance(s.decimalSideShare)) {
    // One decimal, and not ending in ,0 (that would just be a whole number).
    let tenths: number;
    do tenths = rng.int(min * 10, max * 10);
    while (tenths % 10 === 0);
    return tenths / 10;
  }
  return rng.int(min, max);
}

function buildProblem(level: LevelId, rng: Rng, lengths: Lengths): PythagorasProblem | null {
  const { legs, hypotenuse, askedIsHypotenuse, askedLeg } = lengths;
  const exactAnswer = askedIsHypotenuse ? hypotenuse : legs[askedLeg];

  // Rounding must be unambiguous.
  if (!isExactAt(exactAnswer, DECIMALS) &&
      distanceToRoundingBoundary(exactAnswer, DECIMALS) < MIN_BOUNDARY_DISTANCE) {
    return null;
  }
  const answer = roundTo(exactAnswer, DECIMALS);

  const knownLegs = askedIsHypotenuse ? legs : [legs[askedLeg === 0 ? 1 : 0]];
  const mistakes = computeMistakes(askedIsHypotenuse, {
    hypotenuse: askedIsHypotenuse ? undefined : hypotenuse,
    legs: knownLegs,
  }, exactAnswer);

  // Every mistake must be distinguishable from the correct answer and from
  // other mistakes, otherwise we cannot tell which tip to give.
  for (let i = 0; i < mistakes.length; i++) {
    if (nearlyEqual(mistakes[i].value, answer)) return null;
    for (let j = i + 1; j < mistakes.length; j++) {
      if (nearlyEqual(mistakes[i].value, mistakes[j].value)) return null;
    }
  }

  // Names: pick a vertex set, and the vertex with the right angle.
  const vertices = rng.pick(VERTEX_SETS);
  const rightIndex = rng.int(0, 2);
  const others = [0, 1, 2].filter((i) => i !== rightIndex);
  const legNames = [sideName(vertices, rightIndex, others[0]), sideName(vertices, rightIndex, others[1])];
  const hypotenuseName = sideName(vertices, others[0], others[1]);

  const legSides: GivenSide[] = [
    { side: legNames[0], length: legs[0] },
    { side: legNames[1], length: legs[1] },
  ];
  let given: GivenSide[];
  let asked: string;
  if (askedIsHypotenuse) {
    given = legSides;
    asked = hypotenuseName;
  } else {
    given = [{ side: hypotenuseName, length: hypotenuse }, legSides[askedLeg === 0 ? 1 : 0]];
    asked = legNames[askedLeg];
  }
  if (rng.chance(0.5)) given.reverse();

  return {
    topic: 'pythagoras',
    level,
    vertices,
    rightAngleAt: vertices[rightIndex],
    given: [given[0], given[1]],
    asked,
    askedIsHypotenuse,
    exactAnswer,
    answer,
    wholeAnswer: Number.isInteger(answer),
    mistakes,
    figure: makeFigure(rng, vertices, rightIndex, others, legs),
    unit: 'cm',
  };
}

/** Side name with the letters in triangle order, e.g. "PQ", "QR", "PR". */
function sideName(vertices: readonly string[], i: number, j: number): string {
  return i < j ? vertices[i] + vertices[j] : vertices[j] + vertices[i];
}

/**
 * Coordinates for drawing: right angle at the origin, legs along the axes,
 * then optionally mirrored and rotated, and shifted so all coordinates are >= 0.
 */
function makeFigure(
  rng: Rng,
  vertices: readonly string[],
  rightIndex: number,
  others: number[],
  legs: [number, number],
): PythagorasProblem['figure'] {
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
