/**
 * Drawing of a right triangle: the triangle, vertex letters, the right-angle
 * mark, a label at every side and optionally a marked angle.
 *
 * Every side has its own line (class "edge") and label (class "len"/"ask"),
 * both with data-side="PQ", so the explanation mode can colour, relabel
 * and make sides tappable.
 */
import type { Point } from './triangle';

const SVG_NS = 'http://www.w3.org/2000/svg';
/** The triangle is scaled to fit inside this box (viewBox units). */
const BOX_W = 240;
const BOX_H = 160;
const PAD = 60;
/** Half the size of a vertex letter (viewBox units), with a little space. */
const LETTER_HALF_W = 11;
const LETTER_HALF_H = 12;
/** Radius of the angle arc. */
const ARC_R = 24;

export interface TriangleDrawing {
  vertices: readonly [string, string, string];
  rightAngleAt: string;
  points: Record<string, Point>;
  /** Label at a side: "6 cm", "?" or "" (nothing). */
  label(side: string): string;
  /** A marked angle with its label, e.g. { vertex: "A", label: "35°" }. */
  angle?: { vertex: string; label: string };
}

export function triangleFigure(drawing: TriangleDrawing, ariaLabel: string): SVGSVGElement {
  const raw = drawing.points;
  const names = drawing.vertices;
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

  const sides = [names[0] + names[1], names[1] + names[2], names[0] + names[2]];
  for (const side of sides) {
    const p = pts[side[0]];
    const q = pts[side[1]];
    svg.append(svgEl('line', {
      class: 'edge',
      'data-side': side,
      x1: String(p.x), y1: String(p.y), x2: String(q.x), y2: String(q.y),
    }));
  }

  // Right-angle mark.
  const r = pts[drawing.rightAngleAt];
  const [o1, o2] = names.filter((v) => v !== drawing.rightAngleAt).map((v) => pts[v]);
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
  for (const side of sides) {
    const p = pts[side[0]];
    const q = pts[side[1]];
    const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    let nx = -(q.y - p.y);
    let ny = q.x - p.x;
    const nlen = Math.hypot(nx, ny);
    nx /= nlen;
    ny /= nlen;
    if (nx * (mid.x - centre.x) + ny * (mid.y - centre.y) < 0) {
      nx = -nx;
      ny = -ny;
    }
    const label = text(0, 0, '', 'len');
    label.dataset.side = side;
    label.dataset.mid = `${mid.x},${mid.y}`;
    label.dataset.normal = `${nx},${ny}`;
    svg.append(label);
    setSideLabel(svg, side, drawing.label(side));
  }

  // Angle mark: an arc in the corner and its label (e.g. "35°" or "?").
  if (drawing.angle) {
    const v = pts[drawing.angle.vertex];
    const [p1, p2] = names.filter((n) => n !== drawing.angle!.vertex).map((n) => pts[n]);
    const a1 = towards(v, p1, ARC_R);
    const a2 = towards(v, p2, ARC_R);
    // Sweep flag: draw the short arc between the two sides.
    const cross = a1.x * a2.y - a1.y * a2.x;
    svg.append(svgEl('path', {
      class: 'arc',
      d: `M ${v.x + a1.x} ${v.y + a1.y} A ${ARC_R} ${ARC_R} 0 0 ${cross > 0 ? 1 : 0} ${v.x + a2.x} ${v.y + a2.y}`,
    }));
    const bis = { x: a1.x + a2.x, y: a1.y + a2.y };
    const blen = Math.hypot(bis.x, bis.y) || 1;
    // Narrow angles: put the label further in, where the corner is wider.
    const between = Math.acos(Math.max(-1, Math.min(1, (a1.x * a2.x + a1.y * a2.y) / (ARC_R * ARC_R))));
    const dist = ARC_R + 12 + Math.max(0, 14 / Math.tan(between / 2) - ARC_R) * 0.6;
    const label = text(v.x + (bis.x / blen) * dist, v.y + (bis.y / blen) * dist, '', 'ang');
    label.dataset.angle = drawing.angle.vertex;
    svg.append(label);
    setAngleLabel(svg, drawing.angle.label);
  }
  return svg;
}

