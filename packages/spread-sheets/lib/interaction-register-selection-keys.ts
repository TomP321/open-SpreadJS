import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import { commandConstants } from './command-constants.ts';
import { Range } from './primitives.ts';
export function registerSelectionKeys(
  this: InteractionState,
  cm: CommandManager,
): void {
  const controlKeys: [string, number, number][] = [
    ['moveToNextCellThenControl', 0, 1],
    ['moveToPreviousCellThenControl', 0, -1],
  ];
  for (const [name, dr, dc] of controlKeys)
    cm.register(name, {
      execute: () => {
        this.navigate(dr, dc);
        return name === 'moveToPreviousCellThenControl'
          ? { ignoreCancelDefault: true }
          : true;
      },
    }); // trial values (probe `cmd:isolated`)
  cm.register('commitInput', {
    execute: () => (this.isEditing ? this.endEdit() : false),
  }); // trial: false when nothing is being edited
  cm.register('cancelInput', {
    execute: () => {
      if (this.isEditing) this.endEdit(true);
      return undefined;
    },
  }); // trial: null on a fresh workbook
  // TASK 110 (trial, Mac-simulated, Cmd+A from C3 of an A1:F5 block): the first press selects the
  // CURRENT REGION ([0,0,5,6]), the second the WHOLE SHEET ([-1,-1,200,20]) and the third the
  // region again — Excel's Ctrl+A cycle. Ours used to jump straight to the whole sheet.
  cm.register(
    'selectAll',
    {
      execute: () => {
        this.selectAllCycle();
        return true;
      },
    },
    65,
    true,
  );
  /* TASK 157 item 4 (`.probe/t157/k13-altsum.mjs`): Alt+= is the trial's AutoSum chord; both
   * official command names exist (`editingAutoSum` on Home, `formulaAutoSum` on Formulas) and the
   * chord types the summed range into the cell editor instead of committing it. The chord runs
   * through the core `insertSumFunction` command, which is what the trial's undo stack shows
   * (`.probe/t157/k101-autosum-undo.mjs`), and the trial ALSO binds Ctrl+Shift+Enter to it. */
  cm.register(
    'formulaAutoSum',
    {
      execute: () =>
        commandConstants.insertSumFunction.execute(
          this.view.workbook,
          {
            cmd: 'insertSumFunction',
            sheetName: this.view.sheet?.name(),
            row: this.view.sheet?.getActiveRowIndex(),
            col: this.view.sheet?.getActiveColumnIndex(),
          },
          false,
        ) === true,
    },
    187,
    false,
    false,
    true,
  );
  cm.register('editingAutoSum', {
    execute: () =>
      commandConstants.insertSumFunction.execute(
        this.view.workbook,
        {
          cmd: 'insertSumFunction',
          sheetName: this.view.sheet?.name(),
          row: this.view.sheet?.getActiveRowIndex(),
          col: this.view.sheet?.getActiveColumnIndex(),
        },
        false,
      ) === true,
  });
  cm.register(
    'insertSumFunction',
    {
      canUndo: true,
      execute: (context, options, isUndo) =>
        commandConstants.insertSumFunction.execute(context, options, isUndo),
    },
    13,
    true,
    true,
  );
  // TASK 103 (official keyboard battery): Shift+Space makes the last selection whole-row and
  // Ctrl+Space whole-column, keeping the active cell. If the other axis is already whole the
  // selection becomes the whole sheet (Ctrl+Space on a whole row, Shift+Space on a whole column).
  const spaceSelect = (rowAxis: boolean): boolean => {
    const s = this.view.sheet!;
    const ranges = s.getSelections();
    const last = ranges.at(-1);
    if (!last) return true;
    let range: Range;
    if (rowAxis)
      range = new Range(
        last.row,
        -1,
        last.row < 0 ? s.getRowCount() : last.rowCount,
        s.getColumnCount(),
      );
    else
      range = new Range(
        -1,
        last.col,
        s.getRowCount(),
        last.col < 0 ? s.getColumnCount() : last.colCount,
      );
    // TASK 138 (battery `s-shift-space`/`s-ctrl-space`, Windows): the trial fires NO public
    // selection event when the keyboard selects a whole row/column (active cell unchanged).
    s._setUserSelections(
      [...ranges.slice(0, -1), range],
      s.getActiveRowIndex(),
      s.getActiveColumnIndex(),
      { silent: true },
    );
    return true;
  };
  cm.register(
    'selectRow',
    { execute: () => spaceSelect(true) },
    32,
    false,
    true,
  );
  cm.register('selectColumn', { execute: () => spaceSelect(false) }, 32, true);
  // TASK 138 (battery `n-ctrl-page-down`/`n-ctrl-page-up`, Windows): the Ctrl+PageUp/PageDown KEY
  // switches the sheet WITHOUT the public `ActiveSheetChanging`/`ActiveSheetChanged` pair (the
  // trial stays silent, verified live); the public API keeps firing them (TASK 134).
  cm.register(
    'navigationNextSheet',
    {
      execute: () => {
        const wb = this.view.workbook,
          index = wb.getActiveSheetIndex();
        if (index >= wb.getSheetCount() - 1) return undefined;
        wb._setActiveSheetIndex(index + 1, true);
        return true;
      },
    },
    34,
    true,
  );
  cm.register(
    'navigationPreviousSheet',
    {
      execute: () => {
        const wb = this.view.workbook,
          index = wb.getActiveSheetIndex();
        if (index <= 0) return undefined;
        wb._setActiveSheetIndex(index - 1, true);
        return true;
      },
    },
    33,
    true,
  );

  const directionKeys: [number, number, number, string][] = [
    [37, 0, -1, 'Left'],
    [38, -1, 0, 'Up'],
    [39, 0, 1, 'Right'],
    [40, 1, 0, 'Down'],
  ];
  for (const [key, dr, dc, direction] of directionKeys) {
    cm.register(
      `selection${direction}`,
      {
        execute: () => {
          this.navigate(dr, dc, true);
          return true;
        },
      },
      key,
      false,
      true,
    );
    /* TASK 110 (trial, measured keyboard AND API): the Ctrl+Arrow KEY is the data-edge jump
     * (edgeJump above), while the official COMMANDS navigationHome2/navigationEnd2/navigationTop/
     * navigationBottom move to the row/column edge (trial: cm.execute({cmd:'navigationEnd2'}) from
     * (2,0) lands at (2,19), not on the data edge). Our own chord commands used to override those
     * official names with the keyboard semantics, so the API drifted; the official names now keep
     * their command-constants implementation and the chords run the `*Edge` commands. */
  }
}
