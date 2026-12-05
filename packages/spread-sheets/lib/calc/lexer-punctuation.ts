import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { FormulaParseError } from './errors.ts';
import { looksExternal, splitExternalReference } from '../external-refs.ts';

export function scanPunctuation(
  this: LexerState,
  ch: string,
  text: string,
): Token {
  switch (ch) {
    case '(':
      this.pos++;
      return {
        type: 'lparen',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case ')':
      this.pos++;
      return {
        type: 'rparen',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case ',':
      this.pos++;
      return {
        type: 'comma',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case ';':
      this.pos++;
      return {
        type: 'semicolon',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '{':
      this.pos++;
      return {
        type: 'lbrace',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '}':
      this.pos++;
      return {
        type: 'rbrace',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case ':':
      this.pos++;
      return {
        type: 'colon',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '%':
      this.pos++;
      return {
        type: 'percent',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '#':
      this.pos++;
      return {
        type: 'spill',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '@':
      this.pos++;
      return {
        type: 'at',
        text: ch,
        start: this.pos,
        end: this.pos,
        wsBefore: false,
      };
    case '[': {
      // Unqualified structured reference `[Column]`: the table is inferred from the formula cell.
      // A bracketed file name is an external workbook reference instead.
      const start = this.pos;
      let depth = 0;
      while (this.pos < text.length) {
        const bracket = text[this.pos]!;
        if (bracket === '[') depth++;
        else if (bracket === ']') {
          depth--;
          if (depth === 0) {
            this.pos++;
            break;
          }
        }
        this.pos++;
      }
      const spec = text.slice(start, this.pos);
      if (!spec.endsWith(']'))
        throw new FormulaParseError(`Unexpected character ${ch}`, start, text);
      if (looksExternal(spec)) {
        const { name, path } = splitExternalReference(spec);
        return {
          type: 'external',
          text: spec,
          start,
          end: this.pos,
          wsBefore: false,
          value: { file: name, path, spec },
        };
      }
      return {
        type: 'structured',
        text: spec,
        start,
        end: this.pos,
        wsBefore: false,
        value: { table: '', spec },
      };
    }
  }
  let op: string | undefined;
  const next = text[this.pos + 1];
  if (next === '=' || next === '>') {
    const pair = ch + next;
    if (pair === '<=' || pair === '>=' || pair === '<>') op = pair;
  }
  if (!op && '=<> &+-*/^'.includes(ch)) op = ch;
  if (op) {
    this.pos += op.length;
    return {
      type: 'op',
      text: op,
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: op,
    };
  }
  throw new FormulaParseError(`Unexpected character ${ch}`, this.pos, text);
}
