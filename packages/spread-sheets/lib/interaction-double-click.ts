import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionDoubleClickMethods = {
  doubleClick(event: MouseEvent): void {
    const resize = this.resizeHit(event),
      s = this.view.sheet!;
    if (resize) {
      const info = {
        sheet: s,
        sheetName: s.name(),
        [resize.row ? 'rowList' : 'colList']: [resize.index],
        header: false,
        cancel: false,
      };
      s._emit(
        resize.row ? Events.RowHeightChanging : Events.ColumnWidthChanging,
        info,
      );
      if (info.cancel) return;
      const before =
        (resize.row
          ? s.getRowHeight(resize.index)
          : s.getColumnWidth(resize.index)) ?? 0;
      if (resize.row) s.autoFitRow(resize.index);
      else s.autoFitColumn(resize.index);
      this.recordResize(
        resize.row,
        resize.index,
        before,
        (resize.row
          ? s.getRowHeight(resize.index)
          : s.getColumnWidth(resize.index)) ?? 0,
      );
      return;
    }
    if (this.handleHit(event) === 'fill') {
      this.doubleClickFill();
      return;
    }
    /* TASK 158 (battery `shape_text`): double-clicking a SHAPE on the trial enters its inline
     * text editor instead of the cell editor under it — the shape becomes the selection and the
     * Designer (which owns the contentEditable overlay) opens it from this internal event. */
    const shapePoint = this.point(event);
    const shape = s.shapes?.hitTest?.(shapePoint.x, shapePoint.y);
    if (shape) {
      for (const item of [
        ...s.floatingObjects.all(),
        ...s.pictures.all(),
        ...(s.shapes?.all() ?? []),
      ])
        item.isSelected(false);
      shape.isSelected(true);
      s._emit(Events.ShapeDoubleClickInternal, {
        sheet: s,
        sheetName: s.sheetName,
      });
      this.view.schedule();
      return;
    }
    const hit = this.hit(event);
    if (!hit) return;
    if (hit.row >= 0 && hit.col >= 0) {
      // Trial order (`.probe/t131/dbg3` PEN double, mouse shares the pipeline): EditStarting
      // first, then CellDoubleClick.
      s._userSetActiveCell(hit.row, hit.col);
      this.startEdit();
      s._emit(Events.CellDoubleClick, this.info(hit, hit.sheetArea));
    } else {
      s._emit(Events.CellDoubleClick, this.info(hit, hit.sheetArea));
    }
  },
  /**
   * TASK 106: double-clicking the fill handle extends the selection's values down to the last row of
   * the contiguous data in the adjacent (right, then left) column — Excel / the official's behaviour
   * (measured: G7="X" with H7:H10 filled -> double-click fills G7:G10).
   */
  doubleClickFill(): void {
    const s = this.view.sheet!;
    const range = s.getSelections().at(-1);
    if (!range || range.row < 0 || range.col < 0) return;
    const R = s.getRowCount(),
      C = s.getColumnCount();
    const r0 = range.row,
      r1 = range.row + range.rowCount - 1,
      c0 = range.col,
      c1 = range.col + range.colCount - 1;
    let bottom = r1;
    for (const nc of [c1 + 1, c0 - 1]) {
      if (nc < 0 || nc >= C) continue;
      let x = r0;
      while (x < R && s.getValue(x, nc) != null) x++;
      bottom = Math.max(bottom, x - 1);
    }
    if (bottom <= r1) return;
    this.fill(range, { row: bottom, col: c1 }, false);
  },
} satisfies ThisType<InteractionState>;
