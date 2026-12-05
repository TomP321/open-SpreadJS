import type { Worksheet } from '../worksheet.ts';
import { cell } from './area-storage.ts';
import { _emitCalcRangeChanges } from './calc-events.ts';

export function queueCalc(
  sheet: Worksheet,
  change: {
    kind: 'formula' | 'value';
    row: number;
    col: number;
    formula?: string | null;
    value?: unknown;
    ast?: import('../calc/parser.ts').AstNode;
    r1c1?: boolean;
  },
): void {
  if (!sheet.calcEngine) return;
  if (
    change.kind !== 'formula' &&
    (sheet.batch.calc > 0 || sheet.parent?._isCalcSuspended())
  ) {
    const batch = sheet.batch;
    if (batch.calcBulk) {
      // Past the bulk threshold, plain-value notifications are dropped (the
      // flush recomputes every formula instead); cells that still carry a
      // formula must keep their notification so a value write over a
      // formula cell can remove the registration on the flush.
      const existing = cell(sheet, change.row, change.col);
      if (!existing?.formula && !existing?.arrayFormula) {
        sheet.calcEngine.detachSpillCell?.(sheet, change.row, change.col, true);
        return;
      }
    } else if (++batch.calcBulkCount > CALC_QUEUE_BULK_THRESHOLD)
      batch.calcBulk = true;
  }
  sheet.calcQueue.set(`${change.row}:${change.col}`, change);
  if (!sheet.batch.calc && !sheet.parent?._isCalcSuspended()) sheet.flushCalc();
}

export const CALC_QUEUE_BULK_THRESHOLD = 8192;

export function flushCalc(sheet: Worksheet, all = false): void {
  if (sheet.batch.calc || sheet.parent?._isCalcSuspended()) return;
  const bulk = sheet.batch.calcBulk;
  sheet.batch.calcBulk = false;
  sheet.batch.calcBulkCount = 0;
  const queue = [...sheet.calcQueue.values()];
  sheet.calcQueue.clear();
  if (!sheet.calcEngine) return;
  for (const change of queue)
    if (change.kind === 'formula') {
      // Keep the plain 4-argument call shape when there is no write-side
      // hint to hand over (a mock engine in the unit suite pins it).
      if (change.ast && change.r1c1 !== undefined)
        sheet.calcEngine.formulaChanged(
          sheet,
          change.row,
          change.col,
          change.formula ?? null,
          change.ast,
          change.r1c1,
          change.fresh === true,
        );
      else if (change.fresh)
        sheet.calcEngine.formulaChanged(
          sheet,
          change.row,
          change.col,
          change.formula ?? null,
          undefined,
          undefined,
          true,
        );
      else
        sheet.calcEngine.formulaChanged(
          sheet,
          change.row,
          change.col,
          change.formula ?? null,
        );
    } else
      sheet.calcEngine.valueChanged?.(
        sheet,
        change.row,
        change.col,
        change.value,
      );
  // Work the calculation service queued while it was suspended - a changed
  // external-workbook value pushes cells straight into the engine queue - runs
  // on the resume, like the trial (probe item `ext-suspend`).
  if (queue.length || all || bulk || sheet.calcEngine.hasPendingWork?.())
    sheet.calcEngine.recalculate(sheet, all || bulk);
  _emitCalcRangeChanges(sheet);
}
