import type { LexerState } from './lexer-state.ts';

export function hasRowRangeStart(this: LexerState): boolean {
  let index = this.pos + (this.text[this.pos] === '$' ? 1 : 0);
  while (index < this.text.length) {
    const code = this.text.charCodeAt(index);
    if (code < 48 || code > 57) break;
    index++;
  }
  return this.text[index] === ':';
}

export function hasColumnRangeStart(this: LexerState): boolean {
  let index = this.pos + (this.text[this.pos] === '$' ? 1 : 0);
  const start = index;
  while (index - start < 3) {
    const code = this.text.charCodeAt(index) | 32;
    if (code < 97 || code > 122) break;
    index++;
  }
  return index > start && this.text[index] === ':';
}
