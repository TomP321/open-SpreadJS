import type { CellRange } from '../range.ts';
import type { Range } from '../primitives.ts';

export function setRangeWidth(
  this: CellRange,
  range: Range,
  value: number,
): void {
  for (let c = range.col; c < range.col + range.colCount; c++)
    this.sheet.setColumnWidth(c, value, this.sheetArea);
}

export function setRangeHeight(
  this: CellRange,
  range: Range,
  value: number,
): void {
  for (let r = range.row; r < range.row + range.rowCount; r++)
    this.sheet.setRowHeight(r, value, this.sheetArea);
}

export function setRangeVisible(
  this: CellRange,
  range: Range,
  value: boolean,
): void {
  if (this.row === -1) {
    for (let c = range.col; c < range.col + range.colCount; c++)
      this.sheet.setColumnVisible(c, value, this.sheetArea);
  } else
    for (let r = range.row; r < range.row + range.rowCount; r++)
      this.sheet.setRowVisible(r, value, this.sheetArea);
}

export function setRangeResizable(
  this: CellRange,
  range: Range,
  value: boolean,
): void {
  if (this.row === -1) {
    for (let c = range.col; c < range.col + range.colCount; c++)
      this.sheet.setColumnResizable(c, value, this.sheetArea);
  } else
    for (let r = range.row; r < range.row + range.rowCount; r++)
      this.sheet.setRowResizable(r, value, this.sheetArea);
}
