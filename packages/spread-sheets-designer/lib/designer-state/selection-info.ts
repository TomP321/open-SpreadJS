import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet, topCell } from '../commands/actions.ts';

/** Formula-bar / status-bar snapshot of the active cell (reference, formula, value, undo state). */
export function getDesignerSelectionInfo(d: Designer): {
  reference: string;
  formula: string;
  value: unknown;
  canUndo: boolean;
  canRedo: boolean;
} {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const ref = `${columnName(col)}${row + 1}`;
  return {
    reference: ref,
    formula: sheet.getFormula(row, col) ?? '',
    value: sheet.getValue(row, col),
    canUndo: d.getWorkbook().undoManager().canUndo(),
    canRedo: d.getWorkbook().undoManager().canRedo(),
  };
}

function columnName(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
