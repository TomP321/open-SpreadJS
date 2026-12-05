import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { SelectionRange, Worksheet } from '../../core-internals.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function setStyleProperty(
  sheet: Worksheet,
  ranges: SelectionRange[],
  property: string,
  value: unknown,
): void {
  for (const range of ranges) {
    const r = range.row,
      c = range.col;
    const rows =
      r < 0 ? [r] : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols =
      c < 0 ? [c] : Array.from({ length: range.colCount }, (_, i) => c + i);
    if (r < 0 && range.rowCount > 1)
      rows.splice(
        0,
        rows.length,
        ...Array.from({ length: range.rowCount }, (_, i) => i),
      );
    for (const row of rows)
      for (const col of cols)
        internals(sheet)._setStyleProperty(row, col, property, value);
  }
}

export function applyStyle(
  d: Designer,
  property: string,
  value: unknown,
): void {
  setStyleProperty(
    activeSheet(d),
    activeRanges(activeSheet(d)),
    property,
    value,
  );
}
