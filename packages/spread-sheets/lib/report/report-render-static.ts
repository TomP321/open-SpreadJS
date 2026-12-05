import type { ReportState } from './report-state.ts';
import type { PaginationSetting } from './template.ts';

export function renderStaticCells(
  this: ReportState,
  pagination: PaginationSetting | undefined,
  visibleRow: (row: number) => boolean,
  rowOffset: (row: number) => number,
  rowSizes: Map<number, number>,
): void {
  for (const [row, col] of this.template._viewCellStore()?.entries() ?? []) {
    if (this.template.getTemplateCell(row, col)) continue;
    if (pagination?.rowPagination && !visibleRow(row)) continue;
    const count = this.mode === 'Design' ? 1 : (rowSizes.get(row) ?? 1);
    const base = this.mode === 'Design' ? row : rowOffset(row);
    const formula = this.template.getFormula(row, col);
    const value = this.template.getValue(row, col);
    const style = this.template.getStyle(row, col);
    for (let i = 0; i < count; i++) {
      const r = base + i;
      if (r >= this.getRowCount()) this.setRowCount(r + 1);
      if (col >= this.getColumnCount()) this.setColumnCount(col + 1);
      if (formula)
        this._setFormula(r, col, this._translateFormula(formula, r - row, 0));
      else if (value !== null && value !== undefined)
        this.setValue(r, col, value);
      if (style) this.setStyle(r, col, style);
      this.recordOrigin(row, col, r, col);
      this.height = Math.max(this.height, r + 1);
      this.width = Math.max(this.width, col + 1);
    }
  }
}
