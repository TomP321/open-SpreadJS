import type { GC } from '@mescius/spread-sheets';
import { activeSheet } from '../commands/base.ts';
import { internals } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { resolveText } from '../resolve.ts';

/** Queue a sheet repaint after a table/chart/sparkline model change. */
export function repaint(d: Designer): void {
  internals(activeSheet(d))._view()?.schedule?.();
  d.invalidate();
}

/** Resource lookup for the trial's message-box sentences (labels live in resources). */
export const text = (d: Designer, key: string, fallback: string): string =>
  resolveText(`\${res.${key}}`, d.resources) || fallback;

export type Table = GC.Spread.Sheets.Tables.Table;
export type Sheet = ReturnType<typeof activeSheet>;
/** Range-like view of the core `Range` the table commands read. */
export type Bounds = {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
};
/**
 * The ACTIVE cell — the trial's contextual triggers (`TableSelected`,
 * `SparklineSelected`, `FormulaSparklineSelected`) act on the active cell, not
 * on the selection top-left (`.probe/t74/measure9-official.json` spark-range:
 * the tab closed when the active cell landed on a sparkline-free cell while the
 * selection still covered sparkline cells).
 */
export function cursor(d: Designer): { row: number; col: number } {
  const sheet = activeSheet(d);
  const row = sheet.getActiveRowIndex();
  const col = sheet.getActiveColumnIndex();
  return { row: row < 0 ? 0 : row, col: col < 0 ? 0 : col };
}
