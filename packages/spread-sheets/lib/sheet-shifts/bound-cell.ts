import type { Worksheet } from '../worksheet.ts';

/**
 * TASK 136 (battery key ui-paste-over-table, `.probe/t136/batt3-official.json`): when a transferred
 * value lands on a TABLE-BOUND data cell, the official writes it through the binding (the bound
 * array item changes) and the cell store keeps no literal value — only the materialised style.
 * Mirrors the bound-cell detection of `setCell`/setValue (TASK 132).
 */
export function isBoundDataCell(sheet: Worksheet, row: number, col: number): boolean {
  const anySheet = sheet as unknown as {
    cellSource?: unknown; hasBoundValues?: boolean; source?: unknown[] | null;
    boundColumns?: Map<number, unknown>;
    tables: { _hasAny(): boolean; find(row: number, col: number): { _isBoundDataCell(row: number, col: number): boolean } | undefined };
  };
  if (anySheet.cellSource) return false;
  const table = anySheet.tables._hasAny() ? anySheet.tables.find(row, col) : undefined;
  if (table && anySheet.hasBoundValues && table._isBoundDataCell(row, col)) return true;
  if (anySheet.hasBoundValues && anySheet.source && row < anySheet.source.length && anySheet.boundColumns?.has(col)) return true;
  return false;
}
