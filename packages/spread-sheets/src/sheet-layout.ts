/**
 * Row/column geometry of `Worksheet`: per-index dimensions, axis
 * metadata, merged spans, frozen panes and the browser-measured auto-fit.
 * Bodies moved out of `worksheet.ts` unchanged (`this` renamed to the
 * `sheet` parameter); the class keeps thin delegating methods.
 */
import { GC } from './generated/enums.js';
import { notImplemented } from './not-implemented.js';
import { designerSerializationMode } from './serialization-mode.js';
import { Range, canvasFont } from './primitives.js';
import type { JsonRecord } from './serialization.js';
import { coordinate, count, _worksheetDataChanged } from './sheet-common.js';
import { Events } from './events.js';
import { _expandSelectionToSpans } from './sheet-selection.js';
import type { Worksheet } from './worksheet.js';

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
    sheet.settings.frozenRowCount = value;
    sheet.settings.topCellIndex = topRow + value;
    sheet.invalidateLayout();
}

export function frozenColumnCount(sheet: Worksheet, value?: number, leftCol = 0): number | void {
    if (value === undefined) return Number(sheet.settings.frozenColCount);
    count(value);
    sheet.settings.frozenColCount = value;
    sheet.settings.leftCellIndex = leftCol + value;
    sheet.invalidateLayout();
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
    const view = sheet._view()?.cellRect(row, col);
    if (view) return view;
    const gutter = sheet._outlineGutters();
    return { x: sheet.cols.prefixSum(col) + 40 + gutter.row, y: sheet.rows.prefixSum(row) + 20 + gutter.col, width: sheet.cols.getSize(col), height: sheet.rows.getSize(row) };
}
