import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';

export function shiftOrigins(
  this: ReportState,
  row: number,
  delta: 1 | -1,
): void {
  const cells = new Map<string, TemplateCell>();
  for (const [key, cell] of this.sourceCells) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    if (delta === -1 && r === row) continue;
    cells.set(`${r >= row ? r + delta : r},${c}`, cell);
    if (delta === 1 && r === row - 1) cells.set(`${row},${c}`, cell);
  }
  this.sourceCells = cells;
  for (const [key, origins] of this.cellOrigins) {
    this.cellOrigins.set(
      key,
      origins
        .filter(([r]) => delta !== -1 || r !== row)
        .map(([r, c]) => [r >= row ? r + delta : r, c]),
    );
  }
  const columnExtents = new Map<string, number>();
  for (const [key, extent] of this.columnExtents) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    if (delta === -1 && r === row) continue;
    columnExtents.set(`${r >= row ? r + delta : r},${c}`, extent);
  }
  this.columnExtents = columnExtents;
  const phantomOrigins = new Map<
    string,
    { value: unknown; rowCount: number; colCount: number }[]
  >();
  for (const [key, phantoms] of this.phantomOrigins) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    if (delta === -1 && r === row) continue;
    phantomOrigins.set(`${r >= row ? r + delta : r},${c}`, phantoms);
  }
  this.phantomOrigins = phantomOrigins;
}
