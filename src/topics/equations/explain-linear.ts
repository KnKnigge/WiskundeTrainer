/**
 * Explanation mode for Havo: two lines and their point of intersection, in the
 * steps of the book (photos of the teacher).
 * - Rewriting: "y = ..." for each formula with the balance method.
 * - Set the formulas equal, solve with the balance method, check, and write
 *   down the coordinates of the point of intersection.
 * - Inequality: then the graphs. On which side of the point is the graph
 *   lower (or higher)? That gives the solution.
 * Texts: texts.equations.explain.linear.
 */
import type { Texts } from '../../i18n/nl';
import { el, markWrong } from '../shared/explain-dom';
import { balanceTools, controlStep, pointStep, solveSteps } from './explain-balance';
import { explainFrame, parts } from './explain-frame';
import { readLinear } from './fractions';
import { linesGraph } from './graph';
import { RELATIONS, isLess, solutionRelation } from './linear';
import { term } from './math';
import { createNotation, tidyFormula } from './notation';
import { equationText, formulas, numberStyle, solutionText } from './text';
import { nearlyEqual } from '../../core/rounding';
import type { LineSource, LinearProblem } from './types';

const oneLine = (text: string) => text.replace(/ /g, '\u00A0');

export function renderLinearExplanation(
  p: LinearProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): void {
  const tx = texts.equations.explain.linear;
  const bal = texts.equations.explain.balance;
  const { a, b, c, d, letter, output } = p;
  const notation = createNotation(numberStyle(p));
  const fmt = notation.style;
  const sources = (p.sources ?? []).filter((s) => s !== null) as LineSource[];
  const rewriting = sources.reduce((n, s) => n + (s.q === 1 ? 1 : 2), 0);
  // Equal, letter, number, (divide), check, coordinates; inequality: graph and solution.
  const total = rewriting + (a - c === 1 ? 5 : 6) + (p.kind === 'inequality' ? 2 : 0);
  const frame = explainFrame(p, texts, container, intro, total, onDone);
  const { board } = frame;
  const tools = balanceTools(frame, letter, texts, notation);
  board.classList.add('decimals');
  let step = 0;
  const setStep = (question: string) => frame.setStep(++step, question);

  /** A field for a whole formula, e.g. "5x − 10". */
  const formulaInput = (label: string) => {
    const input = tools.numInput(label);
    input.classList.add('formula');
    return input;
  };
  const isFormula = (input: HTMLInputElement, m: number, n: number) => {
    const read = readLinear(input.value, letter);
    return read !== null && nearlyEqual(read.coef, m) && nearlyEqual(read.constant, n);
  };

  /** The right formula as the student typed it. */
  const acceptFormula = (input: HTMLInputElement) => {
    const text = tidyFormula(input.value);
    notation.remember(text);
    return text;
  };

  if (p.kind === 'rewrite') rewrite(0);
  else stepEquate();

  // --- Rewriting: y = ... --------------------------------------------------
  function rewrite(index: number): void {
    if (index === 2) {
      stepEquate();
      return;
    }
    const source = p.sources![index];
    if (!source) {
      rewrite(index + 1);
      return;
    }
    const { p: coef, q, r } = source;
    const result = index === 0 ? { m: a, n: b } : { m: c, n: d };
    const left = `${term(coef, letter, fmt)} ${q < 0 ? '−' : '+'} ${term(Math.abs(q), output, fmt)}`;
    setStep(tx.removeLetter(output, term(coef, letter, fmt)));
    tools.gridRow('', [left], '=', [fmt(r)], 'eq-new');
    const op = coef > 0 ? '−' : '+';
    tools.actionRow('', { op, n: Math.abs(coef), letter }, tx.wrongRemoveLetter(term(coef, letter, fmt), letter), () => {
      frame.ask(tx.newFormula);
      const input = formulaInput(tx.formulaLabel);
      const cells = tools.gridRow('', [term(q, output, fmt)], '=', [input]);
      frame.checkForm(() => {
        if (!isFormula(input, -coef, r)) {
          markWrong(input);
          frame.tip(tx.wrongRewrite(`${fmt(r)} ${op} ${term(Math.abs(coef), letter, fmt)}`));
          return;
        }
        cells[3].replaceChildren(...parts([acceptFormula(input)]));
        if (q === 1) rewrite(index + 1);
        else divide();
      });
    });

    function divide(): void {
      setStep(bal.divide(output));
      tools.actionRow('', { op: '÷', n: q, letter: '' }, bal.wrongDivide(term(q, output, fmt), output), () => {
        frame.ask(tx.newFormula);
        const input = formulaInput(tx.formulaLabel);
        const cells = tools.gridRow('', [output], '=', [input]);
        frame.checkForm(() => {
          if (!isFormula(input, result.m, result.n)) {
            markWrong(input);
            frame.tip(tx.divideAll(fmt(q)));
            return;
          }
          cells[3].replaceChildren(...parts([acceptFormula(input)]));
          rewrite(index + 1);
        });
      });
    }
  }

  // --- Set the two sides equal ------------------------------------------------
  function stepEquate(): void {
    const inequality = p.kind === 'inequality';
    setStep(inequality ? tx.makeEquation(p.relation!) : bal.equate);
    const inputs = [formulaInput(bal.left), formulaInput(bal.right)];
    const cells = tools.gridRow('', [inputs[0]], '=', [inputs[1]], 'eq-new');
    frame.checkForm(() => {
      const lines = [[a, b], [c, d]];
      // Left and right the other way round is right too.
      const swapped = isFormula(inputs[0], c, d) && isFormula(inputs[1], a, b);
      const wrong = swapped ? [] : inputs.filter((input, i) => !isFormula(input, lines[i][0], lines[i][1]));
      if (wrong.length > 0) {
        wrong.forEach((input) => input.classList.add('wrong'));
        markWrong(wrong[0]);
        frame.tip(inequality ? tx.wrongMakeEquation : bal.wrongEquate(output));
        return;
      }
      cells[1].replaceChildren(...parts([acceptFormula(inputs[0])]));
      cells[3].replaceChildren(...parts([acceptFormula(inputs[1])]));
      const equation = { a, b, c, d, letter, x: p.answer };
      solveSteps(frame, tools, equation, texts, setStep, () =>
        controlStep(frame, tools, equation, texts, setStep, () =>
          pointStep(frame, tools, { x: p.answer, y: p.secondCoordinate, question: tx.point, line: tx.pointLine }, texts, setStep, () =>
            inequality ? stepGraph() : frame.finish(),
          ),
        ),
      );
    });
  }

  // --- Inequality: the graphs --------------------------------------------------
  function stepGraph(): void {
    const legend = formulas(p);
    const graph = linesGraph(p, texts.equations.explain.clamp.graphsLabel(...legend));
    // Non-breaking spaces: a formula stays on one line.
    const names = legend.map(oneLine);
    graph.markPoint(p.answer, p.secondCoordinate);
    const figure = el('div', 'control');
    const key = el('p', 'graph-key');
    names.forEach((name, i) => key.append(el('span', i === 0 ? 'curve' : 'curve second', name)));
    figure.append(graph.svg, key);
    board.append(figure);
    const lower = isLess(p.relation!);
    const solution = solutionRelation(p);
    const x = fmt(p.answer);
    setStep(tx.whichSide(names[0], names[1], lower));
    const wrong = tx.wrongSide(names[0], lower);
    frame.choose(
      [
        { label: tx.leftOf(letter, x), tip: isLess(solution) ? undefined : wrong },
        { label: tx.rightOf(letter, x), tip: isLess(solution) ? wrong : undefined },
      ],
      () => {
        board.append(el('p', 'solution', tx.sideLine(isLess(solution) ? tx.leftOf(letter, x) : tx.rightOf(letter, x), names[0], names[1], lower)));
        stepSolution();
      },
    );
  }

  function stepSolution(): void {
    setStep(tx.solution(oneLine(equationText(p))));
    const right = solutionRelation(p);
    frame.choose(
      RELATIONS.map((relation) => ({
        label: `${letter} ${relation} ${fmt(p.answer)}`,
        tip: relation === right ? undefined : isLess(relation) === isLess(right) ? tx.wrongStrict(p.relation!) : tx.wrongDirection(letter, fmt(p.answer)),
      })),
      () => {
        board.append(el('p', 'solution', tx.solutionLine(oneLine(solutionText(p, fmt)))));
        frame.finish();
      },
    );
  }
}
