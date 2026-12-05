import type { WorkbookRenderer } from '../rendering.ts';

export function filterButtonHit(
  renderer: WorkbookRenderer,
  x: number,
  y: number,
): { kind: 'table' | 'sheet'; col: number; table?: unknown } | null {
  const s = renderer.sheet;
  if (!s) return null;
  const inside = (x0: number, y0: number, w: number, h: number): boolean =>
    x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
  const geometry = (cx: number, cy: number, width: number, height: number) => {
    const w = Math.min(18, width - 4),
      h = Math.min(17, Math.max(6, height - 3));
    if (w < 6 || h < 6) return null;
    const bx = Math.round(cx + width - w - 2),
      by = Math.round(cy + height - 2 - h);
    return inside(bx, by, w, h) ? { bx, by, w, h } : null;
  };
  for (const table of s.tables.all()) {
    if (!table.showHeader()) continue;
    const header = table.headerIndex(),
      range = table.range();
    const rowSlot = renderer.rows.find((slot) => slot.index === header);
    if (!rowSlot) continue;
    for (const col of renderer.cols) {
      const index = col.index - range.col;
      if (
        index < 0 ||
        index >= range.colCount ||
        table.filterButtonVisible(index) === false
      )
        continue;
      if (geometry(col.position, rowSlot.position, col.size, rowSlot.size))
        return { kind: 'table', col: col.index, table };
    }
  }
  const filter = s.rowFilter();
  const filterRange = filter?.range;
  if (filter && filterRange) {
    // TASK 155 item 6: the hit box follows the paint — row r-1 of the sheet area for a filter
    // that starts below row 0, the column-header band for one that starts at row 0.
    const headerRow = filterRange.row === 0;
    const rowSlot = headerRow
      ? undefined
      : renderer.rows.find((slot) => slot.index === filterRange.row - 1);
    if (!headerRow && !rowSlot) return null;
    if (headerRow && renderer.headerHeight <= 0) return null;
    for (const col of renderer.cols) {
      const index = col.index - filterRange.col;
      if (
        index < 0 ||
        index >= filterRange.colCount ||
        filter.filterButtonVisible(col.index) === false
      )
        continue;
      if (
        geometry(
          col.position,
          headerRow ? 0 : rowSlot!.position,
          col.size,
          headerRow ? renderer.headerHeight : rowSlot!.size,
        )
      )
        return { kind: 'sheet', col: col.index };
    }
  }
  return null;
}
