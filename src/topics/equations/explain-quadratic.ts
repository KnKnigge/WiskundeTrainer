/**
 * Explanation mode of a quadratic equation a·x² + b = c (photos of the teacher).
 * 3 and 4 Kader: arrow chain. 3 and 4 Mavo: the student chooses the arrow chain or the
 * balance method each time the explanation opens.
 *
 * Arrow chain:
 * 1. Make the chain:   x —kwadrateren→ … —× 3→ … —+ 5→ 80
 * 2. Calculate back from the right, box by box. Going back from "kwadrateren"
 *    the arrow splits in two: √25 to 5 and −√25 to −5.
 * Balance method, written like the 2nd year: − 5, : 3, x² = 25, and then
 * two arrows down, √ and −√, to both solutions.
 * Texts: texts.equations.explain.quadratic.
 */
import { trackOf } from '../../core/levels';
import type { Texts } from '../../i18n/nl';
import { parseNumber } from '../../core/parse-number';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { balanceTools } from './explain-balance';
import { chainTools } from './explain-chain';
import { explainFrame, readOperation, type ExplainFrame } from './explain-frame';
import { apply, INVERSE, num, stepText, term } from './math';
import { equationAnswerText, equationText, isRounded } from './text';
import type { ChainStep, QuadraticProblem } from './types';

type OnDone = (buttonText: string) => HTMLButtonElement;

export function renderQuadraticExplanation(
  p: QuadraticProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: OnDone,
): void {
  if (trackOf(p.level) !== 'mavo') {
    renderChain(p, texts, container, intro, onDone);
    return;
  }
  const tx = texts.equations.explain.quadratic;
  const frame = explainFrame(p, texts, container, intro, 1, onDone);
  frame.ask(tx.chooseMethod);
  frame.choose([{ label: tx.chain }, { label: tx.balance }], (index) =>
    (index === 0 ? renderChain : renderBalance)(p, texts, container, intro, onDone),
  );
}

/** The buttons "÷ 2", "alleen √" and "√ en −√"; only the last one is right. */
function chooseRoot(frame: ExplainFrame, texts: Texts, next: () => void): void {
  const tx = texts.equations.explain.quadratic;
  frame.choose(
    [{ label: tx.halve, tip: tx.wrongHalve }, { label: tx.rootOnly, tip: tx.wrongRootOnly }, { label: tx.rootBoth }],
    next,
  );
}

/** Check both outcomes; the tip explains the first wrong one. */
function checkOutcomes(p: QuadraticProblem, frame: ExplainFrame, texts: Texts, inputs: HTMLInputElement[], next: () => void): void {
  const tips = texts.equations.tips;
  const expected = [p.answer, -p.answer];
  frame.checkForm(() => {
    const values = inputs.map((i) => parseNumber(i.value));
    const wrong = inputs.filter((_, i) => values[i] !== expected[i]);
    if (wrong.length > 0) {
      wrong.forEach((i) => i.classList.add('wrong'));
      markWrong(wrong[0]);
      const index = inputs.indexOf(wrong[0]);
      const value = values[index];
      const close = value !== null && isRounded(p) && Math.sign(value) === Math.sign(expected[index])
        && Math.abs(value - expected[index]) < 0.5;
      const root = `${index === 1 ? '−' : ''}√${p.square}`;
      frame.tip(close ? tips.rounding : texts.equations.explain.chain.calcHint(root));
      return;
    }
    inputs.forEach((input, i) => input.replaceWith(num(expected[i])));
    next();
  });
}

const SVG_NS = 'http://www.w3.org/2000/svg';
let markerCount = 0;

/** Two arrows from one point; coordinates are SVG lengths (px or %). */
function splitArrows(lines: [string, string, string, string][]): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  const id = `split-arrow-${++markerCount}`;
  const marker = document.createElementNS(SVG_NS, 'marker');
  const attributes = { id, viewBox: '0 0 10 12', refX: '9', refY: '6', markerWidth: '10', markerHeight: '12', markerUnits: 'userSpaceOnUse', orient: 'auto' };
  for (const [name, value] of Object.entries(attributes)) marker.setAttribute(name, value);
  const head = document.createElementNS(SVG_NS, 'path');
  head.setAttribute('d', 'M0 0L10 6L0 12z');
  head.setAttribute('fill', 'currentColor');
  marker.append(head);
  svg.append(marker);
  for (const [x1, y1, x2, y2] of lines) {
    const line = document.createElementNS(SVG_NS, 'line');
    for (const [name, value] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(name, value);
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('marker-end', `url(#${id})`);
    svg.append(line);
  }
  return svg;
}

