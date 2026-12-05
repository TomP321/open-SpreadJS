import type { DesignerApi as Designer } from '../designer-api.ts';
import { messageText } from '../resolve.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import { extendView, type SheetInternals } from '../core-internals.ts';
import { undoSheetKey } from './sheet-key.ts';

/** Commits formula-bar text through the undoable bridge (snapshots the sheet JSON first). */
export function commitFormula(
  d: Designer,
  text: string,
  move?: 'down' | 'right',
): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const before = JSON.stringify(sheet.toJSON());
  const array = extendView<SheetInternals, object>(sheet)._arrayFormula?.(
    row,
    col,
  );
  try {
    d.getWorkbook()
      .commandManager()
      .execute({
        cmd: '__designerFormulaCommit',
        row,
        col,
        value: text,
        before,
        array,
        sheetKey: undoSheetKey(d, sheet),
      });
  } catch (error) {
    d.showMessageBox(String(error), messageText(d, 'error', 'Error'), 3);
  }
  // TASK 147 (official battery): Enter in the formula bar commits and moves the active cell
  // DOWN, Tab commits and moves it RIGHT (probe t147 fbTab: A22 "77" + Tab -> value committed,
  // active B22). The ✓ button passes no move. Multi-cell selections keep the block.
  if (move) {
    const sel = sheet.getSelections();
    const single =
      sel.length === 1 && sel[0].rowCount === 1 && sel[0].colCount === 1;
    if (single) {
      const targetRow =
        move === 'down' ? Math.min(row + 1, sheet.getRowCount() - 1) : row;
      const targetCol =
        move === 'right' ? Math.min(col + 1, sheet.getColumnCount() - 1) : col;
      const view = extendView<
        { _userSetActiveCell?: (row: number, col: number) => void },
        object
      >(sheet);
      if (view._userSetActiveCell)
        view._userSetActiveCell(targetRow, targetCol);
      else sheet.setActiveCell(targetRow, targetCol);
    }
  }
  d.invalidate();
}
