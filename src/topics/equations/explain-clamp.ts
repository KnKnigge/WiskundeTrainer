/**
 * Explanation mode of "inklemmen" (photos of the teacher), for a·x² + b·x = c,
 * √(x + a) = b and, in the 4th year, two formulas in a double table.
 *
 * a·x² + b·x = c:
 * 1. Draw the line y = c in the graph.
 * 2. Read the first coordinate of the point of intersection.
 * 3. Table of x and y: try values, until the chosen value, one before it and
 *    one after it are there.
 * 4. Choose the x whose outcome is closest to c.
 * Two formulas (double table):
 * 1. Estimate the first coordinate of the point of intersection in the graph.
 * 2. Table with x and the y of both formulas, as above.
 * 3. Choose the x with the smallest difference between the y values.
 * √(x + a) = b (whole solution, no graph): 1. choose a value to start with;
 * 2. go on in the table until the outcome is exactly b.
 * Texts: texts.equations.explain.clamp.
 */
import { countDecimals, parseNumber } from '../../core/parse-number';
import { nearlyEqual, roundTo } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { explainFrame, type ExplainFrame } from './explain-frame';
import { clampGraph, doubleGraph } from './graph';
import { clampSolutions, clampValue, doubleValues, num } from './math';
import { doubleFormulas, equationAnswerText, equationText } from './text';
import type { ClampProblem, DoubleProblem, RootProblem } from './types';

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
    graph.drawLevel(p.c, p.b <= 0);
    // Without a graph in the exercise either solution is fine.
    if (p.side) graph.markPoint(p.root, p.c);
    const options = p.side ? [p.answer] : clampSolutions(p);
    stepRead(frame, texts, 2, p.letter, p.side ? tx.read(tx.sides[p.side]) : tx.readAny, options, 1, stepTable);
  };
  graph.svg.addEventListener('click', onTap);

  // --- 3. The table, and 4. the choice
  function stepTable(answer: number, start: number): void {
    const verdict = (x: number) => {
      const y = clampValue(p, x);
      if (nearlyEqual(y, p.c)) return tx.fits;
      return y < p.c ? tx.tooSmall : tx.tooBig;
    };
    clampInTable(frame, texts, {
      letter: p.letter, answer, start, step: 3,
      rows: [{ name: 'y', formula: left, outcome: (x) => clampValue(p, x) }],
      verdict,
      first: tx.firstOutcome(`${p.letter} = ${num(start)}`, left),
      closer: tx.closer(target, p.letter),
      choose: tx.choose(target),
      wrongChoose: tx.wrongChoose(target),
    });
  }
}

export function renderDoubleExplanation(p: DoubleProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.clamp;
  const frame = explainFrame(p, texts, container, intro, 3, onDone);
  const names = doubleFormulas(p);
  const graph = doubleGraph(p, names, tx.graphsLabel(...names));
  frame.board.append(graph.svg);
  const single = p.roots.length === 1;
  const either = !single && !p.side;
  if (!either) graph.markPoint(p.root, doubleValues(p, p.root)[1]!);

  // --- 1. Estimate, in the graph
  const instruction = single ? tx.readOnly : p.side ? tx.read(tx.sides[p.side]) : tx.readAny;
  const options = either ? p.roots.map((r) => roundTo(r, 1)) : [p.answer];
  // On a wide axis (stories) reading is less precise.
  const tolerance = Math.max(1, (graph.window.xMax - graph.window.xMin) * 0.06);
  stepRead(frame, texts, 1, p.letter, instruction, options, tolerance, (answer, start) => {
    // --- 2. The double table, and 3. the choice
    clampInTable(frame, texts, {
      letter: p.letter, answer, start, step: 2,
      rows: names.map((name, i) => ({ name, formula: name, outcome: (x) => doubleValues(p, x)[i] })),
      first: tx.firstBoth(`${p.letter} = ${num(start)}`),
      closer: tx.closerBoth(p.letter, p.output),
      choose: tx.chooseBoth(p.letter, p.output),
      wrongChoose: tx.wrongChooseBoth(p.letter, p.output),
    });
  });
}

