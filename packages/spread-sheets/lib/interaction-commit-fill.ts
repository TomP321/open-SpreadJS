import { Range, Style } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCommitFillMethods = {
  /** TASK 161: Ctrl+Shift+Enter — commit the edit and copy the entry to the whole selection (one undo step). */
  commitFillSelection(): void {
    const edit = this.editing;
    if (!edit) return;
    const { sheet: s, row, col } = edit;
    const ranges = s
      .getSelections()
      .filter((r) => r.row >= 0 && r.col >= 0)
      .map((r) => new Range(r.row, r.col, r.rowCount, r.colCount));
    const wb = this.view.workbook,
      um = wb.undoManager();
    const before = s._snapshotRanges(ranges);
    const wasRecording = um.recording;
    um.recording = false;
    let committed = false;
    wb.suspendPaint();
    s.suspendCalcService();
    try {
      committed = this.endEdit();
      if (committed && this.view.sheet === s) {
        // A stored style may also be a name string; only a style object carries the auto-format slot.
        const formula = s.getFormula(row, col),
          value = s.getValue(row, col),
          auto = (
            s.ensure(row, col).style as { autoFormatter?: unknown } | undefined
          )?.autoFormatter;
        for (const range of ranges)
          for (let r = range.row; r < range.row + range.rowCount; r++)
            for (let c = range.col; c < range.col + range.colCount; c++) {
              if (r === row && c === col) continue;
              if (formula) s.setFormula(r, c, formula);
              else {
                if (s.getFormula(r, c)) s.setFormula(r, c, null);
                s.setValue(r, c, value);
              }
              if (auto) {
                const cell = s.ensure(r, c);
                cell.style = Object.assign(cell.style ?? new Style(), {
                  autoFormatter: auto,
                });
              }
            }
      }
    } finally {
      s.resumeCalcService();
      wb.resumePaint();
      um.recording = wasRecording;
    }
    if (!committed) return;
    const after = s._snapshotRanges(ranges);
    let first = true;
    // Private command name (re-registering `editCell` would replace the built-in); the undo stack still
    // reports the trial's `editCell` label through `_historyCmd`.
    wb.commandManager().register('editCellFillSelection', {
      canUndo: true,
      execute: (_ctx, _opts, undo) => {
        if (first) {
          first = false;
          return true;
        }
        wb.suspendPaint();
        s.suspendCalcService();
        try {
          (undo ? before : after)();
        } finally {
          s.resumeCalcService();
          wb.resumePaint();
        }
        return true;
      },
    });
    wb.commandManager().execute({
      cmd: 'editCellFillSelection',
      _historyCmd: 'editCell',
    });
    this.view.schedule();
  },
} satisfies ThisType<InteractionState>;
