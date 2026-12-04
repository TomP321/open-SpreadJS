import type { Worksheet } from '../worksheet.ts';

/** Whether a cell blocks text overflow (official Excel semantics: any value,
 *  formula or text blocks neighbours from spilling through; formatting alone
 *  does not). TASK 117 probes `v2-official-*`. */
export function printCellHasContent(sheet: Worksheet, row: number, col: number): boolean {
  if (row < 0 || col < 0) return true;
  const cell = sheet.area().cells.get(row, col);
  if (cell) {
    if (cell.value != null) return true;
    if ((cell as { formula?: string }).formula) return true;
  }
  return !!(sheet.getFormula?.(row, col) ?? '');
}

/**
 * Canvas text-align for a printed cell (TASK 117): official `HorizontalAlign`
 * is left=0, center=1, right=2, general=3, centerContinuous=4; under `general`
 * numbers and dates print right, booleans centred, text left.
 */
export function printTextAlign(style: object, value: unknown): 'left' | 'center' | 'right' {
  const h = (style as { hAlign?: unknown }).hAlign as number | undefined;
  const align = h === undefined || h === null || h === 3 ? (typeof value === 'number' || value instanceof Date ? 2 : typeof value === 'boolean' ? 1 : 0) : Number(h);
  return align === 1 || align === 4 ? 'center' : align === 2 ? 'right' : 'left';
}
