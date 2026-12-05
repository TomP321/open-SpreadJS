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
export function hitTest(
  sheet: Worksheet,
  x: number,
  y: number,
): HitTestInformation {
  const view = sheet.parent?._renderer?.();
  const displayed = !!view && view.sheet === sheet;
  // The renderer measures in its animation frame; a synchronous hit test has to
  // make sure the viewport geometry exists before reading it.
  if (displayed && (!view!.viewWidth || !view!.viewHeight)) view!.layout();
  const zoom = displayed ? view!.zoom : 1;
  const gutters = sheet._outlineGutters();
  let headerWidth = 0;
  if (displayed) headerWidth = view!.headerWidth;
  else if (sheet.options.rowHeaderVisible)
    headerWidth =
      sheet
        ._columnLayout(SheetArea.rowHeader)
        .prefixSum(sheet.getColumnCount(SheetArea.rowHeader)) *
        zoom +
      gutters.row;
  let headerHeight = 0;
  if (displayed) headerHeight = view!.headerHeight;
  else if (sheet.options.colHeaderVisible)
    headerHeight =
      sheet
        ._rowLayout(SheetArea.colHeader)
        .prefixSum(sheet.getRowCount(SheetArea.colHeader)) *
        zoom +
      gutters.col;
  const viewWidth = displayed ? view!.viewWidth : Number.POSITIVE_INFINITY;
  const viewHeight = displayed ? view!.viewHeight : Number.POSITIVE_INFINITY;
  const columns = hitAxis(
    sheet._columnLayout(SheetArea.viewport),
    x,
    headerWidth,
    viewWidth,
    displayed ? view!.scrollX : 0,
    zoom,
    sheet.frozenColumnCount(),
    sheet.frozenTrailingColumnCount(),
    displayed,
  );
  const rows = hitAxis(
    sheet._rowLayout(SheetArea.viewport),
    y,
    headerHeight,
    viewHeight,
    displayed ? view!.scrollY : 0,
    zoom,
    sheet.frozenRowCount(),
    sheet.frozenTrailingRowCount(),
    displayed,
  );
  // TASK 158 (`.probe/t158/v5-strip4.json`): inside the outline strip the trial's result has
  // EXACTLY the keys `x`, `y`, `outlineHitInfo` — no row/column band fields at all — and the
  // info is `null` (not absent) for the strip's background (`what: 'empty'`).
  const outline = displayed ? view!.outlineHit(x, y) : null;
  if (outline) {
    // Outline-strip runtime results intentionally omit the required viewport fields.
    return {
      x,
      y,
      outlineHitInfo: { what: outline.what, info: outline.info ?? null },
    } as unknown as HitTestInformation;
  }
  // The trial always creates the `row`/`col` own properties in this key order
  // (they stay `undefined` when the point is not inside a row/column band, which
  // is what `Object.keys` and `JSON.stringify` of the trial's result show).
  const rowViewportIndex = rows.band;
  const colViewportIndex = columns.band;
  let row: number | undefined;
  if (rows.band === -1) row = 0;
  else if (rows.band !== null && rows.index !== null) row = rows.index;
  let col: number | undefined;
  if (columns.band === -1) col = 0;
  else if (columns.band !== null && columns.index !== null) col = columns.index;
  let hitTestType: number;
  switch (true) {
    case rows.band === -1 && columns.band === -1:
      hitTestType = SheetArea.corner;
      break;
    case rows.band === -1:
      hitTestType = SheetArea.colHeader;
      break;
    case columns.band === -1:
      hitTestType = SheetArea.rowHeader;
      break;
    default:
      hitTestType = SheetArea.viewport;
  }
  return {
    x,
    y,
    rowViewportIndex,
    colViewportIndex,
    row,
    col,
    hitTestType,
  };
}
