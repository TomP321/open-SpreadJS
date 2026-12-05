import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function fillDirection(d: Designer, direction: string): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return;
  const r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  const rc = Math.max(1, range.rowCount),
    cc = Math.max(1, range.colCount);
  /* Trial (TASK 75 sweep): a Fill command on a SINGLE cell copies the adjacent source
   * cell across the fill edge — value or relative-adjusted formula, plus the source's
   * computed style condensed into a materialized record. */
  if (rc === 1 && cc === 1) {
    let source: [number, number];
    switch (direction) {
      case 'down':
        source = [r - 1, c];
        break;
      case 'up':
        source = [r + 1, c];
        break;
      case 'left':
        source = [r, c + 1];
        break;
      default:
        source = [r, c - 1];
        break;
    }
    if (
      source[0] < 0 ||
      source[1] < 0 ||
      source[0] >= sheet.getRowCount() ||
      source[1] >= sheet.getColumnCount()
    )
      return;
    const formula = sheet.getFormula(source[0], source[1]);
    if (formula)
      sheet.setFormula(
        r,
        c,
        internals(sheet)._translateFormula(
          formula,
          r - source[0],
          c - source[1],
        ),
      );
    else sheet.setValue(r, c, sheet.getValue(source[0], source[1]));
    const record = internals(sheet)._fillStyleRecord(source[0], source[1]);
    const style = Object.assign(new d.gc.Spread.Sheets.Style(), record);
    sheet.setStyle(r, c, style);
    return;
  }
  const srcR = direction === 'up' ? r + rc - 1 : r;
  const srcC = direction === 'left' ? c + cc - 1 : c;
  /* Trial (TASK 75 r4, Fill Down probe): the multi-cell fill copies the source cell's
   * computed style onto every target as a materialised record, exactly like the
   * single-cell path. */
  const fillStyle = (
    targetRow: number,
    targetCol: number,
    sourceRow: number,
    sourceCol: number,
  ): void => {
    const record = internals(sheet)._fillStyleRecord(sourceRow, sourceCol);
    sheet.setStyle(
      targetRow,
      targetCol,
      Object.assign(new d.gc.Spread.Sheets.Style(), record),
    );
  };
  if (direction === 'down' || direction === 'up') {
    for (let row = 0; row < rc; row++)
      for (let col = 0; col < cc; col++) {
        if (row === (direction === 'down' ? 0 : rc - 1)) continue;
        const sourceRow = direction === 'down' ? r : r + rc - 1;
        const formula = sheet.getFormula(sourceRow, c + col);
        if (formula) sheet.setFormula(r + row, c + col, formula);
        else
          sheet.setValue(r + row, c + col, sheet.getValue(sourceRow, c + col));
        fillStyle(r + row, c + col, sourceRow, c + col);
      }
  } else {
    for (let row = 0; row < rc; row++)
      for (let col = 0; col < cc; col++) {
        if (col === (direction === 'right' ? 0 : cc - 1)) continue;
        const sourceCol = direction === 'right' ? c : c + cc - 1;
        const formula = sheet.getFormula(r + row, sourceCol);
        if (formula) sheet.setFormula(r + row, c + col, formula);
        else
          sheet.setValue(r + row, c + col, sheet.getValue(r + row, sourceCol));
        fillStyle(r + row, c + col, r + row, sourceCol);
      }
  }
  void srcR;
  void srcC;
}
