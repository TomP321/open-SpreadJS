import type { Worksheet } from '../worksheet.ts';

export function validateTransfer(
  sheet: Worksheet,
  fr: number,
  fc: number,
  tr: number,
  tc: number,
  rc: number,
  cc: number,
): void {
  // TASK 134 (trial probes `B.copyto_torow`, `B.copyto_topast`, `B.copyto_frompast`,
  // `B.copyto_colpast`, `copyTo_bothbad`, `to_rc0`): the trial validates the arguments
  // first — indexes (from row, to row, from column, to column) each in `[-1, count-1]`,
  // then the counts against what still fits from the farther start position; a
  // `from = -1` means the whole row/column run of the sheet (probe `to_fromneg1`).
  const sheetRows = sheet.getRowCount(),
    sheetCols = sheet.getColumnCount();
  const checkIndex = (label: string, value: number, limit: number): void => {
    if (!Number.isSafeInteger(value) || value < -1 || value >= limit)
      throw new Error(
        `Invalid ${label} index: ${value} (must be between -1 and ${limit - 1}).`,
      );
  };
  checkIndex('from row', fr, sheetRows);
  checkIndex('to row', tr, sheetRows);
  checkIndex('from column', fc, sheetCols);
  checkIndex('to column', tc, sheetCols);
  const wholeColumns0 = fr === -1,
    wholeRows0 = fc === -1;
  const fitRc = wholeColumns0 ? sheetRows : rc,
    fitCc = wholeRows0 ? sheetCols : cc;
  const fitRowsMax =
    sheetRows - Math.max(fr === -1 ? 0 : fr, tr === -1 ? 0 : tr);
  if (!Number.isSafeInteger(fitRc) || fitRc < 1 || fitRc > fitRowsMax)
    throw new Error(
      `Invalid row count: ${fitRc} (must be between 1 and ${fitRowsMax}).`,
    );
  const fitColsMax =
    sheetCols - Math.max(fc === -1 ? 0 : fc, tc === -1 ? 0 : tc);
  if (!Number.isSafeInteger(fitCc) || fitCc < 1 || fitCc > fitColsMax)
    throw new Error(
      `Invalid column count: ${fitCc} (must be between 1 and ${fitColsMax}).`,
    );
}
