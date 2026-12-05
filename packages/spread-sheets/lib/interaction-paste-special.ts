import { Events } from './events.ts';
import { Style } from './primitives.ts';
import { adjustFormula } from './range.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPasteSpecialMethods = {
  /**
   * Context-menu paste options (`pasteFormula`, `pasteFormatting`,
   * `pasteValuesFormatting`, `pasteFormulaFormatting`): apply the matching
   * subset of the internal clipboard snapshot at the active cell. Same-sheet
   * formulas are re-based to the paste position; values are pasted without the
   * formula for the values-only variants (trial Paste Options behaviour).
   */
  pasteSpecial(
    option:
      | 'pasteFormula'
      | 'pasteFormatting'
      | 'pasteValuesFormatting'
      | 'pasteFormulaFormatting',
  ): void {
    const s = this.view.sheet!,
      clip = this.clipboard;
    if (!clip) return; // the trial needs its internal clipboard state for these items
    const withFormula =
      option === 'pasteFormula' || option === 'pasteFormulaFormatting';
    const withStyle =
      option === 'pasteFormatting' ||
      option === 'pasteValuesFormatting' ||
      option === 'pasteFormulaFormatting';
    const row = s.getActiveRowIndex(),
      col = s.getActiveColumnIndex();
    if (!s._isEditableCell(row, col)) return;
    // TASK 106: the trial's Paste Options buttons tile the block over a whole-multiple selection
    // (measured: 1x1 copied, J4:M4 selected, "Paste Value" fills all four and keeps the selection).
    const range = this.pasteTarget(clip, false);
    const rowCount = range.rowCount,
      colCount = range.colCount;
    if (rowCount <= 0 || colCount <= 0) return;
    const info = {
      ...this.info(range),
      cellRange: range,
      pasteData: { text: '' },
      cancel: false,
    };
    s._emit(Events.ClipboardPasting, info);
    if (info.cancel) return;
    const sameSheet = clip.sheet === s;
    const snapshot = () => {
      const rows: { f: unknown; v: unknown; st: Style | null }[][] = [];
      for (let r = 0; r < rowCount; r++) {
        const line: { f: unknown; v: unknown; st: Style | null }[] = [];
        for (let c = 0; c < colCount; c++) {
          const cellRow = range.row + r,
            cellCol = range.col + c;
          const style = s.getStyle(cellRow, cellCol);
          line.push({
            f: s.getFormula(cellRow, cellCol),
            v: s.getValue(cellRow, cellCol),
            st: style instanceof Style ? style.clone() : (style ?? null),
          });
        }
        rows.push(line);
      }
      return rows;
    };
    const restore = (
      rows: { f: unknown; v: unknown; st: Style | null }[][],
    ) => {
      for (let r = 0; r < rowCount; r++)
        for (let c = 0; c < colCount; c++) {
          const cellRow = range.row + r,
            cellCol = range.col + c,
            { f, v, st } = rows[r][c];
          if (typeof f === 'string' && f) {
            s.setFormula(cellRow, cellCol, f);
            s._setCalculatedValue(cellRow, cellCol, v);
          } else {
            s.setFormula(cellRow, cellCol, null);
            s.setValue(cellRow, cellCol, v ?? null);
          }
          s.setStyle(cellRow, cellCol, st);
        }
    };
    const before = snapshot();
    this.view.workbook.suspendPaint();
    s.suspendCalcService();
    try {
      for (let r = 0; r < rowCount; r++)
        for (let c = 0; c < colCount; c++) {
          const cellRow = range.row + r,
            cellCol = range.col + c;
          const sr = r % clip.range.rowCount,
            sc = c % clip.range.colCount; // the block repeats across a tiled target
          const sourceRow = clip.range.row + sr,
            sourceCol = clip.range.col + sc;
          if (withFormula) {
            const formula = clip.sheet.getFormula(sourceRow, sourceCol);
            if (typeof formula === 'string' && formula) {
              if (sameSheet)
                s.setFormula(
                  cellRow,
                  cellCol,
                  adjustFormula(
                    formula,
                    cellRow - sourceRow,
                    cellCol - sourceCol,
                  ),
                );
              else {
                s.setFormula(cellRow, cellCol, formula);
                s._setCalculatedValue(cellRow, cellCol, clip.values[sr][sc]);
              }
            } else {
              s.setFormula(cellRow, cellCol, null);
              s.setValue(cellRow, cellCol, clip.values[sr][sc] ?? null);
            }
          } else if (option !== 'pasteFormatting') {
            s.setFormula(cellRow, cellCol, null);
            s.setValue(cellRow, cellCol, clip.values[sr][sc] ?? null);
          }
          if (withStyle) {
            const style = clip.styles[sr][sc];
            s.setStyle(
              cellRow,
              cellCol,
              style instanceof Style ? style.clone() : style,
            );
          }
        }
    } finally {
      s.resumeCalcService();
      this.view.workbook.resumePaint();
    }
    const after = snapshot();
    let first = true;
    const wb = this.view.workbook;
    wb.commandManager().register('clipboardPaste', {
      canUndo: true,
      execute: (_ctx, _opts, undo) => {
        if (first) {
          first = false;
          return true;
        }
        wb.suspendPaint();
        s.suspendCalcService();
        try {
          restore(undo ? before : after);
        } finally {
          s.resumeCalcService();
          wb.resumePaint();
        }
        // TASK 139 (battery `ui.copy_paste_block`/`ui.cut_paste_block`/`ui.paste_over_range`
        // official `step1.um:redo.ret=undefined`, `step0` undo ret=true): the trial's paste entry
        // reports its undo replay but nothing on the redo replay.
        return undo ? true : undefined;
      },
    });
    wb.commandManager().execute({ cmd: 'clipboardPaste' });
    s._userSetSelection(range.row, range.col, range.rowCount, range.colCount);
    s._emit(Events.ClipboardPasted, info);
  },
} satisfies ThisType<InteractionState>;
export interface InteractionPasteSpecialApi {
  /**
   * Context-menu paste options (`pasteFormula`, `pasteFormatting`,
   * `pasteValuesFormatting`, `pasteFormulaFormatting`): apply the matching
   * subset of the internal clipboard snapshot at the active cell. Same-sheet
   * formulas are re-based to the paste position; values are pasted without the
   * formula for the values-only variants (trial Paste Options behaviour).
   */
  pasteSpecial(
    option:
      | 'pasteFormula'
      | 'pasteFormatting'
      | 'pasteValuesFormatting'
      | 'pasteFormulaFormatting',
  ): void;
}
