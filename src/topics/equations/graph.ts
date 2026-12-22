/**
 * Graphs of the exercises with inklemmen, in a coordinate system.
 * 3rd year: y = a·x² + b·x. In an exercise only the graph is shown (the
 * student estimates where to start); in the explanation the student draws the
 * line y = c and reads the point of intersection.
 * 4th year (double table): the graphs of both formulas, with their names below.
 */
import { roundTo } from '../../core/rounding';
import { clampRoots, doubleValues, num } from './math';
import type { ClampProblem, DoubleProblem, LinearProblem } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const WIDTH = 330;
const HEIGHT = 260;
const LEGEND = 24;
const PAD = { left: 10, right: 14, top: 16, bottom: 14 };

export interface GraphWindow {
  xMin: number;
  xMax: number;
  xStep: number;
  yMin: number;
  yMax: number;
  yStep: number;
}

interface Curve {
  className: string;
  /** Height at x; null where the formula does not exist. */
  value(x: number): number | null;
  /** Name below the graph, e.g. "y = 0,5x³". */
  name?: string;
}

const niceStep = (range: number, parts: number) =>
  [0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200].find((s) => range / s <= parts) ?? 500;

/** The part of the plane that shows both points of intersection with y = c. */
export function graphWindow(p: Pick<ClampProblem, 'a' | 'b' | 'c'>): GraphWindow {
  const lowest = Math.min(0, -(p.b ** 2) / (4 * p.a));
  const yStep = Math.max(1, niceStep(p.c * 1.15 - lowest, 8));
  const yMax = Math.ceil((p.c * 1.15) / yStep) * yStep;
  const yMin = Math.floor(lowest / yStep) * yStep;
  // The curve reaches the top just inside the window.
  const [left, right] = clampRoots({ ...p, c: yMax });
  return { xMin: Math.floor(left), xMax: Math.ceil(right), xStep: 1, yMin, yMax, yStep };
}

/** The part of the plane around the point(s) of intersection of two formulas. */
export function doubleWindow(p: DoubleProblem): GraphWindow {
  const story = p.shape === 'story';
  const first = Math.min(...p.roots);
  const last = Math.max(...p.roots);
  const width = story ? last * 1.3 : Math.max(2, last + 1) - Math.min(-2, first - 1);
  const xStep = niceStep(width, story ? 8 : 14);
  const xMin = story ? 0 : Math.floor(Math.min(-2, first - 1));
  const xMax = Math.ceil((story ? last * 1.3 : Math.max(2, last + 1)) / xStep) * xStep;
  // The axes, the intersections, the start of the line and the lowest point of a parabola.
  const heights = [0, p.n, ...p.roots.map((x) => doubleValues(p, x)[1]!)];
  if (p.shape === 'quadratic') heights.push(-(p.b ** 2) / (4 * p.a));
  const low = Math.min(...heights);
  const high = Math.max(...heights);
  const margin = Math.max(1, (high - low) * 0.2);
  const yStep = Math.max(1, niceStep(high - low + (story ? 1 : 2) * margin, 9));
  return {
    xMin, xMax, xStep, yStep,
    yMin: story ? 0 : Math.floor((low - margin) / yStep) * yStep,
    yMax: Math.ceil((high + margin) / yStep) * yStep,
  };
}

export interface CoordinateSystem {
  svg: SVGSVGElement;
  window: GraphWindow;
  /**
   * Let the student draw a horizontal line: with a tap, or with the arrow keys
   * and Enter. `onHeight` returns true when the height is right.
   */
  chooseHeight(ariaLabel: string, onHeight: (y: number) => boolean): void;
  /** Mark a point of intersection, with a dashed line to the x-axis. */
  markPoint(x: number, y: number): void;
  /** Draw the horizontal line y = c; its name goes right or left of the y-axis. */
  drawLevel(c: number, nameOnTheRight: boolean): void;
}

