import { Range } from './primitives.ts';
import type { PastedCell } from './features/paste-excel.ts';
import { preparePasteCells } from './interaction-prepare-paste-cells.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPasteCellsMethods = {
  /**
   * TASK 112 item 3: a FOREIGN clipboard (Excel, a browser, another app) is written as one undoable
   * step carrying what the trial keeps from it: the re-typed value (number/date/percent/currency,
   * leading `+`/`-` as a formula), the number format the trial detects (`#,##0.00`, `0.00%`,
   * `$#,##0.00;[Red]($#,##0.00)`, `M/d/yyyy`, …) and, for an Excel `text/html` payload, the cell
   * style (font, colours, alignment, word wrap) on every grid position — merged cells included,
   * which keep the style but no value, exactly like the trial.
   */
  _pasteCells(range: Range, values: string[][], cells?: PastedCell[][]): void {
    const s = this.view.sheet!,
      wb = this.view.workbook;
    const rowCount = range.rowCount,
      colCount = range.colCount;
    // TASK 136 (battery key ui-excel-style-off, `.probe/t136/batt3-official.json`): with
    // `options.allowCopyPasteExcelStyle = false` the official ignores the HTML cell styles
    // entirely — the pasted record keeps the re-typed value and the AutoFormatter slot only.
    const allowExcelStyle =
      this.workbookOptions().allowCopyPasteExcelStyle !== false;
    const { spans, beforeSpans, before, next } = preparePasteCells.call(
      this,
      s,
      range,
      rowCount,
      colCount,
      values,
      allowExcelStyle,
      cells,
    );
    const commandName = 'clipboardPasteFormatted';
    wb.commandManager().register(commandName, {
      canUndo: true,
      execute: (_ctx, _options, undo) => {
        wb.suspendPaint();
        try {
          for (let r = 0; r < rowCount; r++)
            for (let c = 0; c < colCount; c++) {
              const row = range.row + r,
                col = range.col + c,
                item = next[r][c],
                old = before[r][c];
              if (item.style !== undefined)
                s.setStyle(row, col, undo ? (old.style ?? null) : item.style);
              if (!item.write && undo) continue;
              const nextValue = undo ? old.value : item.value;
              if (undo && old.formula) {
                s.setFormula(row, col, String(old.formula));
                s._setCalculatedValue(row, col, nextValue);
              } else if (
                typeof nextValue === 'string' &&
                nextValue.startsWith('=')
              )
                s.setFormula(row, col, nextValue);
              else s.setValue(row, col, nextValue);
              if (!Object.is(old.value, nextValue))
                s._emit(Events.ValueChanged, {
                  ...this.info({ row, col }),
                  oldValue: old.value,
                  newValue: nextValue,
                });
            }
          if (spans.length || beforeSpans.length) {
            for (const span of undo ? spans : beforeSpans)
              s.removeSpan(span.row, span.col);
            for (const span of undo ? beforeSpans : spans)
              s.addSpan(span.row, span.col, span.rowCount, span.colCount);
          }
        } finally {
          wb.resumePaint();
        }
        return true;
      },
    });
    wb.commandManager().execute({ cmd: commandName });
  },
} satisfies ThisType<InteractionState>;
