import type { ClipboardData } from '../../designer-api.ts';
import type { SelectionRange, Worksheet } from '../../core-internals.ts';

export function capturePasteSource(sourceSheet: Worksheet, source: { row: number; col: number; rowCount: number; colCount: number }, cut: boolean): ClipboardData {
  return {
    sheet: sourceSheet,
    range: { row: source.row, col: source.col } as SelectionRange,
    cut,
    cells: Array.from({ length: source.rowCount }, (_, row) => Array.from({ length: source.colCount }, (_, col) => ({
      value: sourceSheet.getValue(source.row + row, source.col + col),
      formula: sourceSheet.getFormula(source.row + row, source.col + col),
      style: sourceSheet.getStyle(source.row + row, source.col + col),
    }))),
  };
}
