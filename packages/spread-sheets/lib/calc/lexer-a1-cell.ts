import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import type { RefNode } from './ast.ts';
import { MAX_COL, MAX_ROW } from './lexer-address.ts';

export function scanCellRef(this: LexerState): Token | undefined {
  const text = this.text;
  const start = this.pos;
  let index = start;
  const colAbs = text[index] === '$';
  if (colAbs) index++;
  const colStart = index;
  let col = 0;
  while (index - colStart < 3) {
    const code = text.charCodeAt(index) | 32;
    if (code < 97 || code > 122) break;
    col = col * 26 + code - 96;
    index++;
  }
  if (index === colStart || col > MAX_COL) return undefined;
  const rowAbs = text[index] === '$';
  if (rowAbs) index++;
  const rowStart = index;
  let row = 0;
  while (index < text.length) {
    const digit = text.charCodeAt(index) - 48;
    if (digit < 0 || digit > 9) break;
    row = row * 10 + digit;
    index++;
  }
  if (index === rowStart || row < 1 || row > MAX_ROW) return undefined;
  const next = text.charCodeAt(index);
  if (
    (next >= 48 && next <= 57) ||
    (next >= 65 && next <= 90) ||
    (next >= 97 && next <= 122) ||
    next === 95 ||
    next === 40
  )
    return undefined;
  this.pos = index;
  col--;
  const node: Token & RefNode = {
    kind: 'ref',
    type: 'ref',
    text: text.slice(start, index),
    start: this.pos,
    end: this.pos,
    wsBefore: false,
    value: undefined, // completed below: a ref token's value is itself
    r1: row - 1,
    c1: col,
    r2: row - 1,
    c2: col,
    r1Rel: !rowAbs,
    c1Rel: !colAbs,
    r2Rel: !rowAbs,
    c2Rel: !colAbs,
    r1Abs: rowAbs,
    c1Abs: colAbs,
    r2Abs: rowAbs,
    c2Abs: colAbs,
  };
  node.value = node;
  return node;
}
