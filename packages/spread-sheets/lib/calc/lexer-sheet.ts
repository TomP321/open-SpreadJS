import type { LexerState } from './lexer-state.ts';
import type { Token } from './lexer-types.ts';
import { matchAt } from './lexer-match.ts';

const SHEET_RE = /[A-Za-z_\\][A-Za-z0-9_.]*(?:[ \t]+[A-Za-z0-9_.]+)*!/y;

export function scanSheetPrefix(this: LexerState): Token | undefined {
  const text = this.text;
  const start = this.pos;
  // Unquoted sheet names may contain spaces; they end at the bang.
  const match = matchAt(SHEET_RE, text, this.pos);
  if (!match) return undefined;
  const raw = match[0];
  if (this.options.r1c1) {
    // R1C1 addresses never contain a bang, so this is always a sheet.
  }
  this.pos += raw.length;
  const name = raw.slice(0, -1).replace(/\s+/g, '');
  return {
    type: 'sheet',
    text: raw,
    start,
    end: this.pos,
    wsBefore: false,
    value: { name, quoted: false },
  };
}
