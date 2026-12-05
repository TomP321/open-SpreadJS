import type { DesignerApi as Designer } from '../../designer-api.ts';
import { styleWriter } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function applyFormatPainter(d: Designer): void {
  const sheet = activeSheet(d);
  const source = d._formatPainterStyle;
  if (!source) return;
  const range = activeRanges(sheet)[0];
  if (!range) return;
  const r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  const rc = range.rowCount < 0 ? sheet.getRowCount() : range.rowCount;
  const cc = range.colCount < 0 ? sheet.getColumnCount() : range.colCount;
  for (let row = r; row < r + rc; row++)
    for (let col = c; col < c + cc; col++)
      styleWriter(sheet).setStyleRecord(
        row,
        col,
        source.clone ? source.clone() : { ...source },
      );
}
