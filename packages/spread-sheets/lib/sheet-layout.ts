/**
 * Row/column geometry of `Worksheet`: per-index dimensions, axis
 * metadata, merged spans, frozen panes and the browser-measured auto-fit.
 * Bodies moved out of `worksheet.ts` unchanged (`this` renamed to the
 * `sheet` parameter); the class keeps thin delegating methods.
 */
import { GC } from './generated/enums.ts';
import { notImplemented } from './not-implemented.ts';
import { designerSerializationMode } from './serialization-mode.ts';
import { Range, canvasFont } from './primitives.ts';
import type { JsonRecord } from './serialization.ts';
import { coordinate, count, _worksheetDataChanged } from './sheet-common.ts';
import { Events } from './events.ts';
import { _expandSelectionToSpans } from './sheet-selection.ts';
import { axisPlacement } from './rendering-geometry.ts';
import type { Worksheet } from './worksheet.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function setDimension(sheet: Worksheet, axis: 'row' | 'col', index: number, value: number | string, area: number): void {
    coordinate(index, true);
    if (typeof value === 'string') notImplemented('Worksheet dynamic row/column sizes');
    if (!Number.isFinite(value) || value < 0) throw new RangeError('Invalid row height or column width');
    if (index === -1) {
      if (axis === 'row') {
        if (area === SheetArea.colHeader) sheet.defaults.colHeaderRowHeight = value;
        else sheet.defaults.rowHeight = value;
      } else if (area === SheetArea.rowHeader) sheet.defaults.rowHeaderColWidth = value;
      else sheet.defaults.colWidth = value;
      return;
    }
    const layout = axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
      oldValue = layout.getStoredSize(index) ?? null;
    layout.setSize(index, value);
    sheet.axisChanged(axis, index, area, axis === 'row' ? 'height' : 'width', oldValue, value);
}

export function axisMetadata(sheet: Worksheet, axis: 'row' | 'col', area: number): Map<number, JsonRecord> {
    const layout = axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area);
    let map = sheet.metadata.get(layout);
    if (!map) sheet.metadata.set(layout, (map = new Map()));
    return map;
}

export function setAxisMetadata(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    area: number,
    property: string,
    value: unknown,
  ): void {
    const map = sheet.axisMetadata(axis, area);
    map.set(index, { ...map.get(index), [property]: value });
}

export function addSpan(sheet: Worksheet, row: number, col: number, rowCount: number, colCount: number, area = VIEW): void {
    coordinate(row);
    coordinate(col);
    count(rowCount);
    count(colCount);
    if (!rowCount || !colCount) return;
    // TASK 134 (`span_oob2`, `B.addspan_past`): the trial CLAMPS the span to the sheet's
    // row/column count when storing it (addSpan(9,6,3,4) on a 10x8 sheet answers 1x2).
    rowCount = Math.min(rowCount, sheet.getRowCount(area) - row);
    colCount = Math.min(colCount, sheet.getColumnCount(area) - col);
    if (rowCount < 1 || colCount < 1) return;
    const span = new Range(row, col, rowCount, colCount),
      spans = sheet.area(area).spans;
    // Trial (TASK 117 probe): re-adding the EXACT span that already exists is a
    // silent no-op; only a genuinely overlapping span is rejected.
    if (spans.some((s) => s.row === row && s.col === col && s.rowCount === rowCount && s.colCount === colCount)) return;
    if (spans.some((s) => s.intersect(row, col, rowCount, colCount))) throw new Error('Overlapping spans');
    spans.push(span);
    // TASK 134 battery 6 (`batt6.addSpan`, probe `span_add`): the trial announces a span change
    // as two `WorksheetDataChanged` events — first the clear of the covered area, then the add
    // with the new range.
    _worksheetDataChanged(sheet, 'span', { isClear: true, sheet });
    _worksheetDataChanged(sheet, 'span', { isAdd: true, range: span, sheet });
    // TASK 56 (`t56-sel` probe): the trial re-normalizes stored selections when a span is added
    // (default A1 selection + span at A1 => getSelections reports the whole span).
    sheet.selections = _expandSelectionToSpans(sheet, sheet.selections);
    sheet.batch.invalidate(true);
}

