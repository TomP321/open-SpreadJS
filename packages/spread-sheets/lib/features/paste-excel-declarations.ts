import type { DraftStyle } from './paste-excel-types.ts';
import { toPx } from './paste-excel-font.ts';
import { toRgb } from './paste-excel-color.ts';
import { unescapeFormat, MSO_NAMED_FORMATS } from './paste-excel-format.ts';

/** Apply one `a:b;c:d` declaration list onto a style object. */
export function applyDeclarations(
  style: DraftStyle,
  declarations: string,
  flavor = false,
): void {
  for (const part of declarations.split(';')) {
    const at = part.indexOf(':');
    if (at < 1) continue;
    const name = part.slice(0, at).trim().toLowerCase();
    const value = part.slice(at + 1).trim();
    if (!value) continue;
    switch (name) {
      case 'mso-number-format': {
        const format = unescapeFormat(value);
        style.formatter = MSO_NAMED_FORMATS[format] ?? format;
        break;
      }
      case 'font': {
        // The trial writes its own copy as `font: bold 9pt Calibri` — the shorthand has to come
        // apart into the same pieces a long-hand declaration fills.
        let rest = ` ${value.trim()} `;
        if (/\bitalic\b|\boblique\b/i.test(rest)) style.fontStyle = 'italic';
        rest = rest.replace(/\b(italic|oblique)\b/gi, ' ');
        if (/\bbold\b|\bbolder\b|\b[789]00\b/i.test(rest))
          style.fontWeight = '700';
        else if (/\bnormal\b|\b[1-6]00\b/.test(rest))
          style.fontWeight = undefined;
        rest = rest.replace(/\b(bold|bolder|normal|[1-9]00)\b/g, ' ');
        const size = /(-?[\d.]+(?:pt|px))/i.exec(rest);
        if (size) {
          style.sizePx = toPx(size[1]);
          rest = rest.replace(size[1], ' ');
        }
        const family = rest.replace(/\s+/g, ' ').trim();
        if (family) style.family = family;
        break;
      }
      case 'font-family':
        style.family = value.replaceAll(/^['"]+|['"]+$/g, '');
        break;
      case 'font-size':
        style.sizePx = toPx(value);
        break;
      case 'font-weight':
        if (/^(bold|700|800|900)$/i.test(value)) style.fontWeight = '700';
        else if (/^(normal|100|200|300|400|500|600)$/i.test(value))
          style.fontWeight = undefined;
        break;
      case 'font-style':
        style.fontStyle = /italic|oblique/i.test(value) ? 'italic' : undefined;
        break;
      case 'text-decoration':
        if (/underline/i.test(value)) style.textDecoration = 1;
        break;
      case 'color':
        style.foreColor = toRgb(value);
        break;
      case 'background':
      case 'background-color':
        style.backColor = toRgb(value);
        break;
      case 'text-align':
        switch (true) {
          case /^left$/i.test(value):
            style.hAlign = 0;
            break;
          case /^center$/i.test(value):
            style.hAlign = 1;
            break;
          case /^right$/i.test(value):
            style.hAlign = 2;
            break;
          case /^justify$/i.test(value):
            style.hAlign = 6;
            break;
          default:
            style.hAlign = undefined;
        }
        break;
      case 'vertical-align':
        switch (true) {
          case /^top$/i.test(value):
            style.vAlign = 0;
            break;
          case /^(middle|center|absmiddle)$/i.test(value):
            style.vAlign = 1;
            break;
          case /^bottom$/i.test(value):
            style.vAlign = 2;
            break;
          default:
            style.vAlign = undefined;
        }
        break;
      case 'white-space':
        // `white-space:nowrap` (the trial's own copy writes it) keeps the cell unwrapped; anything
        // else wraps, which is what the trial stores for a plain Excel table cell. In the trial's
        // own flavour (TASK 136, battery ui-comment-date-copy) the declaration is recorded but
        // never becomes a wordWrap in the paste.
        style.wrapDeclared = true;
        if (/nowrap/i.test(value)) style.wordWrap = flavor ? undefined : false;
        else if (/normal|pre|break/i.test(value)) style.wordWrap = true;
        break;
      default:
        break;
    }
  }
}
