import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { FormulaParseError } from './errors.ts';
import { matchAt } from './lexer-match.ts';

const NUMBER_RE = /(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
// With a ',' decimal separator a comma directly after digits continues the number ("1,5");
// the invariant '.' form keeps parsing so English literals stay valid.
const COMMA_NUMBER_RE = /(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:[eE][+-]?\d+)?/y;

export function scanNumber(this: LexerState): Token {
  const text = this.text;
  const start = this.pos;
  const match = matchAt(
    this.decimalComma ? COMMA_NUMBER_RE : NUMBER_RE,
    text,
    this.pos,
  );
  if (!match) throw new FormulaParseError('Invalid number', start, text);
  this.pos += match[0].length;
  const literal = this.decimalComma ? match[0].replace(',', '.') : match[0];
  return {
    type: 'number',
    // Canonical (English) literal: a localized `1,5` is stored/rendered as `1.5`, so the
    // AST, toJSON and XLSX stay invariant in any language.
    text: literal,
    start,
    end: this.pos,
    wsBefore: false,
    value: Number(literal),
  };
}
