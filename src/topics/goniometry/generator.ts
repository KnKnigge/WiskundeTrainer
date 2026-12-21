import type { LevelId } from '../../core/levels';
import type { Rng } from '../../core/random';
import { distanceToRoundingBoundary, isExactAt, roundTo } from '../../core/rounding';
import type { TopicChoices } from '../../core/topic';
import { makeFigure, sideName, VERTEX_SETS } from '../shared/triangle';
import { computeMistakes, mistakesDistinct } from './diagnose';
import { inverseDeg, ratioDeg } from './math';
import { RATIO_PARTS, type GonioProblem, type Ratio, type RatioSet, type SideRole, type Target } from './types';

/** Numbers like Pythagoras (decision of the teacher). */
const SETTINGS = {
  /** Given angles in whole degrees. */
  angleRange: [10, 80] as [number, number],
  /** Share of given sides with one decimal (rest: whole numbers). */
  decimalSideShare: 0.3,
  legRange: [2, 20] as [number, number],
  hypotenuseRange: [5, 30] as [number, number],
  /** Calculated sides must lie in this range. */
  answerRange: [1.5, 60] as [number, number],
};

/** Reject answers whose next decimal lies this close to a ...5 rounding boundary. */
const MIN_BOUNDARY_DISTANCE = 0.05;
const MAX_ATTEMPTS = 1000;

/** Levels where only the tangent is practised. */
export const TAN_ONLY_LEVELS: LevelId[] = ['3-kader', '3-mavo'];

/** The student's choices (see the topic options in index.ts). */
export function readChoices(level: LevelId, choices: TopicChoices): { ratioSet: RatioSet; target: Target | 'both' } {
  const ratioSet: RatioSet = !TAN_ONLY_LEVELS.includes(level) && choices.ratios === 'all' ? 'all' : 'tan';
  const target = choices.target === 'angle' || choices.target === 'side' ? choices.target : 'both';
  return { ratioSet, target };
}

/**
 * "Bags" for an even spread: with "angles and sides mixed" every four
 * exercises hold two angles and two sides; with all three ratios every three
 * exercises hold one sine, one cosine and one tangent. One set of bags per
 * random generator (every practice session has its own).
 */
const bags = new WeakMap<Rng, Map<string, string[]>>();
function draw<T extends string>(rng: Rng, key: string, items: readonly T[]): T {
  let perRng = bags.get(rng);
  if (!perRng) bags.set(rng, (perRng = new Map()));
  let bag = perRng.get(key);
  if (!bag || bag.length === 0) {
    bag = [...items];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    perRng.set(key, bag);
  }
  return bag.pop() as T;
}

export function generateGoniometry(level: LevelId, rng: Rng, choices: TopicChoices = {}): GonioProblem {
  const { ratioSet, target: choice } = readChoices(level, choices);
  const target: Target = choice === 'both' ? draw(rng, 'target', ['angle', 'angle', 'side', 'side'] as const) : choice;
  const ratio: Ratio = ratioSet === 'all' ? draw(rng, 'ratio', ['sin', 'cos', 'tan'] as const) : 'tan';

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const problem = target === 'side' ? sideProblem(level, rng, ratioSet, ratio) : angleProblem(level, rng, ratioSet, ratio);
    if (problem) return problem;
  }
  throw new Error(`Could not generate a goniometry exercise for level ${level}`);
}

/** Given: the angle and one side. Asked: another side. */
function sideProblem(level: LevelId, rng: Rng, ratioSet: RatioSet, ratio: Ratio): GonioProblem | null {
  const angle = rng.int(...SETTINGS.angleRange);
  const [top, bottom] = RATIO_PARTS[ratio];
  const asked: SideRole = rng.chance(0.5) ? top : bottom;
  const known: SideRole = asked === top ? bottom : top;
  const knownLength = randomSide(rng, known === 'L' ? SETTINGS.hypotenuseRange : SETTINGS.legRange);
  const lengths = allLengths(angle, known, knownLength);

  const exact = lengths[asked];
  if (exact < SETTINGS.answerRange[0] || exact > SETTINGS.answerRange[1]) return null;
  if (!isExactAt(exact, 1) && distanceToRoundingBoundary(exact, 1) < MIN_BOUNDARY_DISTANCE) return null;
  return finish(level, rng, { ratioSet, target: 'side', ratio, angle, lengths, given: [known], asked, exactAnswer: exact, decimals: 1 });
}

