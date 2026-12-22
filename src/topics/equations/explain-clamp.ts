/**
 * Explanation mode of "inklemmen" (photo of the teacher), for a·x² + b·x = c
 * and √(x + a) = b.
 *
 * a·x² + b·x = c:
 * 1. Draw the line y = c in the graph.
 * 2. Read the first coordinate of the point of intersection.
 * 3. Table of x and y: try values, until the chosen value, one before it and
 *    one after it are there.
 * 4. Choose the x whose outcome is closest to c.
 * √(x + a) = b (whole solution, no graph): 1. choose a value to start with;
 * 2. go on in the table until the outcome is exactly b.
 * Texts: texts.equations.explain.clamp.
 */
import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual, roundTo } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, type ExplainFrame } from './explain-frame';
import { clampGraph } from './graph';
import { clampSolutions, clampValue, num } from './math';
import { equationAnswerText, equationText } from './text';
import type { ClampProblem, RootProblem } from './types';

type OnDone = (buttonText: string) => HTMLButtonElement;

/** Highest number of decimals of an outcome in the table. */
const DECIMALS = 2;

export function renderClampExplanation(p: ClampProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.clamp;
  const frame = explainFrame(p, texts, container, intro, 4, onDone);
  const left = equationText(p).split(' = ')[0];
  const graph = clampGraph(p, tx.graphLabel(left));
  frame.board.append(graph.svg);
  const target = num(p.c);

  // --- 1. Draw the line y = c
  frame.setStep(1, tx.drawLine(target));
  graph.svg.classList.add('tappable');
  const tolerance = (graph.window.yMax - graph.window.yMin) * 0.07;
  const onTap = (event: MouseEvent) => {
    if (Math.abs(graph.valueAt(event) - p.c) > tolerance) {
      frame.tip(tx.wrongLine(target));
      return;
    }
    graph.svg.removeEventListener('click', onTap);
    graph.svg.classList.remove('tappable');
    graph.drawLine();
    stepRead();
  };
  graph.svg.addEventListener('click', onTap);

  // --- 2. Read the first coordinate of the point of intersection
  function stepRead(): void {
    // Without a graph in the exercise either solution is fine.
    const options = p.side ? [p.answer] : clampSolutions(p);
    if (p.side) graph.markPoint(p.root);
    frame.setStep(2, p.side ? tx.read(tx.sides[p.side]) : tx.readAny);
    const input = numberInput(tx.xLabel, 'text');
    const line = el('p', 'formula-line');
    line.append('x ≈ ', input);
    frame.board.append(line);
    frame.checkForm(() => {
      const value = parseNumber(input.value);
      const answer = value === null ? undefined : options.find((o) => Math.abs(o - value) <= 1);
      if (value === null || answer === undefined) {
        markWrong(input);
        frame.tip(tx.wrongRead);
        return;
      }
      line.remove();
      stepTable(answer, roundTo(value, 1));
    });
  }

  // --- 3. The table, and 4. the choice
  function stepTable(answer: number, start: number): void {
    frame.setStep(3, tx.firstOutcome(num(start), left));
    const table = tryTable(frame, texts, { left, target: p.c, step: 1, outcome: (x) => clampValue(p, x) });
    const neighbours = [roundTo(answer - 0.1, 1), roundTo(answer + 0.1, 1)];
    const next = (): void => {
      const missing = neighbours.filter((x) => !table.has(x));
      if (!table.has(answer)) {
        frame.setStep(3, tx.closer(target));
        table.ask(null, () => null, next);
      } else if (missing.length > 0) {
        frame.setStep(3, tx.neighbours(num(answer)));
        table.ask(null, (x) => (missing.some((m) => nearlyEqual(m, x)) ? null : tx.wrongNeighbour(num(answer))), next);
      } else {
        stepChoose(answer, table.values());
      }
    };
    table.ask(start, () => null, next);
  }

  function stepChoose(answer: number, values: number[]): void {
    frame.setStep(4, tx.choose(target));
    // Only the chosen value and its neighbours, like the table in the book.
    const near = values.filter((x) => Math.abs(x - answer) < 0.15).sort((a, b) => a - b);
    frame.choose(
      near.map((x) => ({ label: `x = ${num(x)}`, tip: nearlyEqual(x, answer) ? undefined : tx.wrongChoose(target) })),
      () => {
        frame.board.append(el('p', 'solution', tx.solution(`${p.letter}\u00A0≈\u00A0${num(answer)}`)));
        frame.finish();
      },
    );
  }
}

