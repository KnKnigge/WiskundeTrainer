/** Small DOM helpers for the explanation modes of all topics. */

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
  if (text) node.textContent = text;
  return node;
}
