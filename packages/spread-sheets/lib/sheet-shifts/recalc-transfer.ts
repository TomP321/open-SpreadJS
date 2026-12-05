import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';

export function recalcTransfer(
  sheet: Worksheet,
  from: Range,
  tr: number,
  tc: number,
  move: boolean,
  boundWrites: [number, number, { value?: unknown }][],
  oldValues: Map<
    string,
    { r: number; c: number; value: unknown; formula: string | null }
  >,
): void {
  // TASK 136 (battery key ui-paste-over-table): values that landed on bound data cells go through
  // the data source (setValue owns the binding semantics: no literal is stored in the cell store).
  for (const [nr, nc, cell] of boundWrites)
    if (cell.value !== undefined) sheet.setValue(nr, nc, cell.value);
  sheet.suspendCalcService();
  try {
    if (move)
      sheet.calcEngine?.moveRange?.(
        sheet,
        from.row,
        from.col,
        tr,
        tc,
        from.rowCount,
        from.colCount,
      );
    for (const { r, c, value, formula: oldFormula } of oldValues.values()) {
      const next = sheet.getValue(r, c);
      if (!Object.is(value, next) || oldFormula !== sheet.getFormula(r, c))
        sheet.markDirty(r, c, value, next);
      // TASK 114: queue the RAW stored (canonical English) formula — `getFormula` renders the
      // active language package's localized text, which the registration must never compile.
      const formula = sheet._getFormula(r, c);
      if (formula)
        sheet.queueCalc({ kind: 'formula', row: r, col: c, formula });
      else sheet.queueCalc({ kind: 'value', row: r, col: c, value: next });
    }
  } finally {
    sheet.resumeCalcService();
  }
}
