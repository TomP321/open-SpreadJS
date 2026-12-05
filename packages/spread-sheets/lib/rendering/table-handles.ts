import type { WorkbookRenderer } from '../rendering.ts';

export function drawTableHandles(renderer: WorkbookRenderer): void {
  const s = renderer.sheet;
  if (!s) {
    renderer._tableHandles.length = 0;
    return;
  }
  const ctx = renderer.selectionContext;
  const selections = s
    .getSelections()
    .map((r) => r.normalized(s.getRowCount(), s.getColumnCount()));
  renderer._tableHandles.length = 0;
  for (const table of s.tables.all()) {
    const range = table.range();
    if (!range) continue;
    if (
      !selections.some((sel) =>
        sel.intersect(range.row, range.col, range.rowCount, range.colCount),
      )
    )
      continue;
    const right = renderer.columnEdge(range.col + range.colCount - 1);
    const bottom = renderer.rowEdge(range.row + range.rowCount - 1);
    if (!right || !bottom) continue;
    if (
      right.position < renderer.headerWidth ||
      bottom.position < renderer.headerHeight ||
      right.position > renderer.viewWidth ||
      bottom.position > renderer.viewHeight
    )
      continue;
    const size = 8;
    const x = Math.min(right.position, renderer.viewWidth) - size;
    const y = Math.min(bottom.position, renderer.viewHeight) - size;
    ctx.save();
    ctx.fillStyle = '#4472c4';
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x + size, y + size);
    ctx.lineTo(x + size, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    renderer._tableHandles.push({ name: String(table.name()), x, y, size });
  }
}
