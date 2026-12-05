import type { ReportState } from './report-state.ts';
import type { AxisLayout } from './axes.ts';

export function renderAxisLayout(this: ReportState, axes: AxisLayout): void {
  for (const item of axes.cells) {
    const [templateRow, templateCol] = item.from;
    if (item.row >= this.getRowCount())
      this.setRowCount(item.row + item.rowCount);
    if (item.col >= this.getColumnCount())
      this.setColumnCount(item.col + item.colCount);
    this.setValue(item.row, item.col, item.value);
    const style = this.template.getStyle(templateRow, templateCol);
    if (style) this.setStyle(item.row, item.col, style);
    const rowHeight = this.template.getRowHeight(templateRow);
    if (rowHeight !== undefined)
      for (let i = 0; i < item.rowCount; i++)
        this.setRowHeight(item.row + i, rowHeight);
    const columnWidth = this.template.getColumnWidth(templateCol);
    if (columnWidth !== undefined) this.setColumnWidth(item.col, columnWidth);
    if (item.rowCount > 1 || item.colCount > 1) {
      this.addSpan(item.row, item.col, item.rowCount, item.colCount);
      this.generatedSpans.push([item.row, item.col]);
    }
    this.sourceCells.set(`${item.row},${item.col}`, item.source);
    this.contextExtents.set(`${item.row},${item.col}`, item.extent);
    this.columnExtents.set(`${item.row},${item.col}`, item.colExtent);
    if (item.phantoms?.length)
      this.phantomOrigins.set(`${item.row},${item.col}`, item.phantoms);
    this.recordOrigin(templateRow, templateCol, item.row, item.col);
    this.height = Math.max(this.height, item.row + item.rowCount);
    this.width = Math.max(this.width, item.col + item.colCount);
  }
  // Row blocks reserve their full depth even where the last rows carry no value.
  this.height = Math.max(this.height, axes.height);
}
