import { Events } from '../events.ts';
import type { AxisLayout } from '../structures.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function scrollItems(
  renderer: WorkbookRenderer,
  vertical: boolean,
  count: number,
): void {
  const s = renderer.sheet;
  if (!s || !count) return;
  const axis = vertical ? s._rowLayout() : s._columnLayout();
  const leading = vertical ? s.frozenRowCount() : s.frozenColumnCount();
  const slots = vertical ? renderer.rows : renderer.cols;
  const current = slots.find((slot) => slot.index >= leading)?.index ?? leading;
  const target = Math.max(leading, Math.min(axis.count - 1, current + count));
  const offset = axis.prefixSum(target) - axis.prefixSum(leading);
  renderer.setScroll(
    vertical ? renderer.scrollX : offset,
    vertical ? offset : renderer.scrollY,
  );
}

export function setScroll(
  renderer: WorkbookRenderer,
  x: number,
  y: number,
): void {
  const s = renderer.sheet;
  if (!s) return;
  const oldTop =
    renderer.rows.find((r) => r.index >= s.frozenRowCount())?.index ?? 0;
  const oldLeft =
    renderer.cols.find((c) => c.index >= s.frozenColumnCount())?.index ?? 0;
  renderer.scrollX = Math.max(
    0,
    Math.min(Number.isFinite(x) ? x : 0, renderer.maxScroll(false)),
  );
  renderer.scrollY = Math.max(
    0,
    Math.min(Number.isFinite(y) ? y : 0, renderer.maxScroll(true)),
  );
  // TASK 158: the pending coordinates belong to the LIVE active sheet, not to the
  // last painted one — persist them under `s` and remember the owner so `layout()`
  // does not restore stale offsets over them when it adopts the sheet.
  renderer.offsets.set(s, [renderer.scrollX, renderer.scrollY]);
  renderer._scrollOwner = s;
  renderer.computeSlots();
  renderer.updateScrollbars();
  const newTop =
    renderer.rows.find((r) => r.index >= s.frozenRowCount())?.index ?? 0;
  const newLeft =
    renderer.cols.find((c) => c.index >= s.frozenColumnCount())?.index ?? 0;
  // Trial (TASK 75 r3): the serialised `topCellIndex`/`leftCellIndex` track the visible
  // viewport origin, so keep `settings` in sync on every scroll (JSON after showCell
  // or zoom-to-selection reports the scrolled cell, synchronously).
  s.settings.topCellIndex = newTop;
  s.settings.leftCellIndex = newLeft;
  if (newTop !== oldTop)
    s._emit(Events.TopRowChanged, {
      sheet: s,
      sheetName: s.name(),
      viewportIndex: 1,
      oldTopRow: oldTop,
      newTopRow: newTop,
    });
  if (newLeft !== oldLeft)
    s._emit(Events.LeftColumnChanged, {
      sheet: s,
      sheetName: s.name(),
      viewportIndex: 1,
      oldLeftCol: oldLeft,
      newLeftCol: newLeft,
    });
  renderer.fullDirty = true;
  renderer.schedule();
}

export function showCell(
  renderer: WorkbookRenderer,
  row: number,
  col: number,
  vertical: number,
  horizontal: number,
): void {
  const s = renderer.sheet!;
  // TASK 138 (battery `s-ctrl-shift-end`, Windows): when the scroll brings a row/column to the
  // BOTTOM/RIGHT edge the trial stops at a ROW/COLUMN boundary — the first slot that is fully
  // visible — so Ctrl+Shift+End on a 100-row sheet in the 551 px row area lands on top 73
  // (27 rows that fit fully), not on the pixel-aligned 72 (`start + size - available` = 1449 px,
  // mid row 72).
  const alignToSlot = (
    axis: AxisLayout,
    leading: number,
    value: number,
  ): number => {
    let low = Math.max(0, leading),
      high = axis.count;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (axis.prefixSum(mid) < value) low = mid + 1;
      else high = mid;
    }
    return axis.prefixSum(low);
  };
  const offset = (
    axis: AxisLayout,
    index: number,
    origin: number,
    extent: number,
    current: number,
    leading: number,
    position: number,
  ) => {
    if (index < leading) return current;
    const start = axis.prefixSum(index) - axis.prefixSum(leading),
      size = axis.getSize(index),
      available = (extent - origin) / renderer.zoom - axis.prefixSum(leading);
    if (position === 0) return start;
    if (position === 1) return start - (available - size) / 2;
    if (position === 2)
      return alignToSlot(axis, leading, start - available + size);
    if (start < current) return start;
    return start + size > current + available
      ? alignToSlot(axis, leading, start + size - available)
      : current;
  };
  renderer.setScroll(
    offset(
      s._columnLayout(),
      col,
      renderer.headerWidth,
      renderer.viewWidth,
      renderer.scrollX,
      s.frozenColumnCount(),
      horizontal,
    ),
    offset(
      s._rowLayout(),
      row,
      renderer.headerHeight,
      renderer.viewHeight,
      renderer.scrollY,
      s.frozenRowCount(),
      vertical,
    ),
  );
}