export function removeSpan(sheet: Worksheet, row: number, col: number, area = VIEW): void {
    const data = sheet.area(area);
    const had = data.spans.some((span) => span.row === row && span.col === col);
    data.spans = data.spans.filter((span) => span.row !== row || span.col !== col);
    if (had) _worksheetDataChanged(sheet, 'span', { isClear: true }); // TASK 134 `batt6.removeSpan`, probe `span_remove`
    sheet.batch.invalidate(true);
}

export function frozenRowCount(sheet: Worksheet, value?: number, topRow = 0): number | void {
    if (value === undefined) return Number(sheet.settings.frozenRowCount);
    count(value);
    const prev = Number(sheet.settings.frozenRowCount);
    sheet.settings.frozenRowCount = value;
    sheet.settings.topCellIndex = topRow + value;
    _freezeScrollAdjust(sheet, 'row', prev, value);
    sheet.invalidateLayout();
}

export function frozenColumnCount(sheet: Worksheet, value?: number, leftCol = 0): number | void {
    if (value === undefined) return Number(sheet.settings.frozenColCount);
    count(value);
    const prev = Number(sheet.settings.frozenColCount);
    sheet.settings.frozenColCount = value;
    sheet.settings.leftCellIndex = leftCol + value;
    _freezeScrollAdjust(sheet, 'col', prev, value);
    sheet.invalidateLayout();
}

/**
 * TASK 158 trial parity: changing the frozen leading band re-anchors the scrolled
 * band. Growing the band keeps the band's top row pinned to it (the trial shows the
 * same top row right below the new band); shrinking it scrolls the released rows in
 * and resets the offset to 0 (`top: 0` after `frozenRowCount(0)`).
 */
function _freezeScrollAdjust(sheet: Worksheet, axis: 'row' | 'col', prev: number, value: number): void {
    if (value === prev) return;
    const view = sheet.parent?.getActiveSheet() === sheet ? sheet._view() : undefined;
    if (!view) return;
    const lay = axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
    const cur = axis === 'row' ? view.scrollY : view.scrollX;
    const next = value < prev
      ? 0
      : Math.max(0, lay.prefixSum(Math.max(lay.indexAtOffset(lay.prefixSum(prev) + cur), value)) - lay.prefixSum(value));
    if (axis === 'row') view.setScroll(view.scrollX, next);
    else view.setScroll(next, view.scrollY);
}

export function frozenTrailingRowCount(sheet: Worksheet, value?: number, stickToEdge?: boolean): number | void {
    if (value === undefined) return Number(sheet.settings.frozenTrailingRowCount);
    count(value);
    sheet.settings.frozenTrailingRowCount = value;
    if (stickToEdge !== undefined) sheet.settings.frozenTrailingRowStickToEdge = stickToEdge;
    sheet.invalidateLayout();
}

export function frozenTrailingColumnCount(sheet: Worksheet, value?: number, stickToEdge?: boolean): number | void {
    if (value === undefined) return Number(sheet.settings.frozenTrailingColCount);
    count(value);
    sheet.settings.frozenTrailingColCount = value;
    if (stickToEdge !== undefined) sheet.settings.frozenTrailingColumnStickToEdge = stickToEdge;
    sheet.invalidateLayout();
}

export function autoFitRow(sheet: Worksheet, row: number): void {
    coordinate(row);
    const ctx = sheet.measureContext(); let height = 0;
    for (const [r, col] of sheet.area().cells.entries()) if (r === row && !sheet.getSpan(row, col)) {
      const style = sheet.getActualStyle(row, col); ctx.font = canvasFont(style);
      const size = Number((ctx.font.match(/([\d.]+)px/) ?? [0, 14.6667])[1]);
      const text = sheet.getText(row, col), cap = Math.max(1, sheet.cols.getSize(col) - 4);
      // TASK 139 (trial probes: 20 words at column 62 -> 10 lines, at 80 -> 7, at 120 -> 5; a
      // 5-word line in a 8 px column -> 15 lines): word-wrapped lines are packed greedily with
      // spaces into (columnWidth - 4) px, and a word wider than the column splits per character.
      let lines = 0;
      if (style.wordWrap) {
        for (const para of text.split('\n')) {
          let cur = '';
          for (const word of para.split(' ')) {
            const pieces = word && ctx.measureText(word).width > cap ? Array.from(word) : [word];
            for (const piece of pieces) {
              const cand = cur ? `${cur} ${piece}` : piece;
              if (cur && ctx.measureText(cand).width > cap) { lines++; cur = piece; } else cur = cand;
            }
          }
          lines++;
        }
      } else lines = text.split('\n').length;
      // TASK 139 (battery `g2.autoFit_calib`, calibrated on the trial: 9pt→17, 11pt→21,
      // 20pt→35, 11pt 3 lines→57, 6 lines→111): the fitted height is
      // lines × (fontBoundingBoxAscent + fontBoundingBoxDescent) + 3 — no 20 px floor.
      const box = ctx.measureText('Agxy');
      const lineHeight = box.fontBoundingBoxAscent !== undefined && box.fontBoundingBoxDescent !== undefined
        ? box.fontBoundingBoxAscent + box.fontBoundingBoxDescent
        : Math.ceil(size * 1.2); // jsdom fallback (no fontBoundingBox metrics)
      height = Math.max(height, lineHeight * lines + 3);
    }
    // Trial (TASK 75 r3): a fitted height equal to the current one is not recorded —
    // a row without measurable content keeps no explicit size after AutoFit Row Height.
    if (height && sheet.getRowHeight(row) !== height) sheet.setRowHeight(row, height);
}

