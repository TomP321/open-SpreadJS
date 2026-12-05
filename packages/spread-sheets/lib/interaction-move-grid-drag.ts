import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import type { Drag } from './interaction-types.ts';
import { Events } from './events.ts';
import { ltext } from './localization.ts';
import { Range } from './primitives.ts';
export function moveGridDrag(
  this: InteractionState,
  s: Worksheet,
  drag: Drag,
  x: number,
  y: number,
): void {
  if (drag.kind === 'resizeRow' || drag.kind === 'resizeCol') {
    const row = drag.kind === 'resizeRow',
      index = row ? drag.start.row : drag.start.col;
    // TASK 123 (resize-drag probe): the trial drags the EDGE with the POINTER (new size =
    // pointer − axisStart, clamped by the min size), not a delta from the grab offset — a
    // grab 4 px left of the boundary ends with the column 4 px narrower than a delta drag.
    const slot = (row ? this.view.rows : this.view.cols).find(
      (r) => r.index === index,
    );
    const pointerPosition = row ? y : x;
    const size = Math.max(
      0,
      Math.round(
        slot
          ? (pointerPosition - slot.position) / this.view.zoom
          : drag.initial,
      ),
    );
    const info = {
      ...this.info(drag.start),
      [row ? 'rowList' : 'colList']: [index],
      header: false,
      newSize: size,
      cancel: false,
    };
    s._emit(row ? Events.RowHeightChanging : Events.ColumnWidthChanging, info);
    if (!info.cancel) {
      if (row) s.setRowHeight(index, size);
      else s.setColumnWidth(index, size);
    }
    // TASK 133: the trial paints dotted guide lines at the row/column's stationary edge and the
    // dragged edge (both edges of the band) across the whole canvas while the button is held.
    if (slot)
      this.view.resizeGuide = { row, start: slot.position, at: row ? y : x };
    if (this.view.workbook.options.showResizeTip)
      this.view.overlay.title = row
        ? ltext('status.heightTip', 'Height: {0} pixels', Math.round(size))
        : ltext('status.widthTip', 'Width: {0} pixels', Math.round(size));
    return;
  }
  if (y > this.view.viewHeight - 10) this.view.scroll(20, 0);
  else if (y < this.view.headerHeight) this.view.scroll(-20, 0);
  if (x > this.view.viewWidth - 10) this.view.scroll(0, 20);
  else if (x < this.view.headerWidth) this.view.scroll(0, -20);
  const hit = this.view.hitTest(
    Math.max(0, Math.min(this.view.viewWidth - 1, x)),
    Math.max(0, Math.min(this.view.viewHeight - 1, y)),
  );
  if (!hit) return;
  drag.last = { row: Math.max(0, hit.row), col: Math.max(0, hit.col) };
  if (drag.kind === 'resizeTable' && drag.original) {
    const o = drag.original;
    const next = new Range(
      o.row,
      o.col,
      Math.max(1, drag.last.row - o.row + 1),
      Math.max(1, drag.last.col - o.col + 1),
    );
    if (!next.equals(drag.range)) {
      s.tables.resize(String(drag.table), next);
      drag.range = next;
    }
    return;
  }
  if (drag.kind === 'select') {
    if (s.selectionPolicy() === 0) return;
    // TASK 103 (official drag battery): a Shift+drag extends between the anchor and the current
    // pointer position; a plain drag runs from the press point. Whole-axis semantics from the
    // press point (header press keeps whole rows/columns; corner press keeps select-all).
    const R = s.getRowCount(),
      C = s.getColumnCount();
    const anchor = drag.extend && this.anchor ? this.anchor : drag.start;
    let range: Range;
    switch (true) {
      case drag.start.row < 0 && drag.start.col < 0:
        range = new Range(-1, -1, R, C);
        break;
      case drag.start.col < 0: {
        const firstRow = Math.min(anchor.row, drag.last.row),
          lastRow = Math.max(anchor.row, drag.last.row);
        range = new Range(firstRow, -1, lastRow - firstRow + 1, C);
        break;
      }
      case drag.start.row < 0: {
        const firstCol = Math.min(anchor.col, drag.last.col),
          lastCol = Math.max(anchor.col, drag.last.col);
        range = new Range(-1, firstCol, R, lastCol - firstCol + 1);
        break;
      }
      default:
        range = new Range(
          Math.min(anchor.row, drag.last.row),
          Math.min(anchor.col, drag.last.col),
          Math.abs(drag.last.row - anchor.row) + 1,
          Math.abs(drag.last.col - anchor.col) + 1,
        );
    }
    const before = s.getSelections();
    if (before.length > 1) before.pop();
    else before.length = 0;
    s._setUserSelections([...before, range], this.anchor.row, this.anchor.col);
    this.applySelectionUnit();
  }
}
