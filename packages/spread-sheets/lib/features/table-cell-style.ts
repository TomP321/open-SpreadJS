import { Style } from '../primitives.ts';
import type { Table } from './tables.ts';
import { cloneBorder, mergeStyle, styleFromProps } from './table-style.ts';
import type { ThemeJSON } from './table-theme-data.ts';
import { applyDataRowStyle } from './table-cell-style-data.ts';

export function _styleFor(
  table: Table,
  row: number,
  col: number,
): Style | null {
  const header = table.headerIndex(),
    footer = table.footerIndex();
  const data = table.dataRange();
  if (col < table.col || col >= table.col + table.colCount) return null;
  if (
    row !== header &&
    row !== footer &&
    !(row >= data.row && row < data.row + data.rowCount)
  )
    return null;
  const result = new Style();
  const palette = table.sheet?._ioThemeColors;
  const role = (key: keyof ThemeJSON) => table.tableStyle._style(key, palette);
  const c = col - table.col;
  if (row === header) {
    mergeStyle(result, role('headerRowStyle'));
    if (c === 0) mergeStyle(result, role('firstHeaderCellStyle'));
    if (c === table.colCount - 1)
      mergeStyle(result, role('lastHeaderCellStyle'));
    if (table.options.highlightFirstColumn && c === 0)
      mergeStyle(result, role('highlightFirstColumnStyle'));
    if (table.options.highlightLastColumn && c === table.colCount - 1)
      mergeStyle(result, role('highlightLastColumnStyle'));
    const whole = table.tableStyle._style('wholeTableStyle', palette);
    const borders = result;
    if (!borders.borderTop && whole?.borderTop)
      borders.borderTop = cloneBorder(whole.borderTop);
    if (!borders.borderBottom && whole?.borderBottom)
      borders.borderBottom = cloneBorder(whole.borderBottom);
    if (c === 0 && !borders.borderLeft && whole?.borderLeft)
      borders.borderLeft = cloneBorder(whole.borderLeft);
    if (c === table.colCount - 1 && !borders.borderRight && whole?.borderRight)
      borders.borderRight = cloneBorder(whole.borderRight);
  } else if (row === footer) {
    mergeStyle(result, role('footerRowStyle'));
    if (c === 0) mergeStyle(result, role('firstFooterCellStyle'));
    if (c === table.colCount - 1)
      mergeStyle(result, role('lastFooterCellStyle'));
    const whole = table.tableStyle._style('wholeTableStyle', palette);
    const borders = result;
    if (!borders.borderTop && whole?.borderTop)
      borders.borderTop = cloneBorder(whole.borderTop);
    if (!borders.borderBottom && whole?.borderBottom)
      borders.borderBottom = cloneBorder(whole.borderBottom);
    if (c === 0 && !borders.borderLeft && whole?.borderLeft)
      borders.borderLeft = cloneBorder(whole.borderLeft);
    if (c === table.colCount - 1 && !borders.borderRight && whole?.borderRight)
      borders.borderRight = cloneBorder(whole.borderRight);
  } else {
    applyDataRowStyle(table, result, row, c, data, palette, role);
  }
  const tableColumn = table.columns[c];
  const layout = table.layoutStyles.get(c);
  if (layout) {
    let kind = 'data';
    if (row === header) kind = 'header';
    else if (row === footer) kind = 'footer';
    const style = layout[kind];
    if (style)
      mergeStyle(
        result,
        typeof style === 'string' ? undefined : styleFromProps(style),
      );
  } else if (tableColumn) {
    let kind = 'dataStyle';
    if (row === header) kind = 'headerStyle';
    else if (row === footer) kind = 'footerStyle';
    const style = tableColumn.fields[kind];
    if (style instanceof Style) mergeStyle(result, style);
    else if (typeof style === 'object' && style)
      mergeStyle(result, styleFromProps(style));
    // TASK 132 (trial `t132-d2`): the TableColumn `formatter` builds the data area.
    if (
      row !== header &&
      row !== footer &&
      typeof tableColumn.fields.formatter === 'string' &&
      result.formatter === undefined
    )
      result.formatter = tableColumn.fields.formatter;
  }
  const borders = result;
  delete borders.borderHorizontal;
  delete borders.borderVertical;
  if (c !== 0) delete borders.borderLeft;
  if (c !== table.colCount - 1) delete borders.borderRight;
  if (!Object.keys(result).length) return null;
  return result;
}
