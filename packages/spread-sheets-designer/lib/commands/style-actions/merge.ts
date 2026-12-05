import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';
import { H } from './style-catalog.ts';

/* Trial (TASK 75 r3, true multi-cell probes): the merge commands work on every execute
 * path — the earlier "bare no-op" readings were the harness collapsing the selection.
 * `mergeCells` writes only the span, `mergeAcross` one span per row (no alignment),
 * `mergeCenterButton` the span plus `hAlign: center` on the anchor. A single-cell
 * selection never creates a span; only the centre variants align it. */
export function mergeCenter(d: Designer, mode = 'center'): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rowCount = Math.max(1, range.rowCount),
      colCount = Math.max(1, range.colCount);
    if (rowCount === 1 && colCount === 1) {
      if (mode === 'center')
        internals(sheet)._setStyleProperty(r, c, 'hAlign', H.center);
      continue;
    }
    if (mode === 'across') {
      for (let row = r; row < r + rowCount; row++)
        sheet.addSpan(row, c, 1, colCount);
      continue;
    }
    sheet.addSpan(r, c, rowCount, colCount);
    // The trial's Merge & Centre writes only `hAlign: 1` on the anchor (probe: no vAlign).
    if (mode === 'center')
      internals(sheet)._setStyleProperty(r, c, 'hAlign', H.center);
  }
}
export function unmerge(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    for (let row = r; row < r + Math.max(1, range.rowCount); row++)
      for (let col = c; col < c + Math.max(1, range.colCount); col++)
        sheet.removeSpan(row, col);
  }
}
export function mergeAcross(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    for (let row = r; row < r + Math.max(1, range.rowCount); row++)
      sheet.addSpan(row, c, 1, Math.max(1, range.colCount));
  }
}
