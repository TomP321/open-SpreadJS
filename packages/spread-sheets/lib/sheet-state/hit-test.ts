import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';
import type { HitTestInformation } from './types.ts';
import { hitAxis } from './hit-axis.ts';

const SheetArea = GC.Spread.Sheets.SheetArea;

/**
 * `hitTest(x, y)`: the trial's `IHitTestInformation` core fields. Coordinates
 * are sheet-viewport pixels (the top-left header corner is `(0, 0)`). Uses the
 * attached renderer's geometry when the sheet is displayed; a headless sheet
 * answers with its own layout and no scroll offset. The trial's boundary
 * extras (`resizeInfo`, `dragInfo`, `XL`/`YL`) are not reproduced - see
 * docs/STATUS.md.
 */
export function hitTest(sheet: Worksheet, x: number, y: number): HitTestInformation {
  const view = sheet.parent?._renderer?.();
  const displayed = !!view && view.sheet === sheet;
  // The renderer measures in its animation frame; a synchronous hit test has to
  // make sure the viewport geometry exists before reading it.
  if (displayed && (!view!.viewWidth || !view!.viewHeight)) view!.layout();
  const zoom = displayed ? view!.zoom : 1;
  const gutters = sheet._outlineGutters();
  const headerWidth = displayed
    ? view!.headerWidth
    : sheet.options.rowHeaderVisible
      ? sheet._columnLayout(SheetArea.rowHeader).prefixSum(sheet.getColumnCount(SheetArea.rowHeader)) * zoom + gutters.row
      : 0;
  const headerHeight = displayed
    ? view!.headerHeight
    : sheet.options.colHeaderVisible
      ? sheet._rowLayout(SheetArea.colHeader).prefixSum(sheet.getRowCount(SheetArea.colHeader)) * zoom + gutters.col
      : 0;
  const viewWidth = displayed ? view!.viewWidth : Number.POSITIVE_INFINITY;
  const viewHeight = displayed ? view!.viewHeight : Number.POSITIVE_INFINITY;
  const columns = hitAxis(sheet._columnLayout(SheetArea.viewport), x, headerWidth, viewWidth, displayed ? view!.scrollX : 0, zoom, sheet.frozenColumnCount(), sheet.frozenTrailingColumnCount(), displayed);
  const rows = hitAxis(sheet._rowLayout(SheetArea.viewport), y, headerHeight, viewHeight, displayed ? view!.scrollY : 0, zoom, sheet.frozenRowCount(), sheet.frozenTrailingRowCount(), displayed);
  // TASK 158 (`.probe/t158/v5-strip4.json`): inside the outline strip the trial's result has
  // EXACTLY the keys `x`, `y`, `outlineHitInfo` — no row/column band fields at all — and the
  // info is `null` (not absent) for the strip's background (`what: 'empty'`).
  const outline = displayed ? view!.outlineHit(x, y) : null;
  if (outline) {
    return { x, y, outlineHitInfo: { what: outline.what, info: outline.info ?? null } } as unknown as HitTestInformation;
  }
  // The trial always creates the `row`/`col` own properties in this key order
  // (they stay `undefined` when the point is not inside a row/column band, which
  // is what `Object.keys` and `JSON.stringify` of the trial's result show).
  return {
    x,
    y,
    rowViewportIndex: rows.band,
    colViewportIndex: columns.band,
    row: rows.band === -1 ? 0 : rows.band !== null && rows.index !== null ? rows.index : undefined,
    col: columns.band === -1 ? 0 : columns.band !== null && columns.index !== null ? columns.index : undefined,
    hitTestType:
      rows.band === -1 && columns.band === -1
        ? SheetArea.corner
        : rows.band === -1
          ? SheetArea.colHeader
          : columns.band === -1
            ? SheetArea.rowHeader
            : SheetArea.viewport,
    ...(outline ? { outlineHitInfo: outline as unknown as HitTestInformation['outlineHitInfo'] } : {}),
  };
}
