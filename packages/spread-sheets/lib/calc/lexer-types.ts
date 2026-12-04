import type { LanguagePackage } from './language-packages.ts';

export type TokenType =
  | 'number'
  | 'string'
  | 'error'
  | 'ident'
  | 'ref'
  | 'colrange'
  | 'rowrange'
  | 'sheet'
  | 'lparen'
  | 'rparen'
  | 'comma'
  | 'semicolon'
  | 'lbrace'
  | 'rbrace'
  | 'backslash'
  | 'colon'
  | 'op'
  | 'percent'
  | 'spill'
  | 'at'
  | 'structured'
  | 'external'
  | 'end';

export interface Token {
  type: TokenType;
  text: string;
  start: number;
  end: number;
  wsBefore: boolean;
  value?: unknown;
}

export interface LexOptions {
  r1c1?: boolean;
  /** Active calc language package; undefined keeps the invariant English grammar. */
  language?: LanguagePackage;
}
