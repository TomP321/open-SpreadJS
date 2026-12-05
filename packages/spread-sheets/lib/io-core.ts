// GC.Spread.Sheets.IO core functions (TASK 44 item 3).
// Contract: core d.ts `IO.getPartialValues(refList, getFile, success, error)` and
// `IO.registerMaxDigitWidth(fontFamily, fontSize, maxDigitWidth)`.
// Trial behaviour recorded against the official `@mescius/spread-sheets-io`
// add-on in probe segment `io2` (the official CORE runtime lacks these
// functions — they are add-on-provided there; the core d.ts declares them, so
// our core ships working implementations):
//  - getFile receives the reference path (name when `filePath` is empty) as a
//    string; a throwing getFile propagates synchronously to the caller.
//  - empty refList: no callback is invoked at all.
//  - getFile returning null/undefined: that file is skipped; when nothing is
//    left, no callback fires.
//  - unparsable file (garbage/text/plain JSON blob): the error callback receives
//    exactly `{ errorCode: 1, errorMessage: 'error file' }`.
//  - success payload shape (real xlsx): `{ 'Book1.xlsx': { 'Sheet1': { 0: { 0:
//    'ext1', 1: 'ext3' }, 1: {...} } } }` — only the referenced source ranges,
//    keyed file -> sheet -> row -> column.
//  - registerMaxDigitWidth: returns undefined, tolerates missing arguments, and
//    the trial showed no observable change to `autoFitColumn` (77 px before and
//    after registering 99 px for Arial 12); it seeds the internal font metrics
//    cache only.
// XLSX parsing itself lives in the optional `@sheetsmith/spread-sheets-io`
// package; when loaded it registers a parser through the hidden symbol hook
// below (core-only builds mirror the trial's `{errorCode: 1}` error path, the
// same as the trial returns for content it cannot parse).

import { registerFileParser, getPartialValues } from './io-partial-values.ts';

export { registerFileParser, getPartialValues } from './io-partial-values.ts';
export type {
  ExternalReferenceLike,
  PartialValuesMap,
  IoFileParser,
} from './io-reference-types.ts';

export const IO_FILE_PARSER_HOOK = Symbol.for('@sheetsmith/io-file-parser');

/** Internal font-metrics cache seeded by `registerMaxDigitWidth`. */
const maxDigitWidths = new Map<string, number | undefined>();

/**
 * Memorizza un’indicazione della larghezza delle cifre del font, indicizzata per famiglia e dimensione.
 * @param {string} fontFamily - Nome della famiglia del font.
 * @param {number | undefined} [fontSize] - Dimensione del font usata come parte della chiave della cache.
 * @param {number | undefined} [maxDigitWidth] - Larghezza massima delle cifre da memorizzare.
 * @remarks Parziale: la cache non viene consultata durante l’adattamento automatico o il rendering.
 */
export function registerMaxDigitWidth(
  fontFamily: string,
  fontSize?: number,
  maxDigitWidth?: number,
): void {
  maxDigitWidths.set(`${fontFamily}|${fontSize ?? ''}`, maxDigitWidth);
}

/** Namespace members merged into `GC.Spread.Sheets.IO` by index.ts. */
export const ioNamespace = {
  getPartialValues,
  registerMaxDigitWidth,
  [IO_FILE_PARSER_HOOK]: registerFileParser,
};
