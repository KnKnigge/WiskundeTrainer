/**
 * Drawing of a Pythagoras exercise: the triangle, vertex letters, the
 * right-angle mark, the given lengths and a "?" at the asked side.
 */
import { formatNumber } from '../../core/parse-number';
import type { Point, PythagorasProblem } from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
/** The triangle is scaled to fit inside this box (viewBox units). */
const BOX_W = 240;
const BOX_H = 160;
const PAD = 44;

export function pythagorasFigure(problem: PythagorasProblem, ariaLabel: string): SVGSVGElement {
  const raw = problem.figure.points;
  const names = problem.vertices;
  const xs = names.map((v) => raw[v].x);
  const ys = names.map((v) => raw[v].y);
  const width = Math.max(...xs);
  const height = Math.max(...ys);
  const scale = Math.min(BOX_W / width, BOX_H / height);

  // Screen coordinates (SVG y-axis points down).
  const pts: Record<string, Point> = {};
  for (const v of names) pts[v] = { x: raw[v].x * scale, y: (height - raw[v].y) * scale };
  const centre = {
    x: names.reduce((s, v) => s + pts[v].x, 0) / 3,
    y: names.reduce((s, v) => s + pts[v].y, 0) / 3,
  };

  const svg = svgEl('svg', {
    viewBox: `${-PAD} ${-PAD} ${width * scale + 2 * PAD} ${height * scale + 2 * PAD}`,
    role: 'img',
    'aria-label': ariaLabel,
    class: 'pyth-fig',
  });

  svg.append(svgEl('polygon', {
    class: 'tri',
    points: names.map((v) => `${pts[v].x},${pts[v].y}`).join(' '),
  }));

  // Right-angle mark.
  const r = pts[problem.rightAngleAt];
  const [o1, o2] = names.filter((v) => v !== problem.rightAngleAt).map((v) => pts[v]);
  const u1 = towards(r, o1, 14);
  const u2 = towards(r, o2, 14);
  svg.append(svgEl('polyline', {
    class: 'rt',
    points: `${r.x + u1.x},${r.y + u1.y} ${r.x + u1.x + u2.x},${r.y + u1.y + u2.y} ${r.x + u2.x},${r.y + u2.y}`,
  }));

  // Vertex letters, pushed away from the centre.
  for (const v of names) {
    const away = towards(centre, pts[v], 0);
    const len = Math.hypot(away.x, away.y) || 1;
    svg.append(text(pts[v].x + (away.x / len) * 18, pts[v].y + (away.y / len) * 18, v, 'vtx'));
  }

  // Side labels at the midpoint, pushed outward (away from the centre).
  const labels = new Map<string, string>(
    problem.given.map((g) => [g.side, `${formatNumber(g.length)} ${problem.unit}`]),
  );
  labels.set(problem.asked, '?');
  for (const [side, label] of labels) {
    const p = pts[side[0]];
    const q = pts[side[1]];
    const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    // Unit normal of the side, pointing away from the centre.
    let nx = -(q.y - p.y);
    let ny = q.x - p.x;
    const nlen = Math.hypot(nx, ny);
    nx /= nlen;
    ny /= nlen;
    if (nx * (mid.x - centre.x) + ny * (mid.y - centre.y) < 0) {
      nx = -nx;
      ny = -ny;
    }
    // Keep the whole text clear of the side: estimate its half size and
    // project it on the normal.
    const halfW = label.length * (label === '?' ? 6 : 4.4);
    const halfH = label === '?' ? 10 : 8;
    const offset = 6 + Math.abs(nx) * halfW + Math.abs(ny) * halfH;
    svg.append(text(mid.x + nx * offset, mid.y + ny * offset, label, label === '?' ? 'ask' : 'len'));
  }
  return svg;
}

function towards(from: Point, to: Point, length: number): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (length === 0) return { x: dx, y: dy };
  const len = Math.hypot(dx, dy) || 1;
  return { x: (dx / len) * length, y: (dy / len) * length };
}

function text(x: number, y: number, content: string, className: string): SVGTextElement {
  const t = svgEl('text', {
    x: x.toFixed(1),
    y: y.toFixed(1),
    class: className,
    'text-anchor': 'middle',
    'dominant-baseline': 'central',
  });
  t.textContent = content;
  return t;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
