import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { internals } from '../core-internals.ts';

/** Toggle the workbook-level Focus Cell highlight (active row/column tint). */
export function toggleFocusCell(d: Designer): void {  const focus = (d.getWorkbook().options.focusCell ?? {}) as { enabled?: boolean; color?: string; opacity?: number };
  // Trial (TASK 75 probe): enabling serialises the default green colour explicitly.
  const next = { ...focus, enabled: !focus.enabled };
  if (next.enabled && next.color === undefined) next.color = '#00b050';
  d.getWorkbook().options.focusCell = next;
  d._focusCell = !!next.enabled;
  d.invalidate();
}
/** Set the Focus Cell tint colour (implies enabling the highlight). */
export function applyFocusCellColor(d: Designer, color: string): void {
  const focus = (d.getWorkbook().options.focusCell ?? {}) as { enabled?: boolean; color?: string; opacity?: number };
  d.getWorkbook().options.focusCell = { ...focus, enabled: true, color };
  d._focusCell = true;
  d.invalidate();
}
export function zoomToSelection(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return;
  let width = 0, height = 0;
  for (let c = range.col; c < range.col + Math.max(1, range.colCount); c++) width += sheet.getColumnWidth(c) ?? 0;
  for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++) height += sheet.getRowHeight(r) ?? 0;
  if (width <= 0 || height <= 0) return;
  // Trial (TASK 75 r3, four-viewport probe): fit the whole selection into the viewport
  // plus headers: z = min((vw+40)/(W+40), (vh+20)/(H+20)), clamped to [0.1, 4].
  // `vw`/`vh` are the viewport rects *without* the row-/column-header strips; the
  // constants 40/20 add the header strips back (both sides' header sizes).
  let vw = sheet.getViewportWidth(1), vh = sheet.getViewportHeight(1);
  if (!(vw > 0) || !(vh > 0)) {
    // Narrow/headless hosts can report non-positive rects; fall back to the raw canvas
    // rect (which already includes the header strips the constants below would add).
    const view = internals(sheet)._view?.();
    if (view?.viewWidth && view.viewWidth > 0) vw = view.viewWidth - (view.headerWidth ?? 0);
    if (view?.viewHeight && view.viewHeight > 0) vh = view.viewHeight - (view.headerHeight ?? 0);
    if (!(vw > 0) || !(vh > 0)) return;
  }
  const zoom = Math.min((vw + 40) / (width + 40), (vh + 20) / (height + 20));
  // Trial (TASK 75 r4): the fitted factor is kept at 12 significant digits (its JSON shows
  // 3.76829268293 for a 2x2 selection, not the full double).
  sheet.zoom(Number(Math.min(4, Math.max(0.1, zoom)).toPrecision(12)));
  // The trial also scrolls the selection to the viewport origin (leftCell/topCell = selection start).
  sheet.showCell(range.row, range.col, 0, 0);
}
