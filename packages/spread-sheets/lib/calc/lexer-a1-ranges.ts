import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { matchAt } from './lexer-match.ts';
import { MAX_ROW, columnIndex } from './lexer-address.ts';

const ROW_RANGE_RE = /\$?(\d+):\$?(\d+)(?![A-Za-z0-9_(])/y;
const COL_RANGE_RE =
  /(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_(])/y;

export function scanRowRange(this: LexerState): Token | undefined {
  if (this.options.r1c1) return undefined;
  const text = this.text;
  const match = matchAt(ROW_RANGE_RE, text, this.pos);
  if (!match) return undefined;
  const r1 = Number(match[1]),
    r2 = Number(match[2]);
  if (r1 < 1 || r1 > MAX_ROW || r2 < 1 || r2 > MAX_ROW) return undefined;
  this.pos += match[0].length;
  return {
    type: 'rowrange',
    text: match[0],
    start: this.pos,
    end: this.pos,
    wsBefore: false,
    value: {
      r1: Math.min(r1, r2) - 1,
      r2: Math.max(r1, r2) - 1,
      abs1: match[0].startsWith('$'),
      abs2: match[0].includes(':$'),
    },
  };
}

export function scanColumnRange(this: LexerState): Token | undefined {
  const text = this.text;
  const match = matchAt(COL_RANGE_RE, text, this.pos);
  if (!match) return undefined;
  const c1 = columnIndex(match[2]!),
    c2 = columnIndex(match[4]!);
  if (c1 < 0 || c2 < 0) return undefined;
  this.pos += match[0].length;
  return {
    type: 'colrange',
    text: match[0],
    start: this.pos,
    end: this.pos,
    wsBefore: false,
    value: {
      c1: Math.min(c1, c2),
      c2: Math.max(c1, c2),
      abs1: match[1] === '$',
      abs2: match[3] === '$',
    },
  };
}