// --- Arrow chain ------------------------------------------------------------

function renderChain(p: QuadraticProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.quadratic;
  const chain = texts.equations.explain.chain;
  const frame = explainFrame(p, texts, container, intro, 2, onDone);
  const { board } = frame;
  const { cell, arrow, opInput, valueInput, same, checkOne, isNumber } = chainTools(frame, texts);

  /** The arrows after "kwadrateren": × a (3 Mavo only) and + or − b. */
  const steps: ChainStep[] = [];
  if (p.a !== 1) steps.push({ op: '×', n: p.a });
  steps.push({ op: p.b < 0 ? '−' : '+', n: Math.abs(p.b) });
  /** The number in each box: first x², last the result. */
  const boxes = [p.square];
  for (const s of steps) boxes.push(apply(s.op, s.n, boxes[boxes.length - 1]));
  board.classList.add(steps.length === 1 ? 'quad-two' : 'quad-three');

  const arrowColumn = (i: number) => 5 + 2 * i;
  const boxColumn = (i: number) => 4 + 2 * i;
  const last = steps.length - 1;

  // --- 1. Make the chain
  frame.setStep(1, tx.firstArrow);
  cell(1, 1, 'chain-nr', '1');
  cell(1, 2, 'chain-val', p.letter);
  const squareOp = arrow(1, 3, 'right', '…');
  squareOp.classList.add('word');
  const forward = steps.map((_, i) => {
    cell(1, boxColumn(i), 'chain-val', '…');
    return arrow(1, arrowColumn(i), 'right', '…');
  });
  cell(1, boxColumn(steps.length), 'chain-val', num(p.c));
  const wrongFirst = tx.wrongFirstArrow(equationText(p));
  frame.choose(
    [{ label: tx.timesTwo, tip: wrongFirst }, { label: tx.square }, { label: tx.root, tip: wrongFirst }],
    () => {
      squareOp.textContent = steps.length === 1 ? tx.square : tx.squareArrow;
      frame.ask(tx.otherArrow);
      const inputs = steps.map((_, i) => opInput(i + 2));
      forward.forEach((op, i) => op.replaceChildren(inputs[i]));
      frame.checkForm(() => {
        const wrong = inputs.filter((input, i) => !same(input.value, steps[i]));
        if (wrong.length > 0) {
          wrong.forEach((i) => i.classList.add('wrong'));
          markWrong(wrong[0]);
          frame.tip(wrong.some((i) => readOperation(i.value) === null) ? chain.unreadableStep : chain.wrongMake);
          return;
        }
        forward.forEach((op, i) => op.replaceChildren(stepText(steps[i])));
        board.classList.add('way-back');
        cell(2, 1, 'chain-nr', '2');
        cell(2, boxColumn(steps.length), 'chain-val', num(p.c));
        stepBack(last);
      });
    },
  );

  // --- 2. Calculate back, from the right
  function stepBack(i: number): void {
    const back: ChainStep = { op: INVERSE[steps[i].op], n: steps[i].n };
    frame.setStep(2, i === last ? chain.reverseStart(num(p.c)) : chain.reverseNext);
    const op = opInput(i + 2);
    arrow(2, arrowColumn(i), 'left', op);
    checkOne(op, (v) => same(v, back), stepText(back),
      () => (readOperation(op.value) === null ? chain.unreadableStep : chain.wrongReverse),
      () => {
        frame.ask(chain.between);
        const value = valueInput();
        cell(2, boxColumn(i), 'chain-val', value);
        checkOne(value, isNumber(boxes[i]), num(boxes[i]), () => chain.calcHint(`${num(boxes[i + 1])} ${stepText(back)}`),
          () => (i > 0 ? stepBack(i - 1) : stepRoot()));
      });
  }

  function stepRoot(): void {
    frame.ask(tx.rootBack);
    chooseRoot(frame, texts, () => {
      frame.ask(tx.outcomes);
      // Both hang below row 2, so the arrows start at the height of that row.
      const split = cell(2, 3, 'chain-split');
      split.style.gridRow = '2 / span 2';
      split.append(
        splitArrows([['100%', '52', '4', '24'], ['100%', '52', '4', '80']]),
        el('span', 'split-up', `√${p.square}`),
        el('span', 'split-down', `−√${p.square}`),
      );
      const inputs = [numberInput(chain.numberLabel, 'text'), numberInput(chain.numberLabel, 'text')];
      const outcomes = cell(2, 2, 'chain-outcomes');
      outcomes.style.gridRow = '2 / span 2';
      for (const input of inputs) {
        const box = el('span', 'chain-val');
        box.append(input);
        outcomes.append(box);
      }
      checkOutcomes(p, frame, texts, inputs, () => {
        board.append(el('p', 'chain-wide formula-line', tx.solutions(equationAnswerText(p, texts))));
        frame.finish();
      });
    });
  }
}

