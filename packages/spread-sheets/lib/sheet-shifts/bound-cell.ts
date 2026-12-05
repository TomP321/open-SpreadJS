import type { Worksheet } from '../worksheet.ts';

/**
 * TASK 136 (battery key ui-paste-over-table, `.probe/t136/batt3-official.json`): when a transferred
 * value lands on a TABLE-BOUND data cell, the official writes it through the binding (the bound
 * array item changes) and the cell store keeps no literal value — only the materialised style.
 * Mirrors the bound-cell detection of `setCell`/setValue (TASK 132).
 */
export function isBoundDataCell(
  sheet: Worksheet,
  row: number,
  col: number,
): boolean {
  if (sheet.cellSource) return false;
  const table = sheet.tables._hasAny()
    ? sheet.tables.find(row, col)
    : undefined;
  if (table && sheet.hasBoundValues && table._isBoundDataCell(row, col))
    return true;
  if (
    sheet.hasBoundValues &&
    sheet.source &&
    row < sheet.source.length &&
    sheet.boundColumns?.has(col)
  )
    return true;
  return false;
}
