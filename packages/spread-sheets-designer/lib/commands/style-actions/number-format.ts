import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function setNumberFormat(d: Designer, value: string): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rows =
      range.row < 0
        ? [range.row]
        : Array.from({ length: range.rowCount }, (_, i) => r + i);
    const cols =
      range.col < 0
        ? [range.col]
        : Array.from({ length: range.colCount }, (_, i) => c + i);
    /* Trial (TASK 75 sweep): General sets an empty formatter object (the General
     * formatter), not a missing one. */
    for (const row of rows)
      for (const col of cols)
        internals(sheet)._setStyleProperty(
          row,
          col,
          'formatter',
          value === 'General' ? {} : value,
        );
  }
}
