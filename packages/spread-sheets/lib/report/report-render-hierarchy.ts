import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';
import type { HierarchyCell } from './hierarchy.ts';
import { cellAddress } from './address.ts';

export function renderHierarchyCell(
  this: ReportState,
  row: number,
  col: number,
  cell: TemplateCell,
  hierarchy: Map<string, HierarchyCell[]>,
  rowSizes: Map<number, number>,
  repeatContentGroups: { field: string; cell: TemplateCell }[],
): void {
  for (const item of hierarchy.get(cellAddress(row, col)) ?? []) {
    const targetRow = item.row;
    if (targetRow >= this.getRowCount()) this.setRowCount(targetRow + 1);
    if (col >= this.getColumnCount()) this.setColumnCount(col + 1);
    this.setValue(targetRow, col, item.value);
    const style = this.template.getStyle(row, col);
    if (style) this.setStyle(targetRow, col, style);
    const height = this.template.getRowHeight(row);
    if (height !== undefined)
      for (let i = 0; i < item.rowCount; i++)
        this.setRowHeight(targetRow + i, height);
    const width = this.template.getColumnWidth(col);
    if (width !== undefined) this.setColumnWidth(col, width);
    if (item.rowCount > 1) {
      this.addSpan(targetRow, col, item.rowCount, 1);
      this.generatedSpans.push([targetRow, col]);
    }
    this.sourceCells.set(`${targetRow},${col}`, cell);
    this.contextExtents.set(`${targetRow},${col}`, item.extent);
    this.recordOrigin(row, col, targetRow, col);
    if (repeatContentGroups.some((group) => group.cell === cell)) {
      // `repeatContentWhenPaging` groups show their value on every covered row instead of
      // merging them, like the trial.
      for (
        let filled = targetRow + 1;
        filled < targetRow + item.extent;
        filled++
      )
        this.setValue(filled, col, item.value);
    }
    this.height = Math.max(this.height, targetRow + item.rowCount);
    this.width = Math.max(this.width, col + 1);
  }
  rowSizes.set(row, Math.max(rowSizes.get(row) ?? 1, this.height - row));
}

export function renderHierarchyStatic(
  this: ReportState,
  row: number,
  col: number,
  rowOffset: (row: number) => number,
  rowSizes: Map<number, number>,
): void {
  // A static template row inside a pack-mode layout takes exactly its own row, after the
  // blocks of the rows above it (trial `gb1`: the `End` row follows a gap row).
  const baseRow = rowOffset(row);
  const value = this.template.getValue(row, col);
  const style = this.template.getStyle(row, col);
  if (baseRow >= this.getRowCount()) this.setRowCount(baseRow + 1);
  if (col >= this.getColumnCount()) this.setColumnCount(col + 1);
  if (value !== null && value !== undefined) this.setValue(baseRow, col, value);
  if (style) this.setStyle(baseRow, col, style);
  const rowHeight = this.template.getRowHeight(row);
  if (rowHeight !== undefined) this.setRowHeight(baseRow, rowHeight);
  const columnWidth = this.template.getColumnWidth(col);
  if (columnWidth !== undefined) this.setColumnWidth(col, columnWidth);
  const span = this.template.getSpan(row, col);
  if (span && span.row === row && span.col === col) {
    this.addSpan(baseRow, col, span.rowCount, span.colCount);
    this.generatedSpans.push([baseRow, col]);
  }
  rowSizes.set(row, 1);
  this.height = Math.max(this.height, baseRow + 1);
  this.width = Math.max(this.width, col + 1);
}