export function autoFitColumn(sheet: Worksheet, col: number): void {
    coordinate(col);
    const ctx = sheet.measureContext(); let width = 0;
    for (const [row, c] of sheet.area().cells.entries()) if (c === col && !sheet.getSpan(row, col)) {
      const style = sheet.getActualStyle(row, col); ctx.font = canvasFont(style);
      // Trial (TASK 75 r4, side-by-side canvas probe): the fitted width is the measured
      // text plus 3 px (not 8), and empty text lines do not participate.
      for (const text of sheet.getText(row, col).split('\n'))
        if (text) width = Math.max(width, ctx.measureText(text).width + 3 + Number(style.textIndent ?? 0) * 8);
    }
    // A column without measurable content keeps its current width (trial).
    if (width) sheet.setColumnWidth(col, Math.ceil(width));
}

export function measureContext(sheet: Worksheet, ): CanvasRenderingContext2D {
    const context = sheet.parent?._renderer()?.context ?? (typeof CanvasRenderingContext2D !== 'undefined' ? document.createElement('canvas').getContext('2d') : null);
    if (!context) return notImplemented('Worksheet.autoFit (requires browser text measurement)');
    return context;
}

/* ---- More `Worksheet` method bodies (moved out unchanged; `this` renamed
   to the `sheet` parameter). ---- */

export function _setRowVisible(sheet: Worksheet, row: number, value: boolean, area = VIEW, record = true): void {
    const layout = sheet._rowLayout(area),
      old = layout.isVisible(row);
    if (old !== value) {
      // TASK 134 battery 6 (`batt6.setRowVisible`/`setRowHidden`): the trial offers the
      // cancellable `RowChanging` before a visibility change, then the `RowChanged`.
      const changing = sheet.axisInfo('row', row, area, 'isVisible', old, value);
      changing.cancel = false;
      sheet._emit(Events.RowChanging, changing);
      if (changing.cancel) return;
    }
    layout.setVisible(row, value, record);
    // TASK 140 (t135 keys `hideRows`/`unHideRows`, probe `.probe/t140/idx-probe.mjs`):
    // hiding rows walks the serialized `topCellIndex` down past the hidden band
    // (hide 0..4 -> 5); unhiding never walks it back (`hider1`: hide 0 then show 0
    // keeps 1 — the trial's value is sticky). Only the viewport area tracks it.
    if (!value && area === VIEW) {
      let top = Number(sheet.settings.topCellIndex ?? 0);
      while (top < sheet.getRowCount(VIEW) - 1 && !layout.isVisible(top)) top++;
      sheet.settings.topCellIndex = top;
    }
    sheet.axisChanged('row', row, area, 'isVisible', old, value);
}