/** Given: two sides. Asked: the angle, in whole degrees. */
function angleProblem(level: LevelId, rng: Rng, ratioSet: RatioSet, ratio: Ratio): GonioProblem | null {
  const [top, bottom] = RATIO_PARTS[ratio];
  const bottomLength = randomSide(rng, bottom === 'L' ? SETTINGS.hypotenuseRange : SETTINGS.legRange);
  const topLength = randomSide(rng, SETTINGS.legRange);
  if (bottom === 'L' && topLength >= bottomLength) return null;
  const angle = inverseDeg(ratio, topLength / bottomLength);
  if (!(angle >= SETTINGS.angleRange[0] && angle <= SETTINGS.angleRange[1])) return null;
  if (distanceToRoundingBoundary(angle, 0) < MIN_BOUNDARY_DISTANCE) return null;
  const lengths = allLengths(angle, top, topLength);
  lengths[bottom] = bottomLength; // exactly as given
  return finish(level, rng, { ratioSet, target: 'angle', ratio, angle, lengths, given: [top, bottom], asked: null, exactAnswer: angle, decimals: 0 });
}

/** All three sides from the angle and one side. */
function allLengths(angle: number, known: SideRole, length: number): Record<SideRole, number> {
  const sin = ratioDeg('sin', angle);
  const cos = ratioDeg('cos', angle);
  const L = known === 'L' ? length : known === 'O' ? length / sin : length / cos;
  return {
    O: known === 'O' ? length : L * sin,
    A: known === 'A' ? length : L * cos,
    L,
  };
}

interface Draft {
  ratioSet: RatioSet;
  target: Target;
  ratio: Ratio;
  angle: number;
  lengths: Record<SideRole, number>;
  given: SideRole[];
  asked: SideRole | null;
  exactAnswer: number;
  decimals: 0 | 1;
}

function finish(level: LevelId, rng: Rng, d: Draft): GonioProblem | null {
  const answer = roundTo(d.exactAnswer, d.decimals);
  const mistakes = computeMistakes({ ...d, answer });
  if (!mistakesDistinct(mistakes, answer, d.decimals)) return null;

  // Names: the right angle and the angle at two different vertices.
  const vertices = rng.pick(VERTEX_SETS);
  const rightIndex = rng.int(0, 2);
  const others = [0, 1, 2].filter((i) => i !== rightIndex);
  if (rng.chance(0.5)) others.reverse();
  const [angleIndex, thirdIndex] = others;
  const sides: Record<SideRole, string> = {
    O: sideName(vertices, rightIndex, thirdIndex),
    A: sideName(vertices, rightIndex, angleIndex),
    L: sideName(vertices, angleIndex, thirdIndex),
  };
  // Drawing: the adjacent side along one axis, the opposite side along the other.
  const figure = makeFigure(rng, vertices, rightIndex, [angleIndex, thirdIndex], [d.lengths.A, d.lengths.O]);

  return {
    topic: 'goniometry',
    level,
    ...d,
    vertices,
    rightAngleAt: vertices[rightIndex],
    angleAt: vertices[angleIndex],
    sides,
    answer,
    mistakes,
    figure,
    unit: 'cm',
  };
}

/** A side length: a whole number, or a number with one decimal. */
function randomSide(rng: Rng, [min, max]: [number, number]): number {
  if (rng.chance(SETTINGS.decimalSideShare)) {
    let tenths: number;
    do tenths = rng.int(min * 10, max * 10);
    while (tenths % 10 === 0);
    return tenths / 10;
  }
  return rng.int(min, max);
}
