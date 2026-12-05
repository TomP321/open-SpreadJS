/**
 * Formula tokenizer: reference/number/string/operator scanning for the
 * A1 and R1C1 grammars. Moved out of `calc/parser.ts` unchanged;
 * `parser.ts` re-exports the public helpers so existing import paths keep
 * working.
 */

/** FormulaParseError is re-exported for callers that want position details. */
import { FormulaParseError } from './errors.ts';
import type { LexOptions, Token } from './lexer-types.ts';
import { scan } from './lexer-scan.ts';
import { hasRowRangeStart, hasColumnRangeStart } from './lexer-range-start.ts';
import { scanString, scanQuotedSheet } from './lexer-quoted.ts';
import { scanSheetPrefix } from './lexer-sheet.ts';
import { scanNumber } from './lexer-number.ts';
import { scanRowRange, scanColumnRange } from './lexer-a1-ranges.ts';
import { scanCellRef } from './lexer-a1-cell.ts';
import { scanR1C1 } from './lexer-r1c1.ts';
import { scanIdent } from './lexer-identifier.ts';
export { FormulaParseError };
export { columnIndex, columnLabel, formatSheetName } from './lexer-address.ts';
export type { LexOptions, Token, TokenType } from './lexer-types.ts';

export class Lexer {
  private pos = 0;
  private readonly tokens: Token[] = [];
  private readonly hasSheetSeparator: boolean;
  private readonly hasRangeSeparator: boolean;
  private readonly decimalComma: boolean;
  constructor(
    private readonly text: string,
    private readonly options: LexOptions = {},
  ) {
    this.hasSheetSeparator = text.includes('!');
    this.hasRangeSeparator = text.includes(':');
    this.decimalComma = options.language?.numberDecimalSeparator === ',';
  }
  tokenize(): Token[] {
    let ws = false;
    while (this.pos < this.text.length) {
      const ch = this.text[this.pos]!;
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        ws = true;
        this.pos++;
        continue;
      }
      const start = this.pos;
      const token = this.scan();
      token.wsBefore = ws;
      ws = false;
      token.start = start;
      token.end = this.pos;
      this.tokens.push(token);
    }
    this.tokens.push({
      type: 'end',
      text: '',
      start: this.pos,
      end: this.pos,
      wsBefore: ws,
    });
    return this.tokens;
  }
  declare private scan: () => Token;
  declare private hasRowRangeStart: () => boolean;
  declare private hasColumnRangeStart: () => boolean;
  declare private scanString: () => Token;
  declare private scanQuotedSheet: () => Token;
  declare private scanSheetPrefix: () => Token | undefined;
  declare private scanNumber: () => Token;
  declare private scanRowRange: () => Token | undefined;
  declare private scanColumnRange: () => Token | undefined;
  declare private scanCellRef: () => Token | undefined;
  declare private scanR1C1: () => Token | undefined;
  declare private scanIdent: () => Token;
}

// Install the extracted private methods once, preserving the class method
// descriptors and avoiding per-instance allocations or extra calls in the hot path.
Object.defineProperties(Lexer.prototype, {
  scan: { value: scan, writable: true, configurable: true },
  hasRowRangeStart: {
    value: hasRowRangeStart,
    writable: true,
    configurable: true,
  },
  hasColumnRangeStart: {
    value: hasColumnRangeStart,
    writable: true,
    configurable: true,
  },
  scanString: { value: scanString, writable: true, configurable: true },
  scanQuotedSheet: {
    value: scanQuotedSheet,
    writable: true,
    configurable: true,
  },
  scanSheetPrefix: {
    value: scanSheetPrefix,
    writable: true,
    configurable: true,
  },
  scanNumber: { value: scanNumber, writable: true, configurable: true },
  scanRowRange: { value: scanRowRange, writable: true, configurable: true },
  scanColumnRange: {
    value: scanColumnRange,
    writable: true,
    configurable: true,
  },
  scanCellRef: { value: scanCellRef, writable: true, configurable: true },
  scanR1C1: { value: scanR1C1, writable: true, configurable: true },
  scanIdent: { value: scanIdent, writable: true, configurable: true },
});
