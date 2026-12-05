import type { ClipboardData } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { internals, styleWriter } from '../../core-internals.ts';

export function finishPaste(
  sheet: Worksheet,
  data: ClipboardData,
  target: { row: number; col: number },
  mode: string,
  transpose: boolean,
): void {
  const sourceCells = data.cells;
  const sourceRange = data.range;
  if (data.cut && mode !== 'formatting') {
    // Same-sheet cut is a move; keep formulas intact.
    const sr = sourceRange.row,
      sc = sourceRange.col,
      src = data.sheet;
    if (src === sheet) {
      for (let row = 0; row < sourceCells.length; row++)
        for (let col = 0; col < sourceCells[row].length; col++) {
          const tr = target.row + row,
            tc = target.col + col;
          if (tr === sr + row && tc === sc + col) continue;
          src.setValue(sr + row, sc + col, null);
          styleWriter(src).setStyle(sr + row, sc + col, null);
        }
      internals(sheet)._clipboardClear?.();
    }
  }
  if (transpose) {
    /* Trial (TASK 75 r5 probe `.probe/t75r5/p8.json`, `pasteTranspose`): the transpose paste ends
     * with the PASTED (row/column swapped) block selected, not the copied shape. */
    sheet.setSelection(
      target.row,
      target.col,
      sourceCells[0]?.length ?? 1,
      sourceCells.length,
    );
  }
}
