import type { PastedCell } from './features/paste-excel.ts';
import { encodeTSV } from './interaction-clipboard-text.ts';
import { Range } from './primitives.ts';
import { Events } from './events.ts';
import { transferRange, transferRangeCross } from './sheet-shifts.ts';
import { CopyToOptions } from './interaction-constants.ts';
import { GC } from './generated/enums.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPasteValuesMethods = {
  pasteValues(
    values: string[][],
    cells?: PastedCell[][],
    clipHtml?: string,
    rawText?: string,
  ): void {
    const s = this.view.sheet!;
    let row = s.getActiveRowIndex(),
      col = s.getActiveColumnIndex();
    if (!s._isEditableCell(row, col)) return;
    // TASK 140 (battery keys `ui-header-full-row` / `ui-header-full-col`, dump
    // `.probe/t140/t136-*-full.json`): the trial announces the TSV re-encoded from the parsed grid
    // (`ui-tile-single`: clipboard text `S\r\n` → pasteData.text `S`), but for an ALL-EMPTY copied
    // block (a whole row/column of empty cells, clipboard text `\r\n`) it announces that raw text
    // while ours re-encoded to `''`. So: the encoding when it is not empty, else the raw text.
    const pasteText = encodeTSV(values);
    const announceText = pasteText !== '' ? pasteText : (rawText ?? pasteText);
    // TASK 136 (battery key ui-cross-sheet-paste): the internal clipboard is recognised by its
    // DISPLAY text — also across sheets — and then pasted from its rich state (formulas included).
    const clip =
      this.clipboard &&
      pasteText === (this.clipboard.text ?? encodeTSV(this.clipboard.values))
        ? this.clipboard
        : undefined;
    const range = clip
      ? this.pasteTarget(clip, this.cut)
      : new Range(
          row,
          col,
          values.length,
          Math.max(...values.map((row) => row.length)),
        );
    if (clip) {
      row = range.row;
      col = range.col;
    }
    const sameSheet = !clip || clip.sheet === s;
    // TASK 136 (battery key ui-copy-paste-basic events): ClipboardPasting args carry
    // {action, cancel, cellRange, fromRange, fromSheet, isCutting, pasteData, pasteOption, sheet, sheetName, shiftCells}.
    const info = {
      sheet: s,
      sheetName: s.name(),
      action: clip && this.cut ? 2 : 1,
      cancel: false,
      cellRange: range,
      fromRange: clip
        ? new Range(
            clip.range.row,
            clip.range.col,
            clip.range.rowCount,
            clip.range.colCount,
          )
        : null,
      fromSheet: clip ? clip.sheet.name() : null,
      isCutting: !!clip && this.cut,
      pasteData: {
        text: announceText,
        html: clip ? (clip.html ?? '') : clipHtml,
      },
      pasteOption: 0,
      shiftCells: undefined,
    };
    s._emit(Events.ClipboardPasting, info);
    if (info.cancel) return;
    if (clip) {
      const source = clip.range;
      if (sameSheet) {
        this.undoableMutation(
          'clipboardPaste',
          [source, range],
          () => {
            // TASK 136 (battery key ui-cut-styled): the trial's CUT+paste moves the raw source style
            // record (no materialised hAlign/vAlign/themeFont/imeMode), unlike the public moveTo(all).
            if (this.cut)
              transferRange(
                s,
                source.row,
                source.col,
                row,
                col,
                source.rowCount,
                source.colCount,
                CopyToOptions.all,
                true,
                false,
              );
            else
              for (let r = 0; r < range.rowCount; r += source.rowCount)
                for (let c = 0; c < range.colCount; c += source.colCount)
                  s.copyTo(
                    source.row,
                    source.col,
                    range.row + r,
                    range.col + c,
                    Math.min(source.rowCount, range.rowCount - r),
                    Math.min(source.colCount, range.colCount - c),
                    CopyToOptions.all,
                  );
          },
          true,
        );
      } else {
        transferRangeCross(
          clip.sheet,
          source,
          s,
          range.row,
          range.col,
          CopyToOptions.all,
          this.cut,
          !this.cut,
        );
      }
      if (this.cut) {
        // TASK 136 (battery key ui-cut-paste-follow events): the official resets the clipboard with a
        // ClipboardChanging(action=3, ranges=[source], copyData:{text:'',html:''}, no isCutting)
        // between ClipboardPasting and ClipboardPasted.
        s._emit(Events.ClipboardChanging, {
          sheet: s,
          sheetName: s.name(),
          action: 3,
          cancel: false,
          copyData: { text: '', html: '' },
          ranges: [source],
        });
        this.clearCopy();
      }
    } else this._pasteCells(range, values, cells);
    /* TASK 143 (Mac battery `m-clip-copy-paste`/`m-clip-cut-paste`/`m-clip-copy-cross-sheet`,
     * re-confirmed identical on `?platform=win` in `.probe/t143/iso138-*-win.json`): the trial
     * announces the UI paste as `RangeChanged` with the PASTE action (3) over the pasted block —
     * for a cut additionally over the source block it clears — after the mutation (and its
     * recalculation burst) and before the selection change. */
    const announcePaste = (rect: Range): void => {
      const changedCells: { row: number; col: number }[] = [];
      for (
        let r = Math.max(0, rect.row);
        r < rect.row + rect.rowCount && r < s.getRowCount();
        r++
      )
        for (
          let c = Math.max(0, rect.col);
          c < rect.col + rect.colCount && c < s.getColumnCount();
          c++
        )
          changedCells.push({ row: r, col: c });
      s._emit(Events.RangeChanged, {
        sheet: s,
        sheetName: s.name(),
        row: rect.row,
        col: rect.col,
        rowCount: rect.rowCount,
        colCount: rect.colCount,
        changedCells,
        action: GC.Spread.Sheets.RangeChangedAction.paste,
        sheetArea: GC.Spread.Sheets.SheetArea.viewport,
        isUndo: false,
      });
    };
    if (clip) {
      if (this.cut && clip.sheet === s) announcePaste(clip.range);
      announcePaste(range);
    } else announcePaste(range);
    const currentSelections = s.getSelections();
    if (!(
      currentSelections.length === 1 &&
      currentSelections[0].row === range.row &&
      currentSelections[0].col === range.col &&
      currentSelections[0].rowCount === range.rowCount &&
      currentSelections[0].colCount === range.colCount &&
      s.getActiveRowIndex() === range.row &&
      s.getActiveColumnIndex() === range.col
    ))
      // TASK 143 (`m-clip-cut-paste`): when the paste target already IS the selection the trial
      // announces nothing — a no-op selection set must not fire the public pair.
      s._userSetSelection(range.row, range.col, range.rowCount, range.colCount);
    const pasted: Record<string, unknown> = { ...info };
    delete pasted.cancel; // battery: ClipboardPasted has the same keys as Pasting without `cancel`
    s._emit(Events.ClipboardPasted, pasted);
  },
} satisfies ThisType<InteractionState>;
export interface InteractionPasteValuesApi {
  pasteValues(
    values: string[][],
    cells?: PastedCell[][],
    clipHtml?: string,
    rawText?: string,
  ): void;
}
