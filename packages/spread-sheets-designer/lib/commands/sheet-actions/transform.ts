import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { StorageType } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

/** Transform Cells...: evaluate `expression` (x = the current cell value) per selected cell. */
export function applyTransformCells(d: Designer, expression: string): void {
  const sheet = activeSheet(d);
  let body = expression.trim().replace(/^=/, '');
  const lambda = body.match(/^LAMBDA\s*\(\s*x\s*,\s*([\s\S]*)\)\s*$/i);
  if (lambda) body = lambda[1];
  const scratch = sheet.getRowCount() - 1;
  const scratchCol = sheet.getColumnCount() - 1;
  const before = new Map<string, { value: unknown; formula: string | null }>();
  for (const range of activeRanges(sheet)) {
    for (
      let row = Math.max(0, range.row);
      row < range.row + Math.max(1, range.rowCount);
      row++
    )
      for (
        let col = Math.max(0, range.col);
        col < range.col + Math.max(1, range.colCount);
        col++
      )
        before.set(`${row},${col}`, {
          value: sheet.getValue(row, col),
          formula: sheet.getFormula(row, col),
        });
  }
  for (const [key, cell] of before) {
    const [row, col] = key.split(',').map(Number);
    let literal: string;
    if (typeof cell.value === 'number') literal = String(cell.value);
    else if (cell.value == null) literal = '""';
    else literal = `"${String(cell.value).replaceAll('"', '""')}"`;
    sheet.setFormula(
      scratch,
      scratchCol,
      `=${body.replaceAll(/\bx\b/g, literal)}`,
    );
    const result = sheet.getValue(scratch, scratchCol);
    // The clear mask combines flags rather than naming a single StorageType member.
    sheet.clear(scratch, scratchCol, 1, 1, 3, 15 as StorageType);
    if (typeof result === 'string' && result.startsWith('#'))
      sheet.setValue(row, col, cell.value);
    else sheet.setValue(row, col, result);
  }
}
