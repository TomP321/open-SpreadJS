import { Range } from './primitives.ts';
import { resolvedStyleForCopy } from './sheet-styles.ts';
import type { Worksheet } from './worksheet.ts';
import { VIEW } from './command-context.ts';
import { clearCell } from './command-selection-rects.ts';
import { fillSeriesLines } from './command-fill-series.ts';

export function fillCells(
  sheet: Worksheet,
  start: Range,
  fill: Range,
  autoFillType: number | null,
  vertical: boolean,
): boolean {
  const area = sheet.areas.get(VIEW);
  if (!area) return false;
  const mod = (v: number, m: number) => ((v % m) + m) % m;
  const seriesLines = fillSeriesLines(area, start, autoFillType, vertical);
  for (let r = 0; r < fill.rowCount; r++) {
    for (let c = 0; c < fill.colCount; c++) {
      const row = fill.row + r,
        col = fill.col + c;
      if (autoFillType === null) continue; // auto/absent: selection + undo record only
      if (autoFillType === 4) {
        clearCell(sheet, row, col, true, false);
        continue;
      } // clearValues
      const sourceRow =
        start.row + mod(row - start.row, Math.max(1, start.rowCount));
      const sourceCol =
        start.col + mod(col - start.col, Math.max(1, start.colCount));
      const source = area.cells.get(sourceRow, sourceCol);
      if (autoFillType === 2) {
        // fillFormattingOnly: styles only, values untouched
        // TASK 139b (probe `.probe/t139b/fill-official.json` `formattingOnly`): the trial writes
        // the source's RESOLVED style (TASK 138's fill rule) even when it stores no own style.
        if (source) {
          const targetCell = area.cells.get(row, col) ?? {};
          targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
          area.cells.set(row, col, targetCell);
        }
        continue;
      }
      let series: ReturnType<typeof seriesLines.get> | null = null;
      if (autoFillType === 1 || autoFillType === 3) {
        const lineIndex = vertical
          ? start.col + mod(col - start.col, Math.max(1, start.colCount))
          : start.row + mod(row - start.row, Math.max(1, start.rowCount));
        series = seriesLines.get(lineIndex);
      }
      if (series) {
        sheet.setFormula(row, col, null);
        sheet.setValue(
          row,
          col,
          series.at(vertical ? row - start.row : col - start.col) ?? null,
        );
        // TASK 139 (battery `g1.fill_series_down`, official `defaultData.2..4 = {}`): the
        // trial materialises an empty default-data node for every row a vertical series fill
        // writes; the nodes serialize as `defaultData[row]` and survive the fill's undo.
        if (vertical)
          (area.rowDefaults ??= new Map()).set(
            row,
            area.rowDefaults!.get(row) ?? {},
          );
        if (source && autoFillType === 1) {
          // TASK 139b (probe `fill-official.json` `fillSeries`): same resolved-style rule as the
          // keyboard fill (TASK 138) — the trial copies what the source paints with.
          // `fillWithoutFormatting` (3) keeps the series values but writes no style (probe `withoutFormatting`).
          const targetCell = area.cells.get(row, col) ?? {};
          targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
          area.cells.set(row, col, targetCell);
        }
        continue;
      }
      if (!source) {
        clearCell(sheet, row, col, true, autoFillType === 0);
        continue;
      }
      // copyCells (0) / fillWithoutFormatting (3): value + formula; copyCells also styles.
      sheet.setValue(row, col, source.value ?? null);
      // The fill source is a STORED canonical formula: replay it through the canonical
      // channel so an active calc language package does not re-read `,` as decimal comma.
      if (typeof source.formula === 'string')
        sheet._setFormula(row, col, source.formula);
      else sheet.setFormula(row, col, null);
      if (autoFillType === 0) {
        // TASK 139b (probe `fill-official.json` `copyCells`/`copyCellsRowStyle`, battery
        // `g1.fill_copy_down`/`g1.fill_up`): the trial copies the source's RESOLVED style.
        const targetCell = area.cells.get(row, col) ?? {};
        targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
        area.cells.set(row, col, targetCell);
      }
    }
  }
  return true;
}
