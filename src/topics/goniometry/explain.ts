/**
 * Explanation mode for goniometry: FIRMA (decision of the teacher).
 * F  Formule:      tap the sides you need (O, A, L seen from the angle),
 *                  then choose sin, cos or tan (only tan: it appears by itself).
 * I  Invullen:     fill in the numbers in the formula (as a fraction).
 * RM RekenMachine: choose what to type on the calculator; hint with 3 = 6/2.
 * A  Antwoord:     work it out and round (angle whole, side 1 decimal).
 * Texts: texts.goniometry.explain.
 */
import { countDecimals, formatNumber, parseNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { el, markWrong, numberInput } from '../shared/explain-dom';
import { makeSidesTappable, markAngle, markSide, setAngleLabel, setSideLabel } from '../shared/triangle-figure';
import { diagnose } from './diagnose';
import { gonioSideLabel, goniometryFigure, roleOf } from './figure';
import { goniometryPrompt } from './text';
import { RATIO_PARTS, type GonioProblem, type Ratio, type SideRole } from './types';

type Part = string | Node;

const TOTAL_STEPS = 4;
const ROLE_ORDER: SideRole[] = ['O', 'A', 'L'];
const RATIOS: Ratio[] = ['sin', 'cos', 'tan'];

export function renderGoniometryExplanation(
  p: GonioProblem,
  texts: Texts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): void {
  const tx = texts.goniometry.explain;
  const [top, bottom] = RATIO_PARTS[p.ratio];
  const fn = p.ratio;
  const vertex = p.angleAt;
  const degrees = formatNumber(p.angle, 0);
  const len = (role: SideRole) => formatNumber(p.lengths[role]);
  /** Left side of the answer: "BC" or "∠A". */
  const lhs = p.asked ? p.sides[p.asked] : `∠${vertex}`;
  const calc = calculations();

  // --- Screen ------------------------------------------------------------
  const card = el('div', 'card explain');
  const firma = el('div', 'firma');
  const firmaSteps = tx.firma.map(({ letter, word }) => {
    const item = el('span', 'firma-step');
    item.append(el('b', '', letter), el('span', '', word));
    firma.append(item);
    return item;
  });
  const figure = goniometryFigure(p);
  const prompt = el('p', 'prompt');
  for (const line of goniometryPrompt(p, texts)) prompt.append(el('span', '', line));
  const stepLabel = el('p', 'step-label');
  const instruction = el('p', 'instruction');
  const board = el('div', 'board');
  board.hidden = true;
  const work = el('div', 'work');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');
  card.append(el('p', 'intro', intro), firma, figure, prompt, stepLabel, instruction, board, work, feedback);
  container.replaceChildren(card);

  const clearFeedback = () => {
    feedback.className = 'feedback';
    feedback.textContent = '';
  };
  const tip = (text: string) => {
    feedback.className = 'feedback tip';
    feedback.textContent = text;
  };
  const setStep = (n: number, text: string) => {
    stepLabel.textContent = tx.step(n, TOTAL_STEPS, tx.firma[n - 1].word);
    instruction.textContent = text;
    firmaSteps.forEach((s, i) => s.classList.toggle('active', i === n - 1));
    work.replaceChildren();
    clearFeedback();
  };
  /** Wrap the work area in a form with a "Controleer" button; board inputs submit it too. */
  const checkForm = (onCheck: () => void) => {
    const form = el('form', 'check-form');
    form.noValidate = true;
    form.id = `check-${Math.random().toString(36).slice(2)}`;
    form.append(...Array.from(work.childNodes));
    const button = el('button', 'btn primary', tx.check);
    button.type = 'submit';
    form.append(button);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      onCheck();
    });
    work.replaceChildren(form);
    board.querySelectorAll('input').forEach((i) => i.setAttribute('form', form.id));
  };

  stepFormula();

  // --- Step 1: Formule ----------------------------------------------------
  function stepFormula(): void {
    // The two sides of the formula (given and asked), in the order O, A, L.
    const used = ROLE_ORDER.filter((r) => r === top || r === bottom);
    // With all three ratios the student taps O, A and L, so the sides to tap
    // do not give away the formula (decision of the teacher). With only
    // tangent: O and A.
    const needed = p.ratioSet === 'all' ? ROLE_ORDER : used;
    const tapText = (r: SideRole) => (r === 'O' ? tx.tapO(vertex) : r === 'A' ? tx.tapA(vertex) : tx.tapL);
    const wrongText = (r: SideRole) => (r === 'O' ? tx.wrongO(vertex) : r === 'A' ? tx.wrongA(vertex) : tx.wrongL);
    const done = new Set<string>();
    let index = 0;
    setStep(1, tapText(needed[0]));
    markAngle(figure, 'found');
    const removeTaps = makeSidesTappable(figure, (side) => tx.sideLabel(side), (side) => {
      if (done.has(side)) return;
      const expected = needed[index];
      if (roleOf(p, side) !== expected) {
        tip(wrongText(expected));
        return;
      }
      done.add(side);
      markSide(figure, side, `role-${expected}`);
      const label = gonioSideLabel(p, side);
      setSideLabel(figure, side, label ? `${expected}\n${label}` : expected);
      clearFeedback();
      index++;
      if (index < needed.length) {
        instruction.textContent = tapText(needed[index]);
        return;
      }
      removeTaps();
      if (p.ratioSet === 'tan') {
        showFormula();
        stepFillIn();
      } else {
        chooseFormula(used);
      }
    });
  }

  function chooseFormula(used: SideRole[]): void {
    instruction.textContent = tx.chooseFormula;
    const row = el('div', 'choice formulas');
    for (const ratio of RATIOS) {
      const [a, b] = RATIO_PARTS[ratio];
      const button = el('button', 'btn');
      button.type = 'button';
      button.append(`${ratio} =`, frac(a, b));
      button.setAttribute('aria-label', `${ratio} = ${a} / ${b}`);
      button.addEventListener('click', () => {
        if (ratio !== p.ratio) {
          tip(tx.wrongFormula(used[0], used[1]));
          return;
        }
        showFormula();
        stepFillIn();
      });
      row.append(button);
    }
    work.replaceChildren(row);
    (row.firstElementChild as HTMLElement).focus();
  }

  /** "tan ∠A = O / A" */
  function showFormula(): void {
    board.hidden = false;
    board.append(line([`${fn} ∠${vertex}`, '=', frac(top, bottom)]));
  }

  // --- Step 2: Invullen ---------------------------------------------------
  function stepFillIn(): void {
    setStep(2, tx.fillIn);
    const angleInput = p.asked ? numberInput(tx.angleInput) : null;
    const inputs = new Map<SideRole, HTMLInputElement>();
    const slot = (role: SideRole): Part => {
      if (role === p.asked) return p.sides[role];
      const input = numberInput(tx.lengthOf(role));
      inputs.set(role, input);
      return input;
    };
    const left: Part[] = angleInput ? [fn, angleInput, '°'] : [`${fn} ∠${vertex}`];
    const filled = line([...left, '=', frac(slot(top), slot(bottom))]);
    board.append(filled);
    checkForm(() => {
      inputs.forEach((input) => input.classList.remove('wrong'));
      angleInput?.classList.remove('wrong');
      if (angleInput) {
        const value = parseNumber(angleInput.value);
        if (value === null || !nearlyEqual(value, p.angle, 1e-6)) {
          markWrong(angleInput);
          tip(tx.wrongAngle(vertex));
          return;
        }
      }
      const wrong = [...inputs].filter(([role, input]) => {
        const value = parseNumber(input.value);
        return value === null || !nearlyEqual(value, p.lengths[role], 1e-6);
      });
      if (wrong.length > 0) {
        wrong.forEach(([, input]) => input.classList.add('wrong'));
        wrong[0][1].select();
        tip(tx.wrongNumbers(top, bottom));
        return;
      }
      const shown = (role: SideRole) => (role === p.asked ? p.sides[role] : len(role));
      filled.replaceChildren(...parts([
        p.asked ? `${fn} ${degrees}°` : `${fn} ∠${vertex}`, '=', frac(shown(top), shown(bottom)),
      ]));
      stepCalculator(filled);
    });
    (angleInput ?? inputs.values().next().value)?.focus();
  }

  // --- Step 3: RekenMachine -----------------------------------------------
  function stepCalculator(filled: HTMLElement): void {
    setStep(3, tx.calculator);
    // 3 = 6/2 helps to choose between times and divided by: side questions only.
    const mnemonic = el('span', 'mnemonic');
    mnemonic.setAttribute('aria-label', `${tx.mnemonic}: 3 = 6 / 2`);
    mnemonic.append('3 = ', frac('6', '2'));
    if (p.asked) filled.append(mnemonic);

    const options = [{ text: calc.correct, tip: '' }, ...calc.wrong];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    const row = el('div', 'choice calc-choices');
    for (const option of options) {
      const button = el('button', 'btn', option.text);
      button.type = 'button';
      button.addEventListener('click', () => {
        if (option.tip) {
          tip(option.tip);
          return;
        }
        mnemonic.remove();
        board.append(line([lhs, '=', calc.correct]));
        stepAnswer();
      });
      row.append(button);
    }
    work.append(row);
    (row.firstElementChild as HTMLElement).focus();
  }

  // --- Step 4: Antwoord ---------------------------------------------------
  function stepAnswer(): void {
    setStep(4, p.asked ? tx.answerSide : tx.answerAngle);
    const input = numberInput(p.asked ? tx.askedSide(lhs) : tx.askedAngle(vertex));
    const answerLine = line(p.asked ? [lhs, '=', input, p.unit] : [lhs, '=', input, '°']);
    board.append(answerLine);
    checkForm(() => {
      const value = parseNumber(input.value);
      if (value !== null && nearlyEqual(value, p.answer)) {
        const answer = p.asked ? `${formatNumber(p.answer)} ${p.unit}` : `${formatNumber(p.answer, 0)}°`;
        const sign = nearlyEqual(p.exactAnswer, p.answer, 1e-9) ? '=' : '≈';
        const calcLine = answerLine.previousElementSibling!;
        answerLine.remove();
        calcLine.replaceChildren(...parts([lhs, '=', calc.correct, sign, answer]));
        calcLine.classList.add('filled');
        if (p.asked) setSideLabel(figure, p.sides[p.asked], `${p.asked}\n${answer}`);
        else setAngleLabel(figure, answer);
        finish();
        return;
      }
      markWrong(input);
      const mistake = value === null ? null : diagnose(p, value, countDecimals(input.value));
      if (mistake === 'GON_ROUNDING') tip(p.asked ? texts.goniometry.tips.roundingSide : texts.goniometry.tips.roundingAngle);
      else if (mistake === 'GON_RADIANS') tip(texts.goniometry.tips.radians);
      else tip(tx.calcHint(calc.correct));
    });
    input.focus();
  }

  function finish(): void {
    work.replaceChildren();
    stepLabel.textContent = '';
    instruction.textContent = '';
    firmaSteps.forEach((s) => s.classList.remove('active'));
    feedback.className = 'feedback good';
    feedback.textContent = texts.practice.explanationDone;
    const next = onDone(texts.practice.next);
    card.append(next);
    next.focus();
  }

  /** What to type on the calculator: the right one and two common mistakes, each with its hint. */
  function calculations(): { correct: string; wrong: { text: string; tip: string }[] } {
    if (p.asked) {
      const known = len(p.given[0]);
      const fx = `${fn} ${degrees}°`;
      if (p.asked === top) {
        return {
          correct: `${fx} × ${known}`,
          wrong: [
            { text: `${known} ÷ ${fx}`, tip: tx.unknownOnTop },
            { text: `${fx} ÷ ${known}`, tip: tx.unknownOnTop },
          ],
        };
      }
      return {
        correct: `${known} ÷ ${fx}`,
        wrong: [
          { text: `${fx} ÷ ${known}`, tip: tx.unknownBelow },
          { text: `${known} × ${fx}`, tip: tx.unknownBelow },
        ],
      };
    }
    const a = len(top);
    const b = len(bottom);
    return {
      correct: `${fn}⁻¹(${a} ÷ ${b})`,
      wrong: [
        { text: `${fn}(${a} ÷ ${b})`, tip: tx.needInverse(fn) },
        { text: `${fn}⁻¹(${b} ÷ ${a})`, tip: tx.sameOrder },
      ],
    };
  }
}

/** A fraction: top above a line, bottom below. */
function frac(top: Part, bottom: Part): HTMLSpanElement {
  const node = el('span', 'frac');
  const num = el('span', 'frac-top');
  const den = el('span', 'frac-bottom');
  num.append(top);
  den.append(bottom);
  node.append(num, den);
  return node;
}

function parts(items: Part[]): Node[] {
  return items.map((item) => (typeof item === 'string' ? el('span', '', item) : item));
}

/** One line of the board, made of text, fractions and inputs. */
function line(items: Part[]): HTMLParagraphElement {
  const p = el('p', 'formula-line');
  p.append(...parts(items));
  return p;
}
