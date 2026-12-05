import type { TextToColumnsData } from './types.ts';

/* ------------------------------------------------------ text to columns -- */

const DELIMITER_CHARS: {
  key: keyof Omit<TextToColumnsData['delimiters'], 'other'>;
  char: string;
}[] = [
  { key: 'tab', char: '\t' },
  { key: 'semicolon', char: ';' },
  { key: 'comma', char: ',' },
  { key: 'space', char: ' ' },
];

export function delimiterChars(data: TextToColumnsData): string[] {
  const chars = DELIMITER_CHARS.filter(
    (entry) => data.delimiters[entry.key],
  ).map((entry) => entry.char);
  if (data.delimiters.other) chars.push(data.delimiters.other);
  return chars;
}

/**
 * Split one source text on the chosen delimiters, honouring the trial's text
 * qualifier. The state machine reproduces what the trial writes into the
 * sheet (probed through its wizard):
 *  - a quote toggles the qualified state and never reaches the cell text;
 *  - a quote that opens while the field already has text ends that field, so
 *    `a"b,c` becomes `a` | `b,c`;
 *  - text right after a closing quote continues the same field (`"x"y` -> `xy`);
 *  - a quote directly after a closing quote splits the field (`"a""b"` ->
 *    `a` | `b`), and the delimiter that then follows is kept as the first
 *    character of the next field (`"a""b",c` -> `a` | `b` | `,c`).
 */
export function parseDelimited(
  text: string,
  chars: string[],
  qualifier: string,
  consecutive: boolean,
): string[] {
  if (!chars.length) return [text];
  const fields: string[] = [];
  const isDelim = (char: string): boolean => chars.includes(char);
  let field = '';
  let quoted = false;
  let afterQuote = false;
  // Set once a quote directly follows a closing quote: from then on the trial
  // keeps delimiters inside the field text instead of splitting.
  let afterAdjacentQuote = false;
  let index = 0;
  while (index < text.length) {
    const char = text[index]!;
    if (qualifier && char === qualifier) {
      if (!quoted) {
        // A quote after text closes that field and opens a qualified one.
        if (field !== '') {
          fields.push(field);
          field = '';
        }
        if (afterQuote) afterAdjacentQuote = true;
        quoted = true;
      } else if (afterAdjacentQuote) {
        // The boundary field ends at its closing quote.
        fields.push(field);
        field = '';
        quoted = false;
      } else quoted = false;
      afterQuote = true;
      index++;
      continue;
    }
    afterQuote = false;
    if (!quoted && isDelim(char)) {
      if (afterAdjacentQuote) {
        field += char;
        index++;
        continue;
      }
      fields.push(field);
      field = '';
      index++;
      if (consecutive)
        while (index < text.length && isDelim(text[index]!)) index++;
      continue;
    }
    field += char;
    index++;
  }
  // A text that ends on a closing quote produced no further field (trial).
  if (!(field === '' && afterQuote)) fields.push(field);
  return fields;
}

export function parseFixedWidth(text: string, breaks: number[]): string[] {
  const sorted = [...new Set(breaks)]
    .filter((n) => n > 0 && n < text.length)
    .sort((a, b) => a - b);
  const parts: string[] = [];
  let previous = 0;
  for (const at of sorted) {
    parts.push(text.slice(previous, at));
    previous = at;
  }
  parts.push(text.slice(previous));
  return parts;
}

/** Split every source row into fields (before per-column formatting). */
export function splitRows(
  data: TextToColumnsData,
  texts: string[],
): string[][] {
  if (data.mode === 'Fixed width')
    return texts.map((text) => parseFixedWidth(text, data.breaks));
  const chars = delimiterChars(data);
  return texts.map((text) =>
    parseDelimited(text, chars, data.qualifier, data.consecutive),
  );
}
