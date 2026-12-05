import type { Worksheet } from '../worksheet.ts';
import { columnLabel } from '../calc/parser.ts';
import { applyFormatter } from '../formatter.ts';
import {
  viewport,
  rowHeader,
  colHeader,
  DECORATIONS,
  type HtmlCell,
} from './html-context.ts';
import {
  lineBoxHeight,
  escapeHtml,
  fontPixels,
  fontFamily,
  alignOf,
  verticalOf,
} from './html-text.ts';
import { appendHtmlBorders } from './html-borders.ts';

/** Sums the sizes of `count` visible axis entries (`toHtml` draws each line 1px thinner). */
function extentSize(
  sheet: Worksheet,
  axis: 'row' | 'col',
  index: number,
  count: number,
  area: number,
): number {
  let total = 0;
  for (let i = index; i < index + count; i++) {
    const size =
      axis === 'row'
        ? sheet.getRowHeight(i, area)
        : sheet.getColumnWidth(i, area);
    if (size) total += size;
  }
  return Math.max(0, total - 1);
}

export function htmlCell(
  sheet: Worksheet,
  area: number,
  cell: HtmlCell,
  includeStyle: boolean,
): string {
  if (cell.header === 'corner') return '<td></td>';
  const isHeader = cell.header === 'row' || cell.header === 'col';
  const rowIndex = cell.row ?? 0;
  const colIndex = cell.col ?? 0;
  let styleArea = area;
  if (cell.header === 'row') styleArea = rowHeader;
  else if (cell.header === 'col') styleArea = colHeader;
  const style = sheet.getActualStyle(rowIndex, colIndex, styleArea);
  let span: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  } | null = null;
  if (!isHeader) {
    const found = sheet.getSpan(rowIndex, colIndex, area);
    if (found && (found.row !== rowIndex || found.col !== colIndex)) return '';
    span = found;
  }
  const rowCount = span?.rowCount ?? 1;
  const colCount = span?.colCount ?? 1;
  let text = '';
  if (cell.header === 'row')
    text = String(sheet.getValue(rowIndex, 0, rowHeader) ?? rowIndex + 1);
  else if (cell.header === 'col')
    text = String(
      sheet.getValue(0, colIndex, colHeader) ?? columnLabel(colIndex),
    );
  else text = sheet.getText(rowIndex, colIndex, area);
  const decoration = Number(style.textDecoration ?? 0);
  const marked =
    (decoration & DECORATIONS.underline) !== 0
      ? `<u>${escapeHtml(text)}</u>`
      : escapeHtml(text);
  if (!includeStyle) return `<td>${marked}</td>`;
  const value = isHeader ? '' : sheet.getValue(rowIndex, colIndex, area);
  // Header cells: the labelled axis (row/col) is measured in the viewport band,
  // the header band supplies the thickness of the header itself.
  const height = extentSize(
    sheet,
    'row',
    cell.header === 'col' ? 0 : rowIndex,
    cell.header === 'col' ? 1 : rowCount,
    cell.header === 'col' ? colHeader : viewport,
  );
  const width = extentSize(
    sheet,
    'col',
    cell.header === 'row' ? 0 : colIndex,
    cell.header === 'row' ? 1 : colCount,
    cell.header === 'row' ? rowHeader : viewport,
  );
  const font = fontPixels(style);
  const parts: string[] = ['padding: 0; '];
  // The trial lets the cell's formatter override the text colour: a format (or a
  // `FormatterBase` subclass) that reports a conditional colour wins over
  // `foreColor`, which is how `[Red]0.0;[Blue]-0.0` cells and custom formatters
  // come out with their own colour in `toHtml`.
  const formatted: { conditionalForeColor?: string } = {};
  if (!isHeader && value != null)
    applyFormatter(
      sheet.getFormatter(rowIndex, colIndex, area),
      value,
      formatted,
    );
  const foreColor = formatted.conditionalForeColor ?? style.foreColor;
  if (style.backColor != null)
    parts.push(`background-color: ${style.backColor}; `);
  if (foreColor != null) parts.push(`color: ${foreColor}; `);
  const fontStyleText = String(style.fontStyle ?? '');
  const modifiers =
    (fontStyleText === 'italic' || fontStyleText === 'oblique'
      ? 'italic '
      : '') +
    (style.fontWeight === 'bold' || Number(style.fontWeight) >= 600
      ? 'bold '
      : '');
  parts.push(
    `font: ${modifiers}${(font * 0.75).toFixed(2)}pt ${fontFamily(style)}, 'Helvetica Neue', Arial, sans-serif; `,
  );
  parts.push(
    style.wordWrap
      ? 'word-wrap: break-word; white-space: break-spaces; '
      : 'white-space: nowrap; ',
  );
  parts.push(`vertical-align: ${verticalOf(style.vAlign)}; `);
  parts.push(`text-align: ${alignOf(style.hAlign, value, text)}; `);
  appendHtmlBorders(parts, sheet, style, isHeader);
  parts.push(
    `overflow: hidden;height: ${height}px;line-height: ${Math.min(height, lineBoxHeight(font))}px; `,
  );
  parts.push(`width: ${width}px;max-width: ${width}px;min-width: ${width}px;`);
  const attributes =
    (span && rowCount > 1 ? ` rowSpan=${rowCount}` : '') +
    (span && colCount > 1 ? ` colSpan=${colCount}` : '') +
    ' style="' +
    parts.join('') +
    '"';
  return `<td${attributes}>${marked}</td>`;
}
