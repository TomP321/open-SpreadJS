import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { scanPunctuation } from './lexer-punctuation.ts';

const ERROR_LITERALS = [
  '#GETTING_DATA',
  '#DIV/0!',
  '#VALUE!',
  '#SPILL!',
  '#NAME?',
  '#NULL!',
  '#CALC!',
  '#REF!',
  '#NUM!',
  '#N/A',
];

export function scan(this: LexerState): Token {
  const text = this.text;
  const ch = text[this.pos]!;
  const code = text.charCodeAt(this.pos);
  if (ch === '"') return this.scanString();
  if (ch === '#') {
    for (const literal of ERROR_LITERALS) {
      if (text.startsWith(literal, this.pos)) {
        this.pos += literal.length;
        return {
          type: 'error',
          text: literal,
          start: this.pos,
          end: this.pos,
          wsBefore: false,
          value: literal,
        };
      }
    }
    // A bare '#' is the spill operator (# suffix).
    this.pos++;
    return {
      type: 'spill',
      text: ch,
      start: this.pos,
      end: this.pos,
      wsBefore: false,
    };
  }
  if (ch === "'") return this.scanQuotedSheet();
  if (ch === '\\' && this.options.language?.arrayGroupSeparator === '\\') {
    // Array-row separator of a ';' culture ({1;2\3;4}); English mode keeps '\' inside names.
    this.pos++;
    return {
      type: 'backslash',
      text: ch,
      start: this.pos,
      end: this.pos,
      wsBefore: false,
    };
  }
  const nextCode = text.charCodeAt(this.pos + 1);
  if (
    (code >= 48 && code <= 57) ||
    (ch === '.' && nextCode >= 48 && nextCode <= 57)
  ) {
    const rowRange =
      this.hasRangeSeparator && this.hasRowRangeStart()
        ? this.scanRowRange()
        : undefined;
    if (rowRange) return rowRange;
    return this.scanNumber();
  }
  if (ch === '$' && nextCode >= 48 && nextCode <= 57) {
    const rowRange =
      this.hasRangeSeparator && this.hasRowRangeStart()
        ? this.scanRowRange()
        : undefined;
    if (rowRange) return rowRange;
  }
  if (
    ch === '$' ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    ch === '_' ||
    ch === '\\' ||
    code > 127
  ) {
    const sheet = this.hasSheetSeparator ? this.scanSheetPrefix() : undefined;
    if (sheet) return sheet;
    if (this.options.r1c1) {
      const rc = this.scanR1C1();
      if (rc) return rc;
    } else {
      const range =
        (this.hasRangeSeparator && this.hasColumnRangeStart()
          ? this.scanColumnRange()
          : undefined) ?? this.scanCellRef();
      if (range) return range;
    }
    return this.scanIdent();
  }
  return scanPunctuation.call(this, ch, text);
}
