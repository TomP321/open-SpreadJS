import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { matchAt } from './lexer-match.ts';
import { parseRcPart, isRelativePart } from './lexer-rc-part.ts';

const RC_ROW_RE = /R(\[-?\d+\]|\d+)?(?![A-Za-z0-9_(])/y;
const RC_COL_RE = /C(\[-?\d+\]|\d+)?(?![A-Za-z0-9_(])/y;

export function scanRcAxis(this: LexerState): Token | undefined {
  const text = this.text;
  const rowOnly = matchAt(RC_ROW_RE, text, this.pos);
  if (rowOnly) {
    this.pos += rowOnly[0].length;
    return {
      type: 'ref',
      text: rowOnly[0],
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: {
        r1: parseRcPart(rowOnly[1]),
        c1: 0,
        r2: parseRcPart(rowOnly[1]),
        c2: 0,
        r1Rel: isRelativePart(rowOnly[1]),
        c1Rel: true,
        r2Rel: isRelativePart(rowOnly[1]),
        c2Rel: true,
        r1Abs: false,
        c1Abs: false,
        r2Abs: false,
        c2Abs: false,
        rowOnly: true,
        rc: true,
      },
    };
  }
  const colOnly = matchAt(RC_COL_RE, text, this.pos);
  if (colOnly) {
    this.pos += colOnly[0].length;
    return {
      type: 'ref',
      text: colOnly[0],
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: {
        r1: 0,
        c1: parseRcPart(colOnly[1]),
        r2: 0,
        c2: parseRcPart(colOnly[1]),
        r1Rel: true,
        c1Rel: isRelativePart(colOnly[1]),
        r2Rel: true,
        c2Rel: isRelativePart(colOnly[1]),
        r1Abs: false,
        c1Abs: false,
        r2Abs: false,
        c2Abs: false,
        colOnly: true,
        rc: true,
      },
    };
  }
  return undefined;
}