function coordinateSystem(w: GraphWindow, curves: Curve[], names: [string, string], ariaLabel: string): CoordinateSystem {
  // With the y-axis at the left edge its numbers need room beside it.
  const padLeft = w.xMin === 0 ? 34 : PAD.left;
  const px = (x: number) => padLeft + ((x - w.xMin) / (w.xMax - w.xMin)) * (WIDTH - padLeft - PAD.right);
  const py = (y: number) => PAD.top + ((w.yMax - y) / (w.yMax - w.yMin)) * (HEIGHT - PAD.top - PAD.bottom);
  const legend = curves.some((c) => c.name);

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT + (legend ? LEGEND : 0)}`);
  svg.setAttribute('class', 'graph');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', ariaLabel);

  const add = (name: string, className: string, attributes: Record<string, string | number>, text = '') => {
    const node = document.createElementNS(SVG_NS, name);
    node.setAttribute('class', className);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
    if (text) node.textContent = text;
    svg.append(node);
    return node;
  };
  const line = (className: string, x1: number, y1: number, x2: number, y2: number) =>
    add('line', className, { x1: px(x1), y1: py(y1), x2: px(x2), y2: py(y2) });
  const steps = (min: number, max: number, step: number) =>
    Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);

  const xs = steps(w.xMin, w.xMax, w.xStep);
  const ys = steps(w.yMin, w.yMax, w.yStep);
  for (const x of xs) line('grid', x, w.yMin, x, w.yMax);
  for (const y of ys) line('grid', w.xMin, y, w.xMax, y);
  line('axis', w.xMin, 0, w.xMax, 0);
  line('axis', 0, w.yMin, 0, w.yMax);

  for (const curve of curves) {
    // Only the part inside the window; many points, so the ends look neat.
    let points: string[] = [];
    const flush = () => {
      if (points.length > 1) add('polyline', curve.className, { points: points.join(' ') });
      points = [];
    };
    for (let i = 0; i <= 600; i++) {
      const x = w.xMin + ((w.xMax - w.xMin) * i) / 600;
      const y = curve.value(x);
      if (y === null || y > w.yMax || y < w.yMin) flush();
      else points.push(`${px(x).toFixed(1)},${py(y).toFixed(1)}`);
    }
    flush();
  }

  // Labels last, so the curves do not run through them.
  const labelEvery = xs.length > 11 ? 2 : 1;
  for (const x of xs) {
    if (x !== 0 && Math.round(x / w.xStep) % labelEvery === 0) {
      add('text', 'tick', { x: px(x), y: py(0) + 13, 'text-anchor': 'middle' }, num(x));
    }
  }
  for (const y of ys) {
    if (y !== 0) add('text', 'tick', { x: px(0) - 4, y: py(y) + 4, 'text-anchor': 'end' }, num(y));
  }
  add('text', 'axis-name', { x: px(w.xMax) + 3, y: py(0) - 5 }, names[0]);
  add('text', 'axis-name', { x: px(0) + 6, y: py(w.yMax) - 4 }, names[1]);

  curves.forEach((curve, i) => {
    if (!curve.name) return;
    const x = PAD.left + (i * WIDTH) / 2;
    const y = HEIGHT + LEGEND / 2;
    add('line', curve.className, { x1: x, y1: y, x2: x + 16, y2: y });
    add('text', 'curve-name', { x: x + 21, y: y + 4 }, curve.name);
  });

  return {
    svg,
    window: w,
    chooseHeight(label, onHeight) {
      const valueAt = (event: MouseEvent) => {
        const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
        return w.yMax - ((point.y - PAD.top) / (HEIGHT - PAD.top - PAD.bottom)) * (w.yMax - w.yMin);
      };
      let height = 0;
      let preview: Element | null = null;
      const attributes = { tabindex: '0', role: 'slider', 'aria-label': label, 'aria-orientation': 'vertical', 'aria-valuemin': String(w.yMin), 'aria-valuemax': String(w.yMax), 'aria-valuenow': '0' };
      const check = (y: number) => {
        if (!onHeight(y)) return;
        svg.removeEventListener('click', onClick);
        svg.removeEventListener('keydown', onKey);
        svg.classList.remove('tappable');
        preview?.remove();
        for (const name of Object.keys(attributes)) svg.removeAttribute(name);
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', ariaLabel);
      };
      const onClick = (event: MouseEvent) => check(valueAt(event));
      const onKey = (event: KeyboardEvent) => {
        const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
        if (direction) {
          height = Math.min(w.yMax, Math.max(w.yMin, height + (direction * w.yStep) / 5));
          preview?.remove();
          preview = line('level preview', w.xMin, height, w.xMax, height);
          svg.setAttribute('aria-valuenow', num(roundTo(height, 1)));
        } else if (event.key === 'Enter' || event.key === ' ') check(height);
        else return;
        event.preventDefault();
      };
      svg.classList.add('tappable');
      for (const [name, value] of Object.entries(attributes)) svg.setAttribute(name, value);
      svg.addEventListener('click', onClick);
      svg.addEventListener('keydown', onKey);
    },
    drawLevel(c, nameOnTheRight) {
      line('level', w.xMin, c, w.xMax, c);
      // Left of the y-axis: clear of its numbers.
      const position = { x: px(0) + (nameOnTheRight ? 7 : -32), y: py(c) - 5, 'text-anchor': nameOnTheRight ? 'start' : 'end' };
      add('text', 'level-name', position, `y = ${num(c)}`);
    },
    markPoint(x, y) {
      line('drop', x, y, x, 0);
      add('circle', 'point', { cx: px(x), cy: py(y), r: 5 });
    },
  };
}

export function clampGraph(p: ClampProblem, ariaLabel: string): CoordinateSystem {
  const curve: Curve = { className: 'curve', value: (x) => p.a * x * x + p.b * x };
  return coordinateSystem(graphWindow(p), [curve], [p.letter, 'y'], ariaLabel);
}

export function doubleGraph(p: DoubleProblem, names: [string, string], ariaLabel: string): CoordinateSystem {
  const curves = names.map((name, i): Curve => ({
    className: i === 0 ? 'curve' : 'curve second',
    value: (x) => doubleValues(p, x)[i],
    name,
  }));
  return coordinateSystem(doubleWindow(p), curves, [p.letter, p.output], ariaLabel);
}

/** Both lines of an inequality around their point of intersection, with the y-axis in view. */
export function linesGraph(p: LinearProblem, names: [string, string], ariaLabel: string): CoordinateSystem {
  const lines = [(x: number) => p.a * x + p.b, (x: number) => p.c * x + p.d];
  const xMin = Math.floor(Math.min(-2, p.answer - 3));
  const xMax = Math.ceil(Math.max(2, p.answer + 3));
  // The point, the axes and where the lines start; steep lines leave the window.
  const heights = [0, p.secondCoordinate, p.b, p.d, ...lines.flatMap((y) => [y(p.answer - 2), y(p.answer + 2)])];
  const low = Math.min(...heights);
  const high = Math.max(...heights);
  const yStep = Math.max(1, niceStep(high - low, 8));
  const window: GraphWindow = {
    xMin, xMax, xStep: 1, yStep,
    yMin: Math.floor((low - 0.5) / yStep) * yStep,
    yMax: Math.ceil((high + 0.5) / yStep) * yStep,
  };
  const curves = names.map((name, i): Curve => ({ className: i === 0 ? 'curve' : 'curve second', value: lines[i], name }));
  return coordinateSystem(window, curves, [p.letter, p.output], ariaLabel);
}