export function renderRootExplanation(p: RootProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.clamp;
  const frame = explainFrame(p, texts, container, intro, 2, onDone);
  const left = equationText(p).split(' = ')[0];
  const table = tryTable(frame, texts, {
    left, target: p.b, step: 0, outcome: (x) => (x + p.a < 0 ? null : Math.sqrt(x + p.a)),
  });
  const next = (): void => {
    if (table.has(p.answer)) {
      frame.board.append(el('p', 'solution', tx.exact(num(p.b), equationAnswerText(p, texts))));
      frame.finish();
      return;
    }
    frame.setStep(2, tx.closer(num(p.b)));
    table.ask(null, () => null, next);
  };
  frame.setStep(1, tx.start(left));
  table.ask(null, () => null, next);
}

interface TableOptions {
  /** The left side of the equation, for the tips. */
  left: string;
  /** The outcome we are looking for. */
  target: number;
  /** Decimals of x: 1 (tenths) or 0 (whole numbers). */
  step: 0 | 1;
  /** Outcome for this x, or null when it does not exist (root of a negative number). */
  outcome(x: number): number | null;
}

/**
 * The table of tried values, like in a notebook: x above, y below, in the order
 * the student tried them, with "te klein" or "te groot" under each value.
 */
function tryTable(frame: ExplainFrame, texts: Texts, options: TableOptions) {
  const tx = texts.equations.explain.clamp;
  const scroller = el('div', 'clamp-scroll');
  const table = el('table', 'clamp-table');
  scroller.append(table);
  frame.board.append(scroller);
  const tried: number[] = [];

  const outcomeText = (x: number) => num(roundTo(options.outcome(x)!, DECIMALS));
  const verdict = (x: number) => {
    const y = options.outcome(x)!;
    if (nearlyEqual(y, options.target)) return tx.fits;
    return y < options.target ? tx.tooSmall : tx.tooBig;
  };
  const row = (name: string, cells: (string | Node)[]) => {
    const tr = el('tr');
    const head = el('th', '', name);
    if (name) head.scope = 'row';
    tr.append(head);
    for (const content of cells) {
      const td = el('td');
      td.append(content);
      tr.append(td);
    }
    return tr;
  };
  /** `extra`: the column that is being filled in. */
  const draw = (extra?: { x: string | Node; y: Node }) => {
    table.replaceChildren(
      row('x', [...tried.map(num), ...(extra ? [extra.x] : [])]),
      row('y', [...tried.map(outcomeText), ...(extra ? [extra.y] : [])]),
      row('', [...tried.map(verdict), ...(extra ? [''] : [])]),
    );
    // Many tries: the newest column stays in sight.
    scroller.scrollLeft = scroller.scrollWidth;
  };

  return {
    has: (x: number) => tried.some((t) => nearlyEqual(t, x)),
    values: () => [...tried],
    /** One new column. `fixed`: x is given already; `refuse`: a tip when this x is not wanted. */
    ask(fixed: number | null, refuse: (x: number) => string | null, next: () => void): void {
      const xInput = numberInput(tx.xLabel, 'text');
      const yInput = numberInput(tx.yLabel, 'text');
      draw({ x: fixed === null ? xInput : num(fixed), y: yInput });
      const wrong = (input: HTMLInputElement, tip: string) => {
        markWrong(input);
        frame.tip(tip);
      };
      frame.checkForm(() => {
        const x = fixed ?? parseNumber(xInput.value);
        if (x === null || !nearlyEqual(roundTo(x, options.step), x)) return wrong(xInput, options.step === 1 ? tx.oneDecimal : tx.whole);
        if (tried.some((t) => nearlyEqual(t, x))) return wrong(xInput, tx.alreadyTried);
        const refused = refuse(x);
        if (refused) return wrong(xInput, refused);
        const y = options.outcome(x);
        if (y === null) return wrong(xInput, tx.negativeRoot);
        const typed = parseNumber(yInput.value);
        // Exact, or rounded to at least one decimal.
        const decimals = Math.max(1, Math.min(countDecimals(yInput.value), 6));
        if (typed === null || !nearlyEqual(typed, roundTo(y, decimals))) {
          return wrong(yInput, tx.wrongOutcome(num(x), options.left));
        }
        tried.push(x);
        draw();
        next();
      });
    },
  };
}
