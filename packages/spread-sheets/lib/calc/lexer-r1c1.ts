import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { scanRcRange } from './lexer-rc-ranges.ts';
import { scanRcCell } from './lexer-rc-cell.ts';
import { scanRcAxis } from './lexer-rc-axis.ts';

export function scanR1C1(this: LexerState): Token | undefined {
  return (
    scanRcRange.call(this) ?? scanRcCell.call(this) ?? scanRcAxis.call(this)
  );
}
