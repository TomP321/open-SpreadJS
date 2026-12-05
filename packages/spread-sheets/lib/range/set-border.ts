import type { CellRange } from '../range.ts';
import type { Range, LineBorder } from '../primitives.ts';

export function setRangeBorder(
  this: CellRange,
  range: Range,
  border: LineBorder,
  options: Parameters<CellRange['setBorder']>[1],
): void {
  const lastRow = range.row + range.rowCount - 1,
    lastCol = range.col + range.colCount - 1;
  this._each((r, c) => {
    if (
      options.all ||
      ((options.outline || options.top) && r === range.row) ||
      ((options.inside || options.innerHorizontal) && r > range.row)
    )
      this.sheet._setStyleProperty(r, c, 'borderTop', border, this.sheetArea);
    if (
      options.all ||
      ((options.outline || options.bottom) && r === lastRow) ||
      ((options.inside || options.innerHorizontal) && r < lastRow)
    )
      this.sheet._setStyleProperty(
        r,
        c,
        'borderBottom',
        border,
        this.sheetArea,
      );
    if (
      options.all ||
      ((options.outline || options.left) && c === range.col) ||
      ((options.inside || options.innerVertical) && c > range.col)
    )
      this.sheet._setStyleProperty(r, c, 'borderLeft', border, this.sheetArea);
    if (
      options.all ||
      ((options.outline || options.right) && c === lastCol) ||
      ((options.inside || options.innerVertical) && c < lastCol)
    )
      this.sheet._setStyleProperty(r, c, 'borderRight', border, this.sheetArea);
  });
}
