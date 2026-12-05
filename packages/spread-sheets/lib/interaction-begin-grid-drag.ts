import type { InteractionState } from './interaction-state.ts';
import type { Worksheet } from './worksheet.ts';
import type { GridHit } from './interaction-types.ts';
import { Range } from './primitives.ts';
import { Events } from './events.ts';
export function beginGridDrag(
  this: InteractionState,
  event: PointerEvent,
  s: Worksheet,
  hit: GridHit,
  x: number,
  y: number,
  multiKey: boolean,
): void {
  const pressed =
    hit.row >= 0 && hit.col >= 0
      ? this.cellButtonAt(hit.row, hit.col, x, y)
      : undefined;
  this.buttonPress = pressed
    ? { row: hit.row, col: hit.col, index: pressed.button.index }
    : undefined;
  // TASK 108: click on the in-cell dropdown arrow of a list-validated cell opens the item list.
  if (
    hit.row >= 0 &&
    hit.col >= 0 &&
    hit.sheetArea === 3 &&
    this.validationDropdownAt(hit.row, hit.col, x, y)
  ) {
    event.stopPropagation();
    this.openValidationDropdown(hit.row, hit.col);
    return;
  }
  if (this.handleM4Hit(hit, x, y)) {
    event.stopPropagation();
    return;
  }
  if (event.pointerType === 'touch') {
    this.touchPointers.set(event.pointerId, { x, y });
    if (this.touchPointers.size >= 2) {
      this.beginPinch();
      return;
    }
    // TASK 131: on the trial a touch DOWN changes nothing — a tap selects on release and a
    // drag pans — so remember the press and skip the immediate selection the mouse path does.
    this.touchVelocity = { vx: 0, vy: 0, t: event.timeStamp };
    this.touch = { x, y, moved: false };
    this.touchTap = {
      hit: { row: hit.row, col: hit.col, sheetArea: hit.sheetArea },
      x,
      y,
    };
    this.view.workbook.touchToolStrip?._paintOnTouch();
    this.startTouchPress(x, y);
    return;
  }
  const table = this.tableHandleHit(x, y);
  if (table) {
    const original = s.tables.findByName(table.name)?.range();
    if (original) {
      this.drag = {
        kind: 'resizeTable',
        start: hit,
        last: hit,
        range: original,
        original,
        initial: 0,
        startPixel: 0,
        table: table.name,
      };
      return;
    }
  }
  const resize = this.resizeHit(event);
  if (resize) {
    this.drag = {
      kind: resize.row ? 'resizeRow' : 'resizeCol',
      start: {
        row: resize.row ? resize.index : 0,
        col: resize.row ? 0 : resize.index,
      },
      range: new Range(),
      initial:
        (resize.row
          ? s.getRowHeight(resize.index)
          : s.getColumnWidth(resize.index)) ?? 0,
      startPixel: resize.pixel,
      last: hit,
    };
    return;
  }
  const kind =
    event.pointerType === 'touch' ? undefined : this.handleHit(event);
  if (kind) {
    this.drag = {
      kind,
      start: hit,
      range: s.getSelections().at(-1)!,
      initial: 0,
      startPixel: 0,
      last: hit,
    };
    return;
  }
  // Trial order (pen/mouse press, `.probe/t131/designer2` pen): CellClick first, then the
  // selection change (SelectionChanged). Whole-axis presses keep their historical emit position.
  if (hit.row >= 0 && hit.col >= 0)
    s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
  if (hit.row < 0 || hit.col < 0) {
    // Shift+click on a row/column header extends from the anchor (user report 2026-11-23: click row 2, Shift+click row 5
    // selected row 5 only). The active cell stays on the anchor, like a Shift+click on cells.
    // TASK 103 (designer battery, official answers): interaction whole-axis selections encode the untouched
    // axis as -1 and the selected extent as the sheet dimension ([1,-1,1,20], [-1,2,200,1], [-1,-1,200,20]);
    // a Ctrl+click on an already-selected whole row/column toggles that range off.
    const R = s.getRowCount(),
      C = s.getColumnCount();
    const axisRange = (
      row: number,
      col: number,
      rowCount: number,
      colCount: number,
    ): Range =>
      new Range(row, col, row < 0 ? R : rowCount, col < 0 ? C : colCount);
    const extend = event.shiftKey && this.anchor && hit.row < 0 !== hit.col < 0;
    if (extend) {
      const range =
        hit.col < 0
          ? axisRange(
              Math.min(this.anchor!.row, hit.row),
              -1,
              Math.abs(this.anchor!.row - hit.row) + 1,
              1,
            )
          : axisRange(
              -1,
              Math.min(this.anchor!.col, hit.col),
              1,
              Math.abs(this.anchor!.col - hit.col) + 1,
            );
      const keep =
        multiKey && s.selectionPolicy() === 2
          ? s.getSelections().slice(0, -1)
          : [];
      s._setUserSelections(
        [...keep, range],
        this.anchor!.row,
        this.anchor!.col,
      );
    } else {
      const range = axisRange(hit.row, hit.col, 1, 1);
      const ranges =
        multiKey && s.selectionPolicy() === 2 ? s.getSelections() : [];
      if (ranges.length && (hit.col < 0 ? hit.row >= 0 : hit.row < 0)) {
        const idx = ranges.findIndex((r) =>
          hit.col < 0
            ? r.col < 0 &&
              r.row >= 0 &&
              hit.row >= r.row &&
              hit.row < r.row + r.rowCount
            : r.row < 0 &&
              r.col >= 0 &&
              hit.col >= r.col &&
              hit.col < r.col + r.colCount,
        );
        if (
          idx >= 0 &&
          this.view.workbook.options.allowUserDeselect &&
          ranges.length > 1
        ) {
          const dropped = ranges[idx];
          ranges.splice(idx, 1);
          let ar = s.getActiveRowIndex(),
            ac = s.getActiveColumnIndex();
          const inside =
            dropped.col < 0
              ? ar >= dropped.row && ar < dropped.row + dropped.rowCount
              : ac >= dropped.col && ac < dropped.col + dropped.colCount;
          if (inside) {
            const last = ranges.at(-1)!;
            if (last.col < 0) ar = Math.max(0, last.row);
            else ar = last.row < 0 ? 0 : last.row;
            ac = last.col < 0 ? 0 : Math.max(0, last.col);
          }
          s._setUserSelections(ranges, ar, ac);
          this.drag = {
            kind: 'select',
            start: hit,
            last: hit,
            range: s.getSelections().at(-1)!,
            initial: 0,
            startPixel: 0,
          };
          s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
          return;
        }
      }
      ranges.push(range);
      s._setUserSelections(ranges, Math.max(0, hit.row), Math.max(0, hit.col));
      this.anchor = { row: Math.max(0, hit.row), col: Math.max(0, hit.col) };
    }
  } else {
    const span = s.getSpan(hit.row, hit.col);
    if (span && !event.shiftKey && !multiKey) this.clickSpanSelection(span);
    else {
      this.selectTo(
        span?.row ?? hit.row,
        span?.col ?? hit.col,
        event.shiftKey,
        multiKey,
        'click',
      );
      if (span) s._setUserSelections([span], span.row, span.col);
    }
  }
  this.drag = {
    kind: 'select',
    start: hit,
    last: hit,
    range: s.getSelections().at(-1)!,
    initial: 0,
    startPixel: 0,
    extend: event.shiftKey,
  };
  if (hit.row < 0 || hit.col < 0)
    s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
}
