import { Range } from './primitives.ts';
import { writeFillSelection } from './interaction-write-fill-selection.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionFillSelectionMethods = {
  /**
   * TASK 112 (Windows Ctrl+D / Ctrl+R): Excel fill semantics — Ctrl+D copies the TOP cell of
   * every selected column down over the block, Ctrl+R the LEFT cell of every selected row to
   * the right; formulas move relatively ($-references stay), styles come along. Measured on the
   * trial: B10 `=B2*2` + selection B10:B12 + Ctrl+D -> B11 `=B3*2`(180), B12 `=B4*2`(150).
   */
  _fillSelection(vertical: boolean): void {
    const s = this.view.sheet!;
    const ranges = s.getSelections();
    const block = ranges[ranges.length - 1];
    if (!block || block.row < 0 || block.col < 0) return;
    const { row: r0, col: c0, rowCount: rn, colCount: cn } = block;
    if (rn < 1 || cn < 1) return;
    /* TASK 139b (probe `.probe/t139b/ctrld-keys-official.json`, battery `ui.ctrl_d_fill`): when the
     * selection is ONE row tall (Ctrl+D) or ONE column wide (Ctrl+R) the trial takes the source from
     * OUTSIDE the block — the selected cell is filled from the cell above / to its left (Excel's
     * rule; the `ui.ctrl_d_fill` key measures exactly this, the click collapsing the 3x1 selection to
     * a single cell before the chord runs). A taller/wider block fills from its own top/left cell
     * (TASK 138 `e-ctrl-d`/`e-ctrl-r`). */
    const fromOutside = vertical ? rn === 1 : cn === 1;
    const srcRow = vertical && fromOutside ? r0 - 1 : r0;
    const srcCol = !vertical && fromOutside ? c0 - 1 : c0;
    if (srcRow < 0 || srcCol < 0) return;
    const wb = this.view.workbook;
    // TASK 112: the trial undoes a fill as ONE step (measured: one Ctrl+Z clears the whole filled
    // block), so the writes go through the range-snapshot transaction, not per-cell commands.
    wb.suspendPaint();
    // TASK 139 (battery `ui.ctrl_d_fill` official `after.um.cmds ["copyCellDown"]`): the trial labels
    // the Ctrl+D / Ctrl+R entries `copyCellDown` / `copyCellRight` (the `fillDown`/`fillRight` chords
    // only dispatch them), and undoes the whole block as ONE step.
    this.undoableMutation(
      vertical ? 'copyCellDown' : 'copyCellRight',
      [new Range(r0, c0, rn, cn)],
      () => {
        try {
          writeFillSelection.call(
            this,
            s,
            wb,
            vertical,
            fromOutside,
            r0,
            c0,
            rn,
            cn,
            srcRow,
            srcCol,
          );
        } finally {
          wb.resumePaint();
        }
      },
    );
  },
} satisfies ThisType<InteractionState>;
