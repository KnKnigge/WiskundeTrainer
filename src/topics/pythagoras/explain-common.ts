/**
 * Shared parts of the Pythagoras explanation modes (squares table and
 * formula): the screen with the figure, step 1 (tap the sides), step 2 (which side
 * is unknown?) and the end of the explanation.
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
import { el } from '../shared/explain-dom';
import { createExplainScreen as createScreen, type ExplainScreen as SharedScreen } from '../shared/explain-screen';

export { el, markWrong, numberInput } from '../shared/explain-dom';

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
}

export interface ExplainScreen extends Omit<SharedScreen, 'setStep' | 'finish'> {
  figure: SVGSVGElement;
  setStep(n: number, text: string): void;
  /** Show the length of the asked side in the figure and end the explanation. */
  finish(answerLabel: string): void;
}

export function createExplainScreen(
  problem: PythagorasProblem,
  texts: Texts,
  tx: CommonExplainTexts,
  container: HTMLElement,
  intro: string,
  onDone: (buttonText: string) => HTMLButtonElement,
): ExplainScreen {
  const figure = pythagorasFigure(problem, `Driehoek ${problem.vertices.join('')}`);
  const screen = createScreen({ texts, container, intro, prompt: pythagorasPrompt(problem, texts), top: [figure], onDone });
  // The table or formula appears in step 3.
  screen.board.hidden = true;
  return {
    ...screen,
    figure,
    setStep: (n, text) => screen.setStep(n, tx.step(n, TOTAL_STEPS), text),
    finish(answerLabel) {
      setSideLabel(figure, problem.asked, answerLabel);
      screen.finish();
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
    if (roles.size === 2) screen.ask(tx.tapLz);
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
