import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';

export function renderValues(
  this: ReportState,
  row: number,
  col: number,
  cell: TemplateCell,
  baseRow: number,
  values: unknown[],
  rowSizes: Map<number, number>,
): void {
  if (cell.spillDirection === 'None' && cell.type === 'List') values = [values];
  if (this.mode === 'Design') values = [this.template.getValue(row, col)];
  if (cell.spillDirection !== 'Horizontal') {
    const rowStep = this.template.getSpan(row, col)?.rowCount ?? 1;
    rowSizes.set(
      row,
      Math.max(rowSizes.get(row) ?? 1, 1 + (values.length - 1) * rowStep),
    );
  }
  for (let i = 0; i < values.length; i++) {
    const span = this.template.getSpan(row, col);
    const rowStep = span?.rowCount ?? 1;
    const colStep = span?.colCount ?? 1;
    const r =
      baseRow + (cell.spillDirection === 'Horizontal' ? 0 : i * rowStep);
    const c = col + (cell.spillDirection === 'Horizontal' ? i * colStep : 0);
    if (r >= this.getRowCount()) this.setRowCount(r + 1);
    if (c >= this.getColumnCount()) this.setColumnCount(c + 1);
    this.setValue(r, c, values[i]);
    const style = this.template.getStyle(row, col);
    if (style) this.setStyle(r, c, style);
    if (span && span.row === row && span.col === col) {
      this.addSpan(r, c, span.rowCount, span.colCount);
      this.generatedSpans.push([r, c]);
    }
    const rowHeight = this.template.getRowHeight(row);
    const columnWidth = this.template.getColumnWidth(col);
    if (rowHeight !== undefined) this.setRowHeight(r, rowHeight);
    if (columnWidth !== undefined) this.setColumnWidth(c, columnWidth);
    this.sourceCells.set(`${r},${c}`, cell);
    this.recordOrigin(row, col, r, c);
    this.height = Math.max(this.height, r + rowStep);
    this.width = Math.max(this.width, c + colStep);
  }
}
