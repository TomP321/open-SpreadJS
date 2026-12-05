import type { ReportState } from './report-state.ts';

export function resizeBlocks(
  this: ReportState,
  row: number,
  delta: 1 | -1,
): void {
  const extents = new Map<string, number>();
  for (const [key, extent] of this.contextExtents) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    if (delta === -1 && r === row) continue;
    const moved = r > row ? r + delta : r;
    const cell = this.sourceCells.get(key);
    const covers =
      cell?.type === 'Group' &&
      cell.spillDirection !== 'Horizontal' &&
      moved <= row &&
      row < moved + extent;
    extents.set(`${moved},${c}`, Math.max(1, extent + (covers ? delta : 0)));
  }
  this.contextExtents = extents;
  const parents = this.contextParents();
  const spans = new Map<string, number>();
  for (const [key, cell] of this.sourceCells) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    const extent = this.contextExtents.get(key) ?? 1;
    const template = this.templateOf(r, c);
    const merged =
      cell.type === 'Group' &&
      cell.spillDirection !== 'Horizontal' &&
      !!template &&
      this.template
        .entries()
        .some(
          ([entryRow, , entryCell]) =>
            parents.get(entryCell)?.has(cell) && entryRow === template[0],
        ) &&
      extent > 1;
    const span = this.getSpan(r, c);
    if (merged) {
      if (
        !span ||
        span.row !== r ||
        span.col !== c ||
        span.rowCount !== extent
      ) {
        if (span && span.row === r && span.col === c) this.removeSpan(r, c);
        this.addSpan(r, c, extent, 1);
      }
      spans.set(`${r},${c}`, 1);
    } else if (
      span &&
      span.row === r &&
      span.col === c &&
      this.generatedSpans.some(([x, y]) => x === r && y === c)
    ) {
      this.removeSpan(r, c);
    }
  }
  // Span keys always encode a pair; map(Number) cannot infer a tuple length.
  this.generatedSpans = [...spans.keys()].map(
    (key) => key.split(',').map(Number) as [number, number],
  );
}