export function _setColumnVisible(sheet: Worksheet, col: number, value: boolean, area = VIEW, record = true): void {
    const layout = sheet._columnLayout(area),
      old = layout.isVisible(col);
    if (old !== value) {
      const changing = sheet.axisInfo('col', col, area, 'isVisible', old, value);
      changing.cancel = false;
      sheet._emit(Events.ColumnChanging, changing);
      if (changing.cancel) return;
    }
    layout.setVisible(col, value, record);
    /* TASK 144 (battery `hideColumns`: hide 0..2 -> leftCellIndex 3): like the rows'
     * `topCellIndex` walk (TASK 140), hiding columns walks the serialized `leftCellIndex`
     * past the hidden band. Unhiding never walks it back. Only the viewport area tracks it,
     * and ONLY the Designer build does it for columns at all — the plain build's API answers
     * `leftCellIndex: 0` after the same hides (TASK 140 probe `hideC3`). */
    if (!value && area === VIEW && designerSerializationMode()) {
      let left = Number(sheet.settings.leftCellIndex ?? 0);
      while (left < sheet.getColumnCount(VIEW) - 1 && !layout.isVisible(left)) left++;
      sheet.settings.leftCellIndex = left;
    }
    sheet.axisChanged('col', col, area, 'isVisible', old, value);
}

export function _rowCount(sheet: Worksheet, value?: number, area = VIEW): number | Worksheet {
    if (value === undefined) return sheet.getRowCount(area);
    sheet.setRowCount(value, area);
    return sheet;
}

export function _columnCount(sheet: Worksheet, value?: number, area = VIEW): number | Worksheet {
    if (value === undefined) return sheet.getColumnCount(area);
    sheet.setColumnCount(value, area);
    return sheet;
}

export function _outlineGutters(sheet: Worksheet): { row: number; col: number } {
    const rowMax = sheet.rowOutlines.getMaxLevel();
    const colMax = sheet.columnOutlines.getMaxLevel();
    return { row: rowMax < 0 ? 0 : 21 + 17 * (rowMax + 1), col: colMax < 0 ? 0 : 21 + 17 * (colMax + 1) };
}

export function getCellRect(sheet: Worksheet, row: number, col: number) {
    // TASK 158 black-box parity: the trial computes the rectangle from the CURRENT layout
    // (headers, frozen bands, scroll offset, hidden items, spans) scaled by the sheet zoom,
    // independent of the last painted frame, and answers with an all-undefined rectangle
    // when the cell has no laid-out position (out of range, scrolled past or off viewport).
    const empty = { x: undefined as unknown as number, y: undefined as unknown as number, width: undefined as unknown as number, height: undefined as unknown as number };
    const rows = sheet._rowLayout(VIEW), cols = sheet._columnLayout(VIEW);
    // TASK 158: the trial answers the layout of the PAINTED (active) sheet only — a
    // rectangle for an inactive sheet comes back all-undefined (`.probe/t158/probe-fresh.js`).
    if (sheet.parent && sheet.parent.getActiveSheet() !== sheet) return empty;
    if (!(row >= 0 && col >= 0 && row < rows.count && col < cols.count)) return empty;
    const zoom = sheet.zoom();
    const span = sheet.getSpan(row, col);
    const r0 = span ? span.row : row, c0 = span ? span.col : col;
    const nr = span ? span.rowCount : 1, nc = span ? span.colCount : 1;
    const size = { width: cols.sum(c0, nc) * zoom, height: rows.sum(r0, nr) * zoom };
    const view = sheet.parent?.getActiveSheet() === sheet ? sheet._view() : undefined;
    // Make the geometry cache synchronous when it lags behind the model (pending rAF relayout).
    if (view && (view.layoutDirty || view.currentSheet !== sheet || view.zoom !== zoom)) view.layout();
    if (!view) {
      // Not the painted sheet (or never painted): the trial answers from plain layout
      // space — headers plus prefix sums, its own per-sheet scroll not observable here.
      const gutter = sheet._outlineGutters();
      return { x: (sheet.cols.prefixSum(c0) + 40 + gutter.row) * zoom, y: (sheet.rows.prefixSum(r0) + 20 + gutter.col) * zoom, ...size };
    }
    const zr = view.zoom || 1;
    const originX = (view.headerWidth - view.rowGutter) / zr * zoom + view.rowGutter;
    const originY = (view.headerHeight - view.colGutter) / zr * zoom + view.colGutter;
    const px = axisPlacement(cols, originX, view.viewWidth, view.scrollX, zoom, sheet.frozenColumnCount(), sheet.frozenTrailingColumnCount(), c0);
    const py = axisPlacement(rows, originY, view.viewHeight, view.scrollY, zoom, sheet.frozenRowCount(), sheet.frozenTrailingRowCount(), r0);
    if (!px || !py) return empty;
    return { x: px.position, y: py.position, ...size };
}
