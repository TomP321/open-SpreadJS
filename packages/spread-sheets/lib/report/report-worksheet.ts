import { Worksheet } from '../worksheet.ts';
import type { ReportSheet } from './report.ts';

export function createWorksheet(this: ReportSheet): Worksheet {
  const sheet = new Worksheet(this.name());
  const range = this.getRange();
  sheet.setRowCount(range.rowCount);
  sheet.setColumnCount(range.colCount);
  for (let row = 0; row < range.rowCount; row++) {
    const height = this.getRowHeight(row);
    if (height !== undefined) sheet.setRowHeight(row, height);
    for (let col = 0; col < range.colCount; col++) {
      const value = this.getValue(row, col);
      if (value !== null && value !== undefined)
        sheet.setValue(row, col, value);
      const style = this.getStyle(row, col);
      if (style) sheet.setStyle(row, col, style);
      const span = this.getSpan(row, col);
      if (span && span.row === row && span.col === col)
        sheet.addSpan(row, col, span.rowCount, span.colCount);
    }
  }
  for (let col = 0; col < range.colCount; col++) {
    const width = this.getColumnWidth(col);
    if (width !== undefined) sheet.setColumnWidth(col, width);
  }
  return sheet;
}
