/**
 * Graph of y = a·x² + b·x in a coordinate system. In an exercise only the
 * graph is shown (the student estimates where to start); in the explanation
 * the student draws the line y = c and reads the point of intersection.
 */
import { clampRoots } from './math';
import type { ClampProblem } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const WIDTH = 330;
const HEIGHT = 260;
const PAD = { left: 10, right: 14, top: 16, bottom: 14 };

export interface GraphWindow {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  yStep: number;
  /** The curve is drawn between these x values, where it reaches the top. */
  curve: [number, number];
}

/** The part of the plane that shows both points of intersection with y = c. */
export function graphWindow(p: Pick<ClampProblem, 'a' | 'b' | 'c'>): GraphWindow {
  const lowest = Math.min(0, -(p.b ** 2) / (4 * p.a));
  const range = p.c * 1.15 - lowest;
  const yStep = [1, 2, 5, 10, 20, 25, 50, 100].find((s) => range / s <= 8) ?? 200;
  const yMax = Math.ceil((p.c * 1.15) / yStep) * yStep;
  const yMin = Math.floor(lowest / yStep) * yStep;
  const curve = clampRoots({ ...p, c: yMax });
  return { xMin: Math.floor(curve[0]), xMax: Math.ceil(curve[1]), yMin, yMax, yStep, curve };
}

export interface ClampGraph {
  svg: SVGSVGElement;
  /** The y value at a tap or click. */
  valueAt(event: MouseEvent): number;
  /** Draw the line y = c. */
  drawLine(): void;
  /** Mark a point of intersection, with a dashed line to the x-axis. */
  markPoint(x: number): void;
  window: GraphWindow;
}

export function clampGraph(p: ClampProblem, ariaLabel: string): ClampGraph {
  const w = graphWindow(p);
  const px = (x: number) => PAD.left + ((x - w.xMin) / (w.xMax - w.xMin)) * (WIDTH - PAD.left - PAD.right);
  const py = (y: number) => PAD.top + ((w.yMax - y) / (w.yMax - w.yMin)) * (HEIGHT - PAD.top - PAD.bottom);

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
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
  const label = (n: number) => String(n).replace('-', '−');

  const xLabelStep = w.xMax - w.xMin > 10 ? 2 : 1;
  for (let x = w.xMin; x <= w.xMax; x++) line('grid', x, w.yMin, x, w.yMax);
  for (let y = w.yMin; y <= w.yMax; y += w.yStep) line('grid', w.xMin, y, w.xMax, y);
  line('axis', w.xMin, 0, w.xMax, 0);
  line('axis', 0, w.yMin, 0, w.yMax);

  const points: string[] = [];
  const [from, to] = w.curve;
  for (let i = 0; i <= 80; i++) {
    const x = from + ((to - from) * i) / 80;
    points.push(`${px(x).toFixed(1)},${py(p.a * x * x + p.b * x).toFixed(1)}`);
  }
  add('polyline', 'curve', { points: points.join(' ') });

  // Labels last, so the curve does not run through them.
  for (let x = w.xMin; x <= w.xMax; x++) {
    if (x !== 0 && x % xLabelStep === 0) add('text', 'tick', { x: px(x), y: py(0) + 13, 'text-anchor': 'middle' }, label(x));
  }
  for (let y = w.yMin; y <= w.yMax; y += w.yStep) {
    if (y !== 0) add('text', 'tick', { x: px(0) - 4, y: py(y) + 4, 'text-anchor': 'end' }, label(y));
  }
  add('text', 'axis-name', { x: px(w.xMax) + 3, y: py(0) - 5 }, 'x');
  add('text', 'axis-name', { x: px(0) + 6, y: py(w.yMax) - 4 }, 'y');

  return {
    svg,
    window: w,
    valueAt(event) {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
      return w.yMax - ((point.y - PAD.top) / (HEIGHT - PAD.top - PAD.bottom)) * (w.yMax - w.yMin);
    },
    drawLine() {
      line('level', w.xMin, p.c, w.xMax, p.c);
      // Inside the parabola, on the side with the most room; left of the y-axis clear of its numbers.
      const roomRight = p.b <= 0;
      const position = { x: px(0) + (roomRight ? 7 : -32), y: py(p.c) - 5, 'text-anchor': roomRight ? 'start' : 'end' };
      add('text', 'level-name', position, `y = ${p.c}`);
    },
    markPoint(x) {
      line('drop', x, p.c, x, 0);
      add('circle', 'point', { cx: px(x), cy: py(p.c), r: 5 });
    },
  };
}
