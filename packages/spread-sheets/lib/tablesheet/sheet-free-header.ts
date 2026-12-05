import { Worksheet } from '../worksheet.ts';
import { type SheetState } from './sheet-state.ts';

export function applyFreeHeaderArea(
  this: SheetState,
  sheetJson?: object,
): object | undefined {
  if (sheetJson === undefined) return this.freeHeader?.toJSON();
  const header = new Worksheet();
  header.fromJSON(sheetJson);
  header.setColumnCount(this.getColumnCount());
  this.freeHeader = header;
  const rows = header.getRowCount();
  for (const span of this.getSpans(undefined, 1))
    this.removeSpan(span.row, span.col, 1);
  this.setRowCount(rows + 1, 1);
  for (let row = 0; row < rows; row++) {
    const height = header.getRowHeight(row) ?? 20;
    this.setRowHeight(row, height === 20 ? 30 : height, 1);
  }
  for (const span of header.getSpans())
    this.addSpan(span.row, span.col, span.rowCount, span.colCount, 1);
  this._invalidate();
  return undefined;
}
