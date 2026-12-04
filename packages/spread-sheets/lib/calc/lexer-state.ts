import type { LexOptions, Token } from './lexer-types.ts';

/** Internal view of the lexer used by the extracted scanners. */
export interface LexerState {
  pos: number;
  readonly text: string;
  readonly options: LexOptions;
  readonly hasSheetSeparator: boolean;
  readonly hasRangeSeparator: boolean;
  readonly decimalComma: boolean;
  scanString(): Token;
  scanQuotedSheet(): Token;
  scanSheetPrefix(): Token | undefined;
  scanNumber(): Token;
  scanRowRange(): Token | undefined;
  scanColumnRange(): Token | undefined;
  scanCellRef(): Token | undefined;
  scanR1C1(): Token | undefined;
  scanIdent(): Token;
  hasRowRangeStart(): boolean;
  hasColumnRangeStart(): boolean;
}
