import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { matchAt } from './lexer-match.ts';
import { parseRcPart, isRelativePart } from './lexer-rc-part.ts';

const RC_ROW_RANGE_RE = /R(\[-?\d+\]|\d+)?:R(\[-?\d+\]|\d+)?(?![A-Za-z0-9_(])/y;
const RC_COL_RANGE_RE = /C(\[-?\d+\]|\d+)?:C(\[-?\d+\]|\d+)?(?![A-Za-z0-9_(])/y;

export function scanRcRange(this: LexerState): Token | undefined {
  const text = this.text;
  const rowRange = matchAt(RC_ROW_RANGE_RE, text, this.pos);
  if (rowRange) {
    this.pos += rowRange[0].length;
    return {
      type: 'rowrange',
      text: rowRange[0],
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: {
        r1: parseRcPart(rowRange[1]),
        r2: parseRcPart(rowRange[2]),
        rel1: isRelativePart(rowRange[1]),
        rel2: isRelativePart(rowRange[2]),
        abs1: false,
        abs2: false,
        rc: true,
      },
    };
  }
  const colRange = matchAt(RC_COL_RANGE_RE, text, this.pos);
  if (colRange) {
    this.pos += colRange[0].length;
    return {
      type: 'colrange',
      text: colRange[0],
      start: this.pos,
      end: this.pos,
      wsBefore: false,
      value: {
        c1: parseRcPart(colRange[1]),
        c2: parseRcPart(colRange[2]),
        rel1: isRelativePart(colRange[1]),
        rel2: isRelativePart(colRange[2]),
        abs1: false,
        abs2: false,
        rc: true,
      },
    };
  }
  return undefined;
}
