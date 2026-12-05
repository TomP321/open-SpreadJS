import { Range } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPasteTargetMethods = {
  /**
   * Where a clipboard paste lands: the copied block at the active cell, or — when the current
   * selection is a whole multiple of the block and this is a copy, not a cut — the WHOLE
   * selection, which the trial fills by repeating (tiling) the block. TASK 106, measured on the
   * official trial (`?side=official`): 1x1 into 1x4 and 2x2 into 4x4 tile and the selection stays;
   * 2x2 into 3x3, a cut and a foreign OS-clipboard paste do not.
   */
  pasteTarget(clip: { range: Range }, cut: boolean): Range {
    const s = this.view.sheet!,
      row = s.getActiveRowIndex(),
      col = s.getActiveColumnIndex();
    const block = new Range(
      row,
      col,
      Math.min(clip.range.rowCount, s.getRowCount() - row),
      Math.min(clip.range.colCount, s.getColumnCount() - col),
    );
    if (cut) return block;
    const sel = s.getSelections().at(-1);
    if (
      sel &&
      sel.row >= 0 &&
      sel.col >= 0 &&
      sel.rowCount < s.getRowCount() &&
      sel.colCount < s.getColumnCount() &&
      (sel.rowCount > clip.range.rowCount ||
        sel.colCount > clip.range.colCount) &&
      sel.rowCount % clip.range.rowCount === 0 &&
      sel.colCount % clip.range.colCount === 0
    )
      return new Range(sel.row, sel.col, sel.rowCount, sel.colCount);
    return block;
  },
} satisfies ThisType<InteractionState>;
