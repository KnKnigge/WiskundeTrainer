/**
 * Shared parts of the Pythagoras explanation modes (squares table and
 * formula): the screen layout, step 1 (tap the sides), step 2 (which side
 * is unknown?), the "Controleer" form and the end of the explanation.
 * Each method fills the "board" (table or formula lines) and adds its own
 * steps 3 to 5.
 */
import { formatNumber } from '../../core/parse-number';
import { nearlyEqual } from '../../core/rounding';
import type { Texts } from '../../i18n/nl';
import { diagnose } from './diagnose';
import type { ExplainModel, Role } from './explain-model';
import { makeSidesTappable, markSide, pythagorasFigure, setSideLabel, sideLengthLabel } from './figure';
import { pythagorasPrompt } from './text';
import type { PythagorasProblem } from './types';

export const TOTAL_STEPS = 5;

/** Texts both methods need (each method has its own copy in the language file). */
export interface CommonExplainTexts {
  step(n: number, total: number): string;
  tapRhz: string;
  tapLz: string;
  wrongSide: string;
  sideLabel(side: string): string;
  whichSide: string;
  wrongWhich: string;
  rhz: string;
  lz: string;
  check: string;
}

export interface ExplainScreen {
  card: HTMLDivElement;
  figure: SVGSVGElement;
  /** The area for the table or the formula lines. */
  board: HTMLDivElement;
  work: HTMLDivElement;
  setStep(n: number, text: string): void;
  tip(text: string): void;
  clearFeedback(): void;
  /** Wrap the work area in a form with a "Controleer" button; inputs in the board submit it too. */
  checkForm(onCheck: () => void): void;
  /** Show the length of the asked side in the figure and the closing message with the next button. */
  finish(answerLabel: string, onDone: (buttonText: string) => HTMLButtonElement): void;
}

export function createExplainScreen(
  problem: PythagorasProblem,
  texts: Texts,
  tx: CommonExplainTexts,
  container: HTMLElement,
  intro: string,
): ExplainScreen {
  const card = el('div', 'card explain');
  const figure = pythagorasFigure(problem, `Driehoek ${problem.vertices.join('')}`);
  const prompt = el('p', 'prompt');
  for (const line of pythagorasPrompt(problem, texts)) prompt.append(el('span', '', line));
  const stepLabel = el('p', 'step-label');
  const instruction = el('p', 'instruction');
  const board = el('div', 'board');
  board.hidden = true;
  const work = el('div', 'work');
  const feedback = el('div', 'feedback');
  feedback.setAttribute('role', 'status');
  card.append(el('p', 'intro', intro), figure, prompt, stepLabel, instruction, board, work, feedback);
  container.replaceChildren(card);

  const clearFeedback = () => {
    feedback.className = 'feedback';
    feedback.textContent = '';
  };

  return {
    card,
    figure,
    board,
    work,
    setStep(n, text) {
      stepLabel.textContent = tx.step(n, TOTAL_STEPS);
      instruction.textContent = text;
      work.replaceChildren();
      clearFeedback();
    },
    tip(text) {
      feedback.className = 'feedback tip';
      feedback.textContent = text;
    },
    clearFeedback,
    checkForm(onCheck) {
      const form = el('form', 'check-form');
      form.noValidate = true;
      form.append(...Array.from(work.childNodes));
      const button = el('button', 'btn primary', tx.check);
      button.type = 'submit';
      form.append(button);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        onCheck();
      });
      work.replaceChildren(form);
      form.id = `check-${Math.random().toString(36).slice(2)}`;
      board.querySelectorAll('input').forEach((i) => i.setAttribute('form', form.id));
    },
    finish(answerLabel, onDone) {
      setSideLabel(figure, problem.asked, answerLabel);
      work.replaceChildren();
      stepLabel.textContent = '';
      instruction.textContent = '';
      feedback.className = 'feedback good';
      feedback.textContent = texts.practice.explanationDone;
      const next = onDone(texts.practice.next);
      card.append(next);
      next.focus();
    },
  };
}

/** Step 1: tap the two legs, then the hypotenuse. */
export function stepTapSides(
  screen: ExplainScreen,
  problem: PythagorasProblem,
  model: ExplainModel,
  tx: CommonExplainTexts,
  onComplete: () => void,
): void {
  const hypotenuse = model.rows[2].side;
  const roles = new Map<string, Role>();
  screen.setStep(1, tx.tapRhz);
  const instruction = screen.card.querySelector('.instruction')!;
  const removeTaps = makeSidesTappable(screen.figure, (side) => tx.sideLabel(side), (side) => {
    const phase: Role = roles.size < 2 ? 'RHZ' : 'LZ';
    const isLz = side === hypotenuse;
    if ((phase === 'RHZ' && isLz) || (phase === 'LZ' && !isLz)) {
      if (!roles.has(side)) screen.tip(tx.wrongSide);
      return;
    }
    if (roles.has(side)) return;
    roles.set(side, phase);
    markSide(screen.figure, side, phase === 'RHZ' ? 'rhz' : 'lz');
    setSideLabel(screen.figure, side, `${roleName(tx, phase)}\n${sideLengthLabel(problem, side)}`);
    screen.clearFeedback();
    if (roles.size === 2) instruction.textContent = tx.tapLz;
    if (roles.size === 3) {
      removeTaps();
      onComplete();
    }
  });
}

/** Step 2: which side is unknown? */
export function stepWhichSide(
  screen: ExplainScreen,
  model: ExplainModel,
  tx: CommonExplainTexts,
  onComplete: () => void,
): void {
  screen.setStep(2, tx.whichSide);
  const row = el('div', 'choice');
  for (const role of ['RHZ', 'LZ'] as Role[]) {
    const button = el('button', 'btn', roleName(tx, role));
    button.type = 'button';
    button.addEventListener('click', () => {
      if (role === model.askedRole) onComplete();
      else screen.tip(tx.wrongWhich);
    });
    row.append(button);
  }
  screen.work.append(row);
  (row.firstElementChild as HTMLElement).focus();
}

/** How a role is written in this method: "RHZ" (table) or "rhz" (formula). */
export function roleName(tx: CommonExplainTexts, role: Role): string {
  return role === 'RHZ' ? tx.rhz : tx.lz;
}

/** A number with at most 2 decimals (squares of lengths with 1 decimal). */
export const fmt2 = (n: number) => formatNumber(n, 2);

export function numberInput(ariaLabel: string): HTMLInputElement {
  const input = el('input', 'num');
  Object.assign(input, { type: 'text', inputMode: 'decimal', autocomplete: 'off' });
  input.setAttribute('aria-label', ariaLabel);
  input.setAttribute('enterkeyhint', 'done');
  input.spellcheck = false;
  return input;
}

/** Mark an input as wrong and select its text, so the student can retype. */
export function markWrong(input: HTMLInputElement): void {
  input.classList.add('wrong');
  input.select();
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/**
 * Tip after a wrong side length in step 5: forgot the root, rounding, or
 * otherwise a hint how to tackle it ("√40 ≈ …").
 */
export function rootTip(
  problem: PythagorasProblem,
  model: ExplainModel,
  value: number | null,
  tips: { forgotRoot: string; rounding: string },
  rootHint: (n: string, sign: string) => string,
): string {
  if (value !== null && nearlyEqual(value, model.result, 1e-6)) return tips.forgotRoot;
  if (value !== null && diagnose(problem, value) === 'PYT_ROUNDING') return tips.rounding;
  return rootHint(fmt2(model.result), model.exactRoot ? '=' : '≈');
}