export function renderRootExplanation(p: RootProblem, texts: Texts, container: HTMLElement, intro: string, onDone: OnDone): void {
  const tx = texts.equations.explain.clamp;
  const frame = explainFrame(p, texts, container, intro, 2, onDone);
  const left = equationText(p).split(' = ')[0];
  const outcome = (x: number) => (x + p.a < 0 ? null : Math.sqrt(x + p.a));
  const table = tryTable(frame, texts, {
    letter: p.letter, decimals: 0,
    rows: [{ name: 'y', formula: left, outcome }],
    verdict: (x) => (nearlyEqual(outcome(x)!, p.b) ? tx.fits : outcome(x)! < p.b ? tx.tooSmall : tx.tooBig),
  });
  const next = (): void => {
    if (table.has(p.answer)) {
      frame.board.append(el('p', 'solution', tx.exact(num(p.b), equationAnswerText(p, texts))));
      frame.finish();
      return;
    }
    frame.setStep(2, tx.closer(num(p.b), p.letter));
    table.ask(null, () => null, next);
  };
  frame.setStep(1, tx.start(left));
  table.ask(null, () => null, next);
}

/** Read (estimate) the first coordinate of a point of intersection. `next` gets the solution and the estimate. */
function stepRead(
  frame: ExplainFrame, texts: Texts, step: number, letter: string, instruction: string,
  options: number[], tolerance: number, next: (answer: number, start: number) => void,
): void {
  const tx = texts.equations.explain.clamp;
  frame.setStep(step, instruction);
  const input = numberInput(tx.valueLabel(letter), 'text');
  const line = el('p', 'formula-line');
  line.append(`${letter} ≈ `, input);
  frame.board.append(line);
  frame.checkForm(() => {
    const value = parseNumber(input.value);
    const answer = value === null ? undefined : options.find((o) => Math.abs(o - value) <= tolerance);
    if (value === null || answer === undefined) {
      markWrong(input);
      frame.tip(tx.wrongRead(letter));
      return;
    }
    line.remove();
    next(answer, roundTo(value, 1));
  });
}

/** A long formula may only break after "y =". */
const breakAfterEquals = (formula: string) => formula.replace(/ /g, '\u00A0').replace('=\u00A0', '= ');

interface TableRow {
  /** In front of the row: "y" or a whole formula. */
  name: string;
  /** For the tips, e.g. "2x² + 3x". */
  formula: string;
  /** Outcome for this x, or null when it does not exist (root of a negative number). */
  outcome(x: number): number | null;
}

interface TableOptions {
  letter: string;
  rows: TableRow[];
  /** Decimals of x: tenths or whole numbers. */
  decimals: 0 | 1;
  /** A word under each value, e.g. "te klein". */
  verdict?(x: number): string;
}

interface ClampOptions extends Omit<TableOptions, 'decimals'> {
  answer: number;
  /** The estimate, the first value in the table. */
  start: number;
  /** Step number of the table; the choice is the next step. */
  step: number;
  first: string;
  closer: string;
  choose: string;
  wrongChoose: string;
}

/** Fill the table until the answer and the values one tenth before and after it are there; then choose. */
function clampInTable(frame: ExplainFrame, texts: Texts, o: ClampOptions): void {
  const tx = texts.equations.explain.clamp;
  const { answer, letter, step } = o;
  frame.setStep(step, o.first);
  const table = tryTable(frame, texts, { ...o, decimals: 1 });
  const neighbours = [roundTo(answer - 0.1, 1), roundTo(answer + 0.1, 1)];
  const next = (): void => {
    const missing = neighbours.filter((x) => !table.has(x));
    if (!table.has(answer)) {
      frame.setStep(step, o.closer);
      table.ask(null, () => null, next);
    } else if (missing.length > 0) {
      frame.setStep(step, tx.neighbours(num(answer)));
      table.ask(null, (x) => (missing.some((m) => nearlyEqual(m, x)) ? null : tx.wrongNeighbour(num(answer))), next);
    } else {
      choose();
    }
  };
  const choose = (): void => {
    frame.setStep(step + 1, o.choose);
    // Only the chosen value and its neighbours, like the table in the book.
    const near = [neighbours[0], answer, neighbours[1]];
    frame.choose(
      near.map((x) => ({ label: `${letter} = ${num(x)}`, tip: x === answer ? undefined : o.wrongChoose })),
      () => {
        frame.board.append(el('p', 'solution', tx.solution(`${letter}\u00A0≈\u00A0${num(answer)}`)));
        frame.finish();
      },
    );
  };
  table.ask(o.start, () => null, next);
}

