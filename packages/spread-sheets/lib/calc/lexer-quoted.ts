import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { FormulaParseError } from './errors.ts';

export function scanString(this: LexerState): Token {
  const text = this.text;
  const start = this.pos;
  this.pos++;
  let value = '';
  while (this.pos < text.length) {
    const ch = text[this.pos]!;
    if (ch === '"') {
      if (text[this.pos + 1] === '"') {
        value += '"';
        this.pos += 2;
        continue;
      }
      this.pos++;
      return {
        type: 'string',
        text: text.slice(start, this.pos),
        start,
        end: this.pos,
        wsBefore: false,
        value,
      };
    }
    value += ch;
    this.pos++;
  }
  throw new FormulaParseError('Unterminated string literal', start, text);
}

export function scanQuotedSheet(this: LexerState): Token {
  const text = this.text;
  const start = this.pos;
  this.pos++;
  let name = '';
  while (this.pos < text.length) {
    const ch = text[this.pos]!;
    if (ch === "'") {
      if (text[this.pos + 1] === "'") {
        name += "'";
        this.pos += 2;
        continue;
      }
      this.pos++;
      if (text[this.pos] !== '!')
        throw new FormulaParseError(
          'Expected ! after sheet name',
          this.pos,
          text,
        );
      this.pos++;
      return {
        type: 'sheet',
        text: text.slice(start, this.pos),
        start,
        end: this.pos,
        wsBefore: false,
        value: { name, quoted: true },
      };
    }
    name += ch;
    this.pos++;
  }
  throw new FormulaParseError('Unterminated sheet name', start, text);
}
