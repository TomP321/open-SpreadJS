import type { CellRange } from '../range.ts';
import {
  AREAS,
  HEADERS,
  viewport,
  rowHeader,
  colHeader,
  type HtmlCell,
} from './html-context.ts';
import { htmlCell } from './html-cell.ts';

export function rangeToHtml(
  range: CellRange,
  headerOptions: number | undefined,
  includeStyle: boolean,
): string {
  const sheet = range.sheet;
  const area = range.sheetArea;
  if (area === AREAS.corner) return '';
  const headers = headerOptions ?? HEADERS.noHeaders;
  const wholeRows = range.row === -1;
  const wholeColumns = range.col === -1;
  const rows: number[] = [];
  if (area !== colHeader) {
    const count = wholeRows
      ? sheet.getRowCount(viewport)
      : Math.max(0, range.rowCount);
    for (let i = 0; i < count; i++) {
      const index = wholeRows ? i : range.row + i;
      if (
        index < sheet.getRowCount(viewport) &&
        sheet.getRowVisible(index, viewport)
      )
        rows.push(index);
    }
  }
  const cols: number[] = [];
  if (area !== rowHeader) {
    const count = wholeColumns
      ? sheet.getColumnCount(viewport)
      : Math.max(0, range.colCount);
    for (let i = 0; i < count; i++) {
      const index = wholeColumns ? i : range.col + i;
      if (
        index < sheet.getColumnCount(viewport) &&
        sheet.getColumnVisible(index, viewport)
      )
        cols.push(index);
    }
  }
  const whole = wholeRows || wholeColumns;
  const withColumnHeaders =
    area === viewport && whole && (headers & HEADERS.columnHeaders) !== 0;
  const withRowHeaders =
    area === viewport && whole && (headers & HEADERS.rowHeaders) !== 0;
  const corner =
    withColumnHeaders &&
    withRowHeaders &&
    wholeRows &&
    wholeColumns &&
    headers === HEADERS.allHeaders;
  const lines: HtmlCell[][] = [];
  if (area === colHeader)
    lines.push(cols.map((col): HtmlCell => ({ header: 'col', col })));
  else if (area === rowHeader)
    lines.push(...rows.map((row): HtmlCell[] => [{ header: 'row', row }]));
  else {
    if (withColumnHeaders)
      lines.push([
        // Keep the conditional spread's header literal narrow.
        ...(corner ? [{ header: 'corner' as const }] : []),
        ...cols.map((col): HtmlCell => ({ header: 'col', col })),
      ]);
    for (const row of rows)
      lines.push([
        // Keep the conditional spread's header literal narrow.
        ...(withRowHeaders ? [{ header: 'row' as const, row }] : []),
        ...cols.map((col) => ({ row, col })),
      ]);
  }
  const cells = lines.map((line) =>
    line
      .map((cell) => htmlCell(sheet, area, cell, includeStyle))
      .filter(Boolean),
  );
  return (
    '<table style="border-collapse: collapse">' +
    cells.map((line) => '<tr>' + line.join('') + '</tr>').join('') +
    '</table>'
  );
}
