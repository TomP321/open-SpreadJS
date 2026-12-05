import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Workbook } from '../../core-internals.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet, topCell } from '../base.ts';
import type { PasteOptions } from './paste-options.ts';
import { columnLabel, sheetQuote } from './reference.ts';
import { pasteStyleOnto, mergeStyle } from './paste-style.ts';
import { capturePasteSource } from './paste-source.ts';
import { finishPaste } from './finish-paste.ts';
import { pasteMode } from './paste-mode.ts';

export function pasteClipboard(
  d: Designer,
  mode: string,
  options: PasteOptions = {},
): void {
  const sheet = activeSheet(d);
  const source = internals(sheet)._clipboardSource?.();
  if (!source) return;
  const cut = internals(sheet)._clipboardMode?.() === 'cut';
  const wb: Workbook = d.getWorkbook();
  const sourceSheet =
    wb.sheets.find((item) => item.name() === source.sheetName) ?? sheet;
  const data = capturePasteSource(sourceSheet, source, cut);
  const target = topCell(sheet);
  const sourceCells = data.cells;
  const {
    withFormat,
    numberFormatOnly,
    wantValue,
    wantFormula,
    wantComments,
    wantValidation,
    wantWidths,
    linkMode,
  } = pasteMode(mode);
  const transpose = mode === 'transpose' || options.transpose === true;
  const operation = options.operation ?? 'none';
  const blank = (value: unknown): boolean =>
    value === null || value === undefined || value === '';
  // TASK 106 (measured on the trial): pasting a COPY into a selection whose size is a whole multiple
  // of the copied block fills the WHOLE selection by repeating (tiling) the block; a cut, a
  // non-multiple or a smaller selection writes the block once. The selection is kept either way.
  const blockRows = sourceCells.length;
  const blockCols = Math.max(...sourceCells.map((line) => line.length));
  const dest = activeRanges(sheet)[0];
  const tiled =
    !cut &&
    !transpose &&
    !!dest &&
    dest.row >= 0 &&
    dest.col >= 0 &&
    dest.rowCount > 0 &&
    dest.colCount > 0 &&
    dest.rowCount < sheet.getRowCount() &&
    dest.colCount < sheet.getColumnCount() &&
    (dest.rowCount > blockRows || dest.colCount > blockCols) &&
    dest.rowCount % blockRows === 0 &&
    dest.colCount % blockCols === 0;
  const spanRows = tiled ? dest.rowCount : blockRows;
  const spanCols = tiled ? dest.colCount : blockCols;
  for (let row = 0; row < spanRows; row++) {
    for (let col = 0; col < spanCols; col++) {
      const sr = row % blockRows,
        sc = col % sourceCells[sr].length; // the block repeats across a tiled target
      const src = sourceCells[sr][sc];
      if (options.skipBlanks && blank(src.value) && !src.formula) continue;
      const tr = transpose ? target.row + col : target.row + row;
      const tc = transpose ? target.col + row : target.col + col;
      if (linkMode) {
        /* Trial (TASK 77 probe `.probe/t77/run/t77-paste.json`): Paste Link writes NO values,
         * formulas or styles of its own — every cell of the pasted block becomes a plain formula
         * referencing its source cell (`B5` becomes `=B1`, …). The reference core serialises the
         * block as one shared group (`{si:n}` per cell plus a sheet-level `sharedFormulas` record
         * anchored at the block's top-left); our shared-formula coalescing reproduces that record
         * byte-identically from the per-cell references written here. */
        const srow = source.row + sr,
          scol = source.col + sc;
        const ref = columnLabel(scol) + String(srow + 1);
        sheet.setFormula(
          tr,
          tc,
          sourceSheet === sheet
            ? ref
            : `${sheetQuote(sourceSheet.name())}!${ref}`,
        );
        continue;
      }
      if (wantComments) {
        const comment = sourceSheet.comments.get(
          source.row + sr,
          source.col + sc,
        );
        if (comment) sheet.comments.add(tr, tc, String(comment.text?.() ?? ''));
        continue;
      }
      if (wantValidation) {
        const validator = sourceSheet.getDataValidator?.(
          source.row + sr,
          source.col + sc,
        );
        if (validator) sheet.setDataValidator?.(tr, tc, validator);
        continue;
      }
      if (wantWidths) {
        // "Keep Source Column Widths" is a full paste plus the column widths (TASK 75 r5 probe).
        if (sourceSheet === sheet)
          sheet.setColumnWidth(tc, sourceSheet.getColumnWidth(source.col + sc));
      }
      let value: unknown = src.value;
      if (wantValue || wantFormula) {
        if (operation !== 'none') {
          const current = Number(sheet.getValue(tr, tc));
          const next = Number(value);
          if (Number.isFinite(current) || !blank(sheet.getValue(tr, tc))) {
            switch (operation) {
              case 'add':
                value = current + next;
                break;
              case 'subtract':
                value = current - next;
                break;
              case 'multiply':
                value = current * next;
                break;
              default:
                value = next === 0 ? current : current / next;
                break;
            }
          }
        }
        if (wantFormula && src.formula) sheet.setFormula(tr, tc, src.formula);
        else if (wantValue) sheet.setValue(tr, tc, value);
        // Formula-only modes skip cells that carry no formula, like the trial.
      }
      if (numberFormatOnly)
        mergeStyle(sheet, tr, tc, src.style, (key) => key === 'formatter');
      else if (withFormat)
        pasteStyleOnto(
          sheet,
          sourceSheet,
          source.row + sr,
          source.col + sc,
          tr,
          tc,
          mode === 'source-theme' || mode === 'values-sourceformat',
          mode === 'no-borders',
          d.gc,
        );
    }
  }
  finishPaste(sheet, data, target, mode, transpose);
}