// --- Balance method -----------------------------------------------------------

function renderBalance(p: QuadraticProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.quadratic;
  const bal = texts.equations.explain.balance;
  const frame = explainFrame(p, texts, container, intro, 3, onDone);
  const { board } = frame;
  const squared = `${p.letter}²`;
  const { gridRow, numInput, actionRow, fillIn } = balanceTools(frame, squared, texts);
  const left = term(p.a, squared);
  const product = p.a * p.square;

  gridRow('', [equationText(p).split(' = ')[0]], '=', [num(p.c)]);

  // --- 1. The number on the left to 0
  frame.setStep(1, bal.numberLeft);
  const op = p.b > 0 ? '−' : '+';
  const n = Math.abs(p.b);
  actionRow('1', { op, n, letter: '' }, bal.wrongNumberLeft(num(p.b)), () =>
    fillIn((slot) => [[left], [slot(product)]], [bal.calcHint(`${num(p.c)} ${op} ${n}`)], stepDivide),
  );

  // --- 2. Divide by the number in front of x²
  function stepDivide(): void {
    frame.setStep(2, bal.divide(squared));
    actionRow('2', { op: '÷', n: p.a, letter: '' }, bal.wrongDivide(left, squared), () =>
      fillIn((slot) => [[squared], [slot(p.square)]], [bal.calcHint(`${product} ÷ ${p.a}`)], stepRoot),
    );
  }

  // --- 3. The root: two arrows down, √ and −√
  function stepRoot(): void {
    frame.setStep(3, tx.rootBalance(num(p.square)));
    chooseRoot(frame, texts, () => {
      frame.ask(tx.outcomes);
      const split = el('div', 'balance-split');
      const arrows = el('div', 'split-arrows');
      const inputs = [numInput(bal.numberLabel), numInput(bal.numberLabel)];
      const is = isRounded(p) ? '≈' : '=';
      const outcomes = el('div', 'split-outcomes');
      inputs.forEach((input, i) => {
        const box = el('span');
        box.append(el('span', '', `${p.letter} = ${i === 1 ? '−' : ''}√${p.square}`));
        const value = el('span', 'nowrap', `${is} `);
        value.append(input);
        box.append(value);
        outcomes.append(box);
      });
      split.append(arrows, outcomes);
      board.append(split);
      // The two arrows start right under the "=" sign of x² = …
      const box = arrows.getBoundingClientRect();
      const equals = board.querySelector('.eq-is')!.getBoundingClientRect();
      const start = equals.left + equals.width / 2 - box.left;
      const ends = [box.width * 0.14, box.width * 0.74];
      arrows.append(splitArrows(ends.map((end) => [String(start), '2', String(end), '46'])));
      ['√', '−√'].forEach((text, i) => {
        const label = el('span', '', text);
        const middle = (start + ends[i]) / 2;
        if (i === 0) label.style.right = `${box.width - middle + 8}px`;
        else label.style.left = `${middle + 8}px`;
        arrows.append(label);
      });
      checkOutcomes(p, frame, texts, inputs, () => {
        board.append(el('p', 'solution', tx.solutions(equationAnswerText(p, texts))));
        frame.finish();
      });
    });
  }
}
