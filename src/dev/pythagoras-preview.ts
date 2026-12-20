/**
 * Preview page for the teacher: shows generated Pythagoras exercises with
 * their answer and mistake answers. Not part of the student app.
 */
import { formatNumber } from '../core/parse-number';
import { createRng } from '../core/random';
import { nl } from '../i18n/nl';
import { generatePythagoras } from '../topics/pythagoras/generator';
import { pythagorasPrompt } from '../topics/pythagoras/text';
import type { PythagorasProblem } from '../topics/pythagoras/types';

const COUNT = 20;
const SVG_NS = 'http://www.w3.org/2000/svg';

const list = document.getElementById('list')!;
const seedInput = document.getElementById('seed') as HTMLInputElement;
const againButton = document.getElementById('again')!;

function render(seed: number): void {
  seedInput.value = String(seed);
  const rng = createRng(seed);
  list.replaceChildren();
  for (let i = 0; i < COUNT; i++) list.append(renderProblem(generatePythagoras('3-mavo', rng), i + 1));
}

function renderProblem(p: PythagorasProblem, index: number): HTMLLIElement {
  const li = document.createElement('li');
  li.append(renderFigure(p));

  const body = document.createElement('div');
  const num = el('div', 'num', `Opgave ${index}`);
  const prompt = el('p', 'prompt', pythagorasPrompt(p, nl).join(' '));
  const answer = el('p', 'answer', `Antwoord: ${p.asked} = ${formatNumber(p.answer)} ${p.unit}`);
  answer.append(el('span', 'tag', p.wholeAnswer ? 'heel getal' : `exact ${formatNumber(p.exactAnswer, 4)}`));
  answer.append(el('span', 'tag', p.askedIsHypotenuse ? 'schuine zijde' : 'rechthoekszijde'));

  const mistakes = el('ul', 'mistakes', '');
  for (const m of p.mistakes) {
    mistakes.append(el('li', '', `${nl.pythagoras.mistakeNames[m.code]}: ${formatNumber(m.value)}`));
  }
  body.append(num, prompt, answer, mistakes);
  li.append(body);
  return li;
}

/** Simple drawing of the triangle with vertex letters and the right-angle mark. */
function renderFigure(p: PythagorasProblem): SVGSVGElement {
  const pts = p.figure.points;
  const xs = Object.values(pts).map((q) => q.x);
  const ys = Object.values(pts).map((q) => q.y);
  const size = Math.max(...xs, ...ys);
  const pad = size * 0.18;
  const flipY = (y: number) => Math.max(...ys) - y; // SVG y-axis points down

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `${-pad} ${-pad} ${Math.max(...xs) + 2 * pad} ${Math.max(...ys) + 2 * pad}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Driehoek ${p.vertices.join('')}`);

  const poly = document.createElementNS(SVG_NS, 'polygon');
  poly.setAttribute('points', p.vertices.map((v) => `${pts[v].x},${flipY(pts[v].y)}`).join(' '));
  svg.append(poly);

  // Right-angle mark: small square at the right-angle vertex.
  const r = pts[p.rightAngleAt];
  const [o1, o2] = p.vertices.filter((v) => v !== p.rightAngleAt).map((v) => pts[v]);
  const mark = size * 0.08;
  const unit = (q: { x: number; y: number }) => {
    const len = Math.hypot(q.x - r.x, q.y - r.y);
    return { x: ((q.x - r.x) / len) * mark, y: ((q.y - r.y) / len) * mark };
  };
  const u1 = unit(o1);
  const u2 = unit(o2);
  const sq = document.createElementNS(SVG_NS, 'polyline');
  sq.setAttribute('points', [
    `${r.x + u1.x},${flipY(r.y + u1.y)}`,
    `${r.x + u1.x + u2.x},${flipY(r.y + u1.y + u2.y)}`,
    `${r.x + u2.x},${flipY(r.y + u2.y)}`,
  ].join(' '));
  svg.append(sq);

  // Vertex letters, pushed outward from the centre of the triangle.
  const cx = xs.reduce((a, b) => a + b, 0) / 3;
  const cy = ys.reduce((a, b) => a + b, 0) / 3;
  for (const v of p.vertices) {
    const q = pts[v];
    const len = Math.hypot(q.x - cx, q.y - cy) || 1;
    const text = document.createElementNS(SVG_NS, 'text');
    text.setAttribute('x', String(q.x + ((q.x - cx) / len) * pad * 0.6));
    text.setAttribute('y', String(flipY(q.y + ((q.y - cy) / len) * pad * 0.6)));
    text.setAttribute('font-size', String(size * 0.12));
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.textContent = v;
    svg.append(text);
  }
  return svg;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

seedInput.addEventListener('change', () => render(Number(seedInput.value) || 1));
againButton.addEventListener('click', () => render(Math.floor(Math.random() * 1_000_000)));
render(Math.floor(Math.random() * 1_000_000));
