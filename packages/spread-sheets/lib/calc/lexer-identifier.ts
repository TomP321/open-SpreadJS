import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { FormulaParseError } from './errors.ts';
import { matchAt } from './lexer-match.ts';

const IDENT_RE = /[A-Za-z_\\\u0080-\uffff][A-Za-z0-9_.\u0080-\uffff]*/y;

export function scanIdent(this: LexerState): Token {
  const text = this.text;
  const start = this.pos;
  const match = matchAt(IDENT_RE, text, this.pos);
  if (!match) throw new FormulaParseError('Invalid name', start, text);
  this.pos += match[0].length;
  // Structured reference suffix.
  if (text[this.pos] === '[') {
    const specStart = this.pos;
    let depth = 0;
    while (this.pos < text.length) {
      const ch = text[this.pos]!;
      if (ch === '[') depth++;
      else if (ch === ']') {
        depth--;
        if (depth === 0) {
          this.pos++;
          break;
        }
      }
      this.pos++;
    }
    const spec = text.slice(specStart, this.pos);
    return {
      type: 'structured',
      text: match[0] + spec,
      start,
      end: this.pos,
      wsBefore: false,
      value: { table: match[0], spec },
    };
  }
  return {
    type: 'ident',
    text: match[0],
    start,
    end: this.pos,
    wsBefore: false,
    value: match[0],
  };
}
