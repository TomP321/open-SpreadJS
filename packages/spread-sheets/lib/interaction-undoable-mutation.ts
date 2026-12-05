import { Range } from './primitives.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionUndoableMutationMethods = {
  undoableMutation(
    name: string,
    ranges: Range[],
    mutate: () => void,
    redoReportsNothing = false,
  ): void {
    const s = this.view.sheet!,
      wb = this.view.workbook;
    const before = s._snapshotRanges(ranges);
    wb.suspendPaint();
    s.suspendCalcService();
    try {
      mutate();
    } finally {
      s.resumeCalcService();
      wb.resumePaint();
    }
    const after = s._snapshotRanges(ranges);
    let first = true;
    wb.commandManager().register(name, {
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
        // TASK 139 (battery `ui.copy_paste_block` official `step1.um:redo.ret=undefined`): the
        // clipboardPaste entry reports its undo replay but nothing on the redo replay.
        if (undo) return true;
        return redoReportsNothing ? undefined : true;
      },
    });
    wb.commandManager().execute({ cmd: name });
  },
  clearValues(): void {
    const s = this.view.sheet!;
    // TASK 158: the protected case answers the trial's alert instead of staying silent.
    if (
      s.options.isProtected &&
      !s
        .getSelections()
        .some((range) => s._isEditableCell(range.row, range.col))
    ) {
      this._protectedCellAlert();
      return;
    }
    const ranges = s.getSelections();
    this.undoableMutation('clearRange', ranges, () => {
      for (const [row, col, oldValue, formula] of s._storedCells())
        if (
          (oldValue != null || formula) &&
          ranges.some((range) => range.contains(row, col)) &&
          s._isEditableCell(row, col)
        ) {
          s.setValue(row, col, null);
          s._emit(Events.ValueChanged, {
            ...this.info({ row, col }),
            oldValue: oldValue ?? null,
            newValue: null,
          });
        }
    });
  },
} satisfies ThisType<InteractionState>;
