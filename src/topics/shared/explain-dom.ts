/** Small DOM helpers for the practice screen and the explanation modes. */
import { fillText } from './math-text';

/**
 * A small input for a number. Keyboard "decimal" has no minus sign on every
 * phone: use "text" where negative numbers or operations can be typed.
 */
export function numberInput(ariaLabel: string, keyboard: 'decimal' | 'text' = 'decimal'): HTMLInputElement {
  const input = el('input', 'num');
  Object.assign(input, { type: 'text', inputMode: keyboard, autocomplete: 'off' });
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
  // The parts of a button stand next to each other: keep its text together.
  if (text && tag === 'button') node.append(el('span', '', text));
  else if (text) fillText(node, text);
  return node;
}
