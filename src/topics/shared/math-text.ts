/**
 * Text with fractions on the screen: numerator above denominator (wish of the
 * teacher). In strings a fraction is written as "½" or as "3⁄5" (with the
 * fraction slash); a whole number in front of it is joined with JOIN.
 */
export const SLASH = '\u2044';
/** Invisible plus between a whole number and its fraction: 1½ as "1", JOIN, "1⁄2". */
export const JOIN = '\u2064';

const GLYPHS: Record<string, [string, string]> = { '½': ['1', '2'], '¼': ['1', '4'], '¾': ['3', '4'], '⅓': ['1', '3'], '⅔': ['2', '3'] };
const FRACTION = new RegExp(`${JOIN}?(?:([½¼¾⅓⅔])|(\\d+|…)${SLASH}(\\d+))`, 'g');

/** Put text in a node; every fraction gets its numerator above its denominator. */
export function fillText(node: Element, text: string): void {
  node.textContent = '';
  let from = 0;
  for (const match of text.matchAll(FRACTION)) {
    const [top, bottom] = match[1] ? GLYPHS[match[1]] : [match[2], match[3]];
    const fraction = document.createElement('span');
    fraction.className = 'mfrac';
    fraction.setAttribute('role', 'math');
    fraction.setAttribute('aria-label', `${top}/${bottom}`);
    for (const part of [top, bottom]) {
      const line = document.createElement('span');
      line.textContent = part;
      fraction.append(line);
    }
    node.append(text.slice(from, match.index), fraction);
    from = match.index + match[0].length;
  }
  node.append(text.slice(from));
}
