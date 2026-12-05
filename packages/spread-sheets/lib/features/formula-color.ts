/** Shared formula syntax colouring for the cell editor and the formula text box (M5f). */
import { activeCalcLanguage } from './formula-hints.ts';
import { parseReference } from './formula-reference.ts';

/** Reference colours assigned to distinct references in order of first appearance, cycling every seven. */
export const referencePalette = [
  '#0000ff',
  '#008000',
  '#9900cc',
  '#800000',
  '#00cc33',
  '#cc6600',
  '#cc0099',
];

export interface FormulaSegment {
  text: string;
  color?: string;
}

export interface FormulaReference {
  text: string;
  color: string;
  start: number;
  sheetName?: string;
  row1: number;
  col1: number;
  row2: number;
  col2: number;
}

const wordStart = /[A-Za-z_$\u0080-\uffff]/;

const wordChar = /[A-Za-z0-9_.$\u0080-\uffff]/;

/** Tokenize a formula into colour segments: every token gets its own colour; references cycle the palette. */
export function colorFormula(text: string): {
  segments: FormulaSegment[];
  references: FormulaReference[];
} {
  const segments: FormulaSegment[] = [],
    references: FormulaReference[] = [];
  const colors = new Map<string, string>();
  const plain = (value: string) => {
    const last = segments.at(-1);
    if (last && !last.color) last.text += value;
    else segments.push({ text: value });
  };
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === '"') {
      let end = index + 1;
      while (end < text.length) {
        if (text[end] === '"' && text[end + 1] !== '"') {
          end++;
          break;
        }
        end += text[end] === '"' ? 2 : 1;
      }
      plain(text.slice(index, end));
      index = end;
      continue;
    }
    if (char === '#') {
      // error literal such as #DIV/0! or #NAME?
      let end = index + 1;
      while (end < text.length && /[A-Za-z0-9/?!]/.test(text[end])) end++;
      plain(text.slice(index, end));
      index = end;
      continue;
    }
    const previous = index > 0 ? text[index - 1] : '';
    const numberTail = /[\d.]/.test(previous) && /[A-Za-z]/.test(char); // letter continues a numeric literal (1.5e3, 1E+3)
    if (char === "'" || wordStart.test(char)) {
      const start = index;
      while (index < text.length) {
        const ch = text[index];
        if (wordChar.test(ch)) {
          index++;
          continue;
        }
        if (ch === "'") {
          // quoted sheet name, '' escapes a quote
          index++;
          while (index < text.length) {
            if (text[index] === "'" && text[index + 1] === "'") index += 2;
            else if (text[index] === "'") {
              index++;
              break;
            } else index++;
          }
          continue;
        }
        if (
          ch === '!' &&
          (wordStart.test(text[index + 1] ?? '') || text[index + 1] === "'")
        ) {
          index++;
          continue;
        }
        if (
          ch === ':' &&
          index > start &&
          (wordStart.test(text[index + 1] ?? '') ||
            text[index + 1] === "'" ||
            text[index + 1] === '$') &&
          wordChar.test(text[index - 1] ?? '')
        ) {
          index++;
          continue;
        }
        break;
      }
      const word = text.slice(start, index);
      const upper = word.toUpperCase();
      const language = activeCalcLanguage();
      const booleanLiteral =
        upper === 'TRUE' ||
        upper === 'FALSE' ||
        (language !== undefined &&
          (upper === language.trueValue.toUpperCase() ||
            upper === language.falseValue.toUpperCase()));
      if (
        numberTail ||
        booleanLiteral ||
        (text[index] === '(' && !word.includes('!'))
      ) {
        plain(word);
        continue;
      }
      const key = upper.replaceAll('$', '');
      let color = colors.get(key);
      if (!color) {
        color = referencePalette[colors.size % referencePalette.length];
        colors.set(key, color);
      }
      segments.push({ text: word, color });
      const parsed = parseReference(word);
      if (parsed) references.push({ text: word, color, start, ...parsed });
      else
        references.push({
          text: word,
          color,
          start,
          row1: -1,
          col1: -1,
          row2: -1,
          col2: -1,
        });
      continue;
    }
    plain(char);
    index++;
  }
  return { segments, references };
}

export { parseReference } from './formula-reference.ts';

export { colorSpans } from './formula-color-spans.ts';