/**
 * The table of tried values, like in a notebook: x above, the outcome(s) below,
 * in the order the student tried them.
 */
function tryTable(frame: ExplainFrame, texts: Texts, options: TableOptions) {
  const tx = texts.equations.explain.clamp;
  const { rows, letter, verdict } = options;
  const scroller = el('div', 'clamp-scroll');
  const table = el('table', rows.length > 1 ? 'clamp-table double' : 'clamp-table');
  scroller.append(table);
  frame.board.append(scroller);
  const tried: number[] = [];

  const row = (name: string, cells: (string | Node)[], className = '') => {
    const tr = el('tr', className);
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
  const draw = (extra?: { x: string | Node; outcomes: Node[] }) => {
    table.replaceChildren(
      row(letter, [...tried.map(num), ...(extra ? [extra.x] : [])]),
      ...rows.map((r, i) =>
        row(breakAfterEquals(r.name), [...tried.map((x) => num(roundTo(r.outcome(x)!, DECIMALS))), ...(extra ? [extra.outcomes[i]] : [])]),
      ),
    );
    if (verdict) table.append(row('', [...tried.map(verdict), ...(extra ? [''] : [])], 'verdict'));
    // Many tries: the newest column stays in sight.
    scroller.scrollLeft = scroller.scrollWidth;
  };

  return {
    has: (x: number) => tried.some((t) => nearlyEqual(t, x)),
    /** One new column. `fixed`: x is given already; `refuse`: a tip when this x is not wanted. */
    ask(fixed: number | null, refuse: (x: number) => string | null, next: () => void): void {
      const xInput = numberInput(tx.valueLabel(letter), 'text');
      const inputs = rows.map((r) => numberInput(tx.outcomeLabel(r.name), 'text'));
      draw({ x: fixed === null ? xInput : num(fixed), outcomes: inputs });
      const wrong = (input: HTMLInputElement, tip: string) => {
        markWrong(input);
        frame.tip(tip);
      };
      frame.checkForm(() => {
        const x = fixed ?? parseNumber(xInput.value);
        if (x === null || !nearlyEqual(roundTo(x, options.decimals), x)) return wrong(xInput, options.decimals === 1 ? tx.oneDecimal : tx.whole);
        if (tried.some((t) => nearlyEqual(t, x))) return wrong(xInput, tx.alreadyTried);
        const refused = refuse(x);
        if (refused) return wrong(xInput, refused);
        for (const [i, r] of rows.entries()) {
          const y = r.outcome(x);
          if (y === null) {
            // An estimate outside the domain: let the student choose another value.
            if (fixed !== null) this.ask(null, refuse, next);
            const input = fixed === null ? xInput : table.querySelector('input')!;
            return wrong(input, tx.negativeRoot(letter));
          }
          const typed = parseNumber(inputs[i].value);
          // Exact, or rounded to at least one decimal.
          const decimals = Math.max(1, Math.min(countDecimals(inputs[i].value), 6));
          if (typed === null || !nearlyEqual(typed, roundTo(y, decimals))) {
            return wrong(inputs[i], tx.wrongOutcome(`${letter} = ${num(x)}`, r.formula));
          }
        }
        tried.push(x);
        draw();
        next();
      });
    },
  };
}