/** Change the label of the marked angle ("35°", "?", "37°"). */
export function setAngleLabel(svg: SVGSVGElement, content: string): void {
  const label = svg.querySelector<SVGTextElement>('text[data-angle]');
  if (!label) return;
  label.textContent = content;
  label.setAttribute('class', content === '?' ? 'ask ang' : 'ang');
}

/** Mark the angle as found (explanation mode). */
export function markAngle(svg: SVGSVGElement, className: string): void {
  svg.querySelector('path.arc')?.classList.add(className);
}

/**
 * Change the label of a side and keep it clear of the side. Lines are
 * separated by "\n", e.g. "RHZ\n3 cm".
 */
export function setSideLabel(svg: SVGSVGElement, side: string, content: string): void {
  const label = svg.querySelector<SVGTextElement>(`text[data-side="${side}"]`)!;
  const [mx, my] = label.dataset.mid!.split(',').map(Number);
  const [nx, ny] = label.dataset.normal!.split(',').map(Number);
  const lines = content.split('\n');
  const isQuestion = content === '?';
  // Estimate the half size of the text and project it on the normal.
  const halfW = Math.max(...lines.map((l) => l.length)) * (isQuestion ? 6 : 4.4);
  // The name of a side in goniometry (o, a or l) is larger, so "l" does not look like a dash.
  const isRole = (line: string) => /^[a-z]$/.test(line);
  const halfH = isQuestion ? 10 : lines.length * 8.5 + lines.filter(isRole).length * 4;
  let offset = 6 + Math.abs(nx) * halfW + Math.abs(ny) * halfH;
  // At a short side the label can run into the vertex letters: move it
  // further out until it is clear of them.
  const letters = Array.from(svg.querySelectorAll<SVGTextElement>('text.vtx')).map((v) => ({
    x: Number(v.getAttribute('x')),
    y: Number(v.getAttribute('y')),
  }));
  const hitsLetter = () =>
    letters.some(
      (v) =>
        Math.abs(mx + nx * offset - v.x) < halfW + LETTER_HALF_W &&
        Math.abs(my + ny * offset - v.y) < halfH + LETTER_HALF_H,
    );
  for (let i = 0; i < 40 && hitsLetter(); i++) offset += 2;
  const x = (mx + nx * offset).toFixed(1);
  label.setAttribute('x', x);
  label.setAttribute('y', (my + ny * offset).toFixed(1));
  label.setAttribute('class', content.includes('?') ? 'ask' : isRole(content) ? 'len role' : 'len');
  if (lines.length === 1) {
    label.textContent = content;
    return;
  }
  label.replaceChildren();
  lines.forEach((line, i) => {
    const tspan = document.createElementNS(SVG_NS, 'tspan');
    tspan.setAttribute('x', x);
    tspan.setAttribute('dy', i === 0 ? `${-(lines.length - 1) * 0.6}em` : '1.2em');
    if (isRole(line)) tspan.setAttribute('class', 'role');
    tspan.textContent = line;
    label.append(tspan);
  });
}

/**
 * Make the sides tappable (wide invisible lines on top), also with the
 * keyboard. Returns a function that removes the tap areas again.
 */
export function makeSidesTappable(
  svg: SVGSVGElement,
  ariaLabel: (side: string) => string,
  onTap: (side: string) => void,
): () => void {
  const hits: SVGLineElement[] = [];
  svg.querySelectorAll<SVGLineElement>('line.edge').forEach((edge) => {
    const side = edge.dataset.side!;
    const hit = edge.cloneNode() as SVGLineElement;
    hit.setAttribute('class', 'hit');
    hit.setAttribute('tabindex', '0');
    hit.setAttribute('role', 'button');
    hit.setAttribute('aria-label', ariaLabel(side));
    hit.addEventListener('click', () => onTap(side));
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTap(side);
      }
    });
    svg.append(hit);
    hits.push(hit);
  });
  return () => hits.forEach((h) => h.remove());
}

/** Mark a side with a role class ("rhz", "lz") or flash it as wrong. */
export function markSide(svg: SVGSVGElement, side: string, className: string): void {
  svg.querySelector(`line.edge[data-side="${side}"]`)?.classList.add(className);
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
