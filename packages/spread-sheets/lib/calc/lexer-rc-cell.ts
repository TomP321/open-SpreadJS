import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { matchAt } from './lexer-match.ts';
import { parseRcPart, isRelativePart } from './lexer-rc-part.ts';

const RC_CELL_RE = /R(\[-?\d+\]|\d+)?C(\[-?\d+\]|\d+)?(?![A-Za-z0-9_(])/y;

export function scanRcCell(this: LexerState): Token | undefined {
  const text = this.text;
  const cell = matchAt(RC_CELL_RE, text, this.pos);
  if (cell) {
    this.pos += cell[0].length;
    return {
      type: 'ref',
      text: cell[0],
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: {
        r1: parseRcPart(cell[1]),
        c1: parseRcPart(cell[2]),
        r2: parseRcPart(cell[1]),
        c2: parseRcPart(cell[2]),
        r1Rel: isRelativePart(cell[1]),
        c1Rel: isRelativePart(cell[2]),
        r2Rel: isRelativePart(cell[1]),
        c2Rel: isRelativePart(cell[2]),
        r1Abs: false,
        c1Abs: false,
        r2Abs: false,
        c2Abs: false,
        rc: true,
      },
    };
  }
  return undefined;
}
