import type { Worksheet } from '../worksheet.ts';
import { invalidatePrintLines } from '../print-doc.ts';
import { VIEW } from './enums.ts';

export function setRowPageBreak(
  sheet: Worksheet,
  row: number,
  value: boolean,
): void {
  sheet.setAxisMetadata('row', row, VIEW, 'pageBreak', !!value);
  invalidatePrintLines(sheet);
  sheet.invalidateLayout();
}

export function getRowPageBreak(sheet: Worksheet, row: number): boolean {
  return sheet.axisMetadata('row', VIEW).get(row)?.pageBreak === true;
}

export function setColumnPageBreak(
  sheet: Worksheet,
  col: number,
  value: boolean,
): void {
  sheet.setAxisMetadata('col', col, VIEW, 'pageBreak', !!value);
  invalidatePrintLines(sheet);
  sheet.invalidateLayout();
}

export function getColumnPageBreak(sheet: Worksheet, col: number): boolean {
  return sheet.axisMetadata('col', VIEW).get(col)?.pageBreak === true;
}

export function _pageBreakIndices(
  sheet: Worksheet,
  axis: 'row' | 'col',
): number[] {
  const out: number[] = [];
  for (const [index, meta] of sheet.axisMetadata(axis, VIEW))
    if (meta.pageBreak === true) out.push(index);
  return out.sort((a, b) => a - b);
}

export function _manualPageBreaks(sheet: Worksheet): {
  rows: number[];
  cols: number[];
} {
  return {
    rows: sheet._pageBreakIndices('row'),
    cols: sheet._pageBreakIndices('col'),
  };
}
